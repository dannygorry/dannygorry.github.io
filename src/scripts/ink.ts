type Puff = { x: number; y: number; vx: number; vy: number; size: number; grow: number; spin: number; turn: number; born: number; life: number; sprite: number };

const COLOURS = ['#1b1e28', '#2c2450', '#46378a', '#5a45a8'];

/** A ragged blot with soft edges, built from many small soft circles. */
function blot(colour: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const pen = canvas.getContext('2d')!;
  for (let i = 0; i < 70; i++) {
    const angle = Math.random() * Math.PI * 2;
    const out = Math.random() ** 0.6 * 78;
    const [x, y, r] = [128 + Math.cos(angle) * out, 128 + Math.sin(angle) * out, 14 + Math.random() * 34];
    const soft = pen.createRadialGradient(x, y, 0, x, y, r);
    soft.addColorStop(0, `${colour}5c`);
    soft.addColorStop(1, `${colour}00`);
    pen.fillStyle = soft;
    pen.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return canvas;
}

let current: HTMLCanvasElement | null = null;

/** Squirts ink from under the octopus across the whole window, then lets it clear. */
export function ink(stage: HTMLElement): void {
  if (current) return;
  const canvas = document.createElement('canvas');
  const pen = canvas.getContext('2d');
  if (!pen) return;
  current = canvas;
  canvas.dataset.ink = '';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:20;pointer-events:none';
  // It's all soft edges, so half the detail is plenty.
  const [width, height] = [innerWidth, innerHeight];
  canvas.width = width / 2;
  canvas.height = height / 2;
  pen.scale(0.5, 0.5);
  document.body.append(canvas);

  const box = stage.getBoundingClientRect();
  const from = { x: box.left + box.width / 2, y: box.top + box.height * 0.55 };
  const reach = Math.hypot(width, height);
  const sprites = COLOURS.map(blot);
  const puffs: Puff[] = Array.from({ length: 80 }, (_, i) => {
    const angle = Math.random() * Math.PI * 2;
    const speed = reach * (0.25 + Math.random() * 1.15);
    return {
      ...from,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: reach * 0.04,
      grow: reach * (0.12 + Math.random() * 0.2),
      spin: Math.random() * 6,
      turn: (Math.random() - 0.5) * 0.9,
      born: (i / 80) * 0.45,
      life: 1.7 + Math.random() * 1.5,
      sprite: i % sprites.length,
    };
  });

  const start = performance.now();
  let last = start;
  const paint = (now: number) => {
    const time = (now - start) / 1000;
    const step = Math.min(0.05, (now - last) / 1000);
    last = now;
    pen.clearRect(0, 0, width, height);
    let left = 0;
    for (const puff of puffs) {
      const age = time - puff.born;
      if (age >= puff.life) continue;
      left++;
      if (age < 0) continue;
      // Water stops it quickly. After that it only spreads and curls.
      const drag = Math.exp(-step * 3.4);
      puff.vx = puff.vx * drag + Math.sin(time * 1.7 + puff.spin) * 14 * step;
      puff.vy = puff.vy * drag - 16 * step;
      puff.x += puff.vx * step;
      puff.y += puff.vy * step;
      const size = puff.size + puff.grow * (1 - Math.exp(-age * 1.8));
      pen.globalAlpha = Math.min(1, age * 7) * (1 - (age / puff.life) ** 2);
      pen.save();
      pen.translate(puff.x, puff.y);
      pen.rotate(puff.spin + puff.turn * age);
      pen.drawImage(sprites[puff.sprite], -size, -size, size * 2, size * 2);
      pen.restore();
    }
    if (left) requestAnimationFrame(paint);
    else {
      canvas.remove();
      current = null;
    }
  };
  requestAnimationFrame(paint);
}
