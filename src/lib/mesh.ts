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
