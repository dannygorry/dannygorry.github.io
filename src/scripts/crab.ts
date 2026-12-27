/** Walks the crab across the page, stopping halfway for a look around. Tapping it makes it run. */
export async function walk(crab: SVGElement, watched: () => void): Promise<void> {
  crab.toggleAttribute('data-away', false);
  const road = crab.parentElement!.clientWidth;
  const width = crab.getBoundingClientRect().width;
  // From either side. It's a crab, so it needn't turn round.
  const ends = [-width - 4, road + 4];
  if (Math.random() < 0.5) ends.reverse();
  const stop = ends[0] + (ends[1] - ends[0]) * (0.35 + Math.random() * 0.3);
  const at = (x: number) => ({ transform: `translateX(${x}px)` });

  let running = false;
  const go = (from: number, to: number) => crab.animate([at(from), at(to)], { duration: (Math.abs(to - from) / 95) * 1000, fill: 'forwards' });
  let leg = go(ends[0], stop);
  const run = () => {
    running = true;
    leg.playbackRate = 6;
  };
  crab.addEventListener('pointerdown', run);
  const eyes = setInterval(watched, 120);

  crab.toggleAttribute('data-walking', true);
  await leg.finished;
  if (!running) {
    crab.toggleAttribute('data-walking', false);
    await new Promise<void>((done) => {
      setTimeout(done, 1900);
      crab.addEventListener('pointerdown', () => done(), { once: true });
    });
    crab.toggleAttribute('data-walking', true);
  }
  leg = go(stop, ends[1]);
  if (running) leg.playbackRate = 6;
  await leg.finished;

  clearInterval(eyes);
  crab.removeEventListener('pointerdown', run);
  crab.toggleAttribute('data-walking', false);
  crab.toggleAttribute('data-away', true);
}
