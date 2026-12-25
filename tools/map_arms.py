"""Prepares the octopus artwork for the site.

Reads  docs/design/artwork/{octopus,reach}-original.webp
Writes src/assets/octopus/{octopus,reach-left,reach-right}.webp and mesh.json

mesh.json says, for each point of a grid laid over the octopus, which arm it
belongs to and how far along that arm it sits (0 at the base, 255 at the tip). `touch` is the arm a tap there should pick: 1 to 6,
or 0 for the head, the two small arms and empty space.
The site uses it to bend the arms. Only needed again if the artwork changes:

    pip install pillow numpy scipy && python tools/map_arms.py
"""
import base64
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra

ROOT = Path(__file__).parent.parent
ART = ROOT / "docs/design/artwork"
OUT = ROOT / "src/assets/octopus"
STEP = 14  # grid spacing in picture pixels
TOUCH = 26  # how far outside an arm a tap still counts, for fingers

# Where each arm leaves the body, and where neighbouring arms touch.
BASES = {
    1: [(405, 490), (398, 540), (390, 592)],
    2: [(390, 592), (425, 615), (458, 648)],
    3: [(458, 648), (530, 690), (600, 700)],
    4: [(653, 700), (725, 690), (797, 642)],
    5: [(797, 642), (830, 615), (872, 590)],
    6: [(838, 492), (858, 540), (872, 590)],
    7: [(600, 700), (626, 712)],
    8: [(626, 712), (653, 700)],
}
SEAMS = [
    [(390, 592), (365, 606), (340, 614)],
    [(458, 648), (429, 690), (386, 732)],
    [(600, 700), (582, 730), (556, 762), (530, 800)],
    [(653, 700), (678, 736), (692, 770), (703, 800)],
    [(797, 642), (820, 690), (858, 742)],
    [(872, 590), (893, 606), (916, 616)],
    [(626, 700), (618, 745)],
]
SEEDS = {1: (100, 500), 2: (100, 800), 3: (330, 900), 4: (900, 900), 5: (1150, 800), 6: (1150, 500), 7: (530, 850), 8: (710, 850), 0: (626, 300)}


def clean(image):
    """Drops the faint smudges left around the drawing."""
    a = np.array(image.convert("RGBA")).astype(float)
    alpha = np.clip((a[..., 3] - 16) / 235, 0, 1)
    label, _ = ndimage.label(alpha > 0)
    sizes = np.bincount(label.ravel())
    sizes[0] = 0
    alpha[sizes[label] < 5000] = 0
    a[..., 3] = alpha * 255
    a[alpha == 0] = 0
    return Image.fromarray(a.round().astype("uint8"))


def distances(region, starts):
    """Steps from `starts` to every pixel of `region`, staying inside it."""
    ids = -np.ones(region.shape, int)
    ids[region] = np.arange(region.sum())
    rows, cols, cost = [], [], []
    h, w = region.shape
    for dy, dx, c in ((0, 1, 1), (1, 0, 1), (1, 1, 2**0.5), (1, -1, 2**0.5)):
        a = ids[: h - dy, max(0, -dx) : w - max(0, dx)]
        b = ids[dy:, max(0, dx) : w + min(0, dx)]
        ok = (a >= 0) & (b >= 0)
        rows.append(a[ok]); cols.append(b[ok]); cost.append(np.full(ok.sum(), c))
    n = region.sum()
    graph = coo_matrix((np.concatenate(cost), (np.concatenate(rows), np.concatenate(cols))), (n, n)).tocsr()
    found = dijkstra(graph, directed=False, indices=ids[starts & region], min_only=True)
    out = np.zeros(region.shape)
    out[region] = np.where(np.isfinite(found), found, 0)
    return out


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    octopus = clean(Image.open(ART / "octopus-original.webp"))
    octopus.save(OUT / "octopus.webp", quality=92, method=6)
    size = octopus.width

    half = octopus.resize((size // 2, size // 2), Image.LANCZOS)
    solid = np.array(half)[..., 3] > 100

    def lines(paths, width):
        im = Image.new("L", half.size)
        for path in paths:
            ImageDraw.Draw(im).line([(x / 2, y / 2) for x, y in path], fill=255, width=width)
        return np.array(im) > 0

    walls = lines(list(BASES.values()) + SEAMS, 3)
    parts, _ = ndimage.label(solid & ~walls)
    arm = np.full(solid.shape, -1)
    for number, (x, y) in SEEDS.items():
        part = parts[y // 2, x // 2]
        assert part, f"nothing drawn at the seed for {number}"
        assert not (arm[parts == part] >= 0).any(), f"{number} runs into another part"
        arm[parts == part] = number

    along = np.zeros(solid.shape)
    for number, base in BASES.items():
        region = arm == number
        start = ndimage.binary_dilation(lines([base], 3), iterations=3)
        d = distances(region, start)
        along[region] = d[region] / d.max()
        print(f"arm {number}: {region.sum()} px, length {d.max() * 2:.0f}")

    # Carry the nearest arm's values out into the empty space around it.
    away, nearest = ndimage.distance_transform_edt(arm < 0, return_indices=True)
    arm, along = arm[tuple(nearest)], along[tuple(nearest)]
    touch = np.where((away * 2 <= TOUCH) & (arm <= 6), arm, 0)

    count = size // STEP + 2
    at = np.minimum(np.arange(count) * STEP // 2, half.width - 1)
    grid = np.ix_(at, at)
    pivots = [[626, 420]] + [np.mean(BASES[n], 0).round().tolist() for n in range(1, 9)]
    pack = lambda v: base64.b64encode(v.astype("uint8").tobytes()).decode()
    mesh = {"size": size, "step": STEP, "count": count, "pivots": pivots, "arm": pack(arm[grid]), "along": pack((along[grid] * 255).round()), "touch": pack(touch[grid])}
    (OUT / "mesh.json").write_text(json.dumps(mesh) + "\n")

    reach = clean(Image.open(ART / "reach-original.webp"))
    middle = reach.width // 2
    for side, box in (("left", (0, 0, middle, reach.height)), ("right", (middle, 0, reach.width, reach.height))):
        part = reach.crop(box)
        x0, y0, x1, y1 = part.getbbox()
        part.crop((0 if side == "left" else x0, y0, x1 if side == "left" else part.width, y1)).save(OUT / f"reach-{side}.webp", quality=90, method=6)

    return arm, along, solid


if __name__ == "__main__":
    main()
