import data from '../assets/octopus/mesh.json';

const bytes = (text: string) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0));

/** Made by tools/map_arms.py, which explains each part. */
export const mesh = { ...data, arm: bytes(data.arm), along: bytes(data.along), touch: bytes(data.touch) };

/** Where the picture sits on the stage, as fractions of the stage. Matches the CSS in Octopus.astro. */
export const ART = { left: 0.07, top: 0, width: 0.86, height: 0.86 / 0.9 };

/** The arm at a point on the stage, given as fractions of its width and height. */
export function armAt(x: number, y: number): number | null {
  const col = Math.round((((x - ART.left) / ART.width) * mesh.size) / mesh.step);
  const row = Math.round((((y - ART.top) / ART.height) * mesh.size) / mesh.step);
  if (col < 0 || row < 0 || col >= mesh.count || row >= mesh.count) return null;
  return mesh.touch[row * mesh.count + col] || null;
}

/** Whether a point on the stage is on the octopus's head, or its body between the arms. */
export function onBody(x: number, y: number): boolean {
  const [px, py] = [((x - ART.left) / ART.width) * mesh.size, ((y - ART.top) / ART.height) * mesh.size];
  const inside = (middle: number, across: number, down: number) => ((px - 626) / across) ** 2 + ((py - middle) / down) ** 2 < 1;
  return inside(262, 275, 250) || inside(560, 170, 150);
}

/** Inside each arm's curl, in picture pixels: where things land in the game. */
const CURLS = [
  [170, 385],
  [112, 945],
  [482, 1128],
  [742, 1130],
  [1134, 945],
  [1078, 385],
];

/** How far a point on an arm is swung around the arm's base, in radians. The shader in tentacles.ts does the same sum. */
export function swing(arm: number, along: number, time: number, life: number, grip: number): number {
  const sway = 0.65 * Math.sin(time * 0.9 + arm * 1.9 - along * 2.6) + 0.35 * Math.sin(time * 0.53 + arm * 3.1 - along * 1.3);
  return along ** 1.5 * (life * sway * 0.075 + (mesh.pivots[arm][0] < 626 ? 1 : -1) * grip * 0.15);
}

/** The middle of an arm's curl, as fractions of the stage, swung by an angle. */
export function curlAt(arm: number, angle = 0): { x: number; y: number } {
  const [px, py] = mesh.pivots[arm];
  const [dx, dy] = [CURLS[arm - 1][0] - px, CURLS[arm - 1][1] - py];
  const x = px + dx * Math.cos(angle) - dy * Math.sin(angle);
  const y = py + dx * Math.sin(angle) + dy * Math.cos(angle);
  return { x: ART.left + (x / mesh.size) * ART.width, y: ART.top + (y / mesh.size) * ART.height };
}
