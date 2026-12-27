import { onScreen } from './watch';
import type { Octopus } from './octopus';
import { middleOf, pose } from './pose';

/** All in milliseconds. */
const POKES_FORGOTTEN = 6000;
const HOLD_FOR_INK = 550;
const SLEEPS_AFTER = 60_000;
const FIRST_CRAB = 20_000;
const NEXT_CRAB = 80_000;

/** How far the eyelids drop with each poke. */
const GLARES = [0, 0.14, 0.24, 0.34];

/** The things the octopus does that nobody is told about. */
export function startMoods(octopus: Octopus): void {
  const { stage, under, playing } = octopus;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const asleep = () => stage.hasAttribute('data-asleep');

  // The game is only downloaded once someone starts poking.
  let game: Promise<{ open(): void } | null> | undefined;
  const getGame = () =>
    (game ??= import('./game')
      .then(({ loadGame }) => loadGame(octopus))
      .catch(() => null));
  const openGame = async () => (await getGame())?.open();

  const squirt = async () => {
    if (calm.matches) return;
    pose(stage, { poke: true });
    const { ink } = await import('./ink').catch(() => ({ ink: null }));
    ink?.(stage);
  };

  // Poke the head, and it glares. Keep going, and it gives you something to do.
  let pokes = 0;
  let forget = 0;
  stage.addEventListener('click', (event) => {
    if (playing() || under(event) !== 'body') return;
    pokes++;
    clearTimeout(forget);
    const enough = pokes >= GLARES.length;
    if (pokes >= 2) void getGame();
    if (enough) void openGame();
    if (enough) pokes = 0;
    pose(stage, { poke: true, lid: GLARES[pokes] });
    forget = window.setTimeout(() => {
      pokes = 0;
      if (!asleep()) pose(stage, { lid: 0 });
    }, POKES_FORGOTTEN);
  });

  // Hold down anywhere on it for ink. The click that ends the press doesn't count.
  let press: { x: number; y: number; timer: number } | null = null;
  let inked = false;
  const release = () => {
    clearTimeout(press?.timer);
    press = null;
  };
  stage.addEventListener('pointerdown', (event) => {
    inked = false;
    release();
    if (playing() || calm.matches || event.button !== 0 || under(event) === null) return;
    const timer = window.setTimeout(() => {
      inked = true;
      void squirt();
    }, HOLD_FOR_INK);
    press = { x: event.clientX, y: event.clientY, timer };
  });
  addEventListener('pointermove', (event) => {
    if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) release();
  });
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);
  stage.addEventListener('contextmenu', (event) => (press || inked) && (event as PointerEvent).pointerType === 'touch' && event.preventDefault());
  stage.addEventListener(
    'click',
    (event) => {
      if (!inked || event.detail === 0) return;
      inked = false;
      event.stopImmediatePropagation();
    },
    true,
  );

  // The same two for people who don't use a mouse: type the word.
  let typed = '';
  addEventListener('keydown', (event) => {
    if (playing() || event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    typed = (typed + event.key.toLowerCase()).slice(-4);
    if (typed === 'arms') void openGame();
    if (typed.endsWith('ink')) void squirt();
  });

  // Left alone for a minute, it nods off. It isn't pleased to be woken.
  let nod = 0;
  const stir = () => {
    clearTimeout(nod);
    nod = window.setTimeout(() => {
      if (calm.matches || playing()) return stir();
      stage.setAttribute('data-asleep', '');
      pose(stage, { asleep: true, lid: 1, look: null });
    }, SLEEPS_AFTER);
    if (!asleep()) return;
    stage.removeAttribute('data-asleep');
    pose(stage, { asleep: false, lid: 0.3 });
    setTimeout(() => !asleep() && pose(stage, { lid: 0 }), 1600);
  };
  for (const sign of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll']) addEventListener(sign, stir, { passive: true });
  stir();

  // A crab goes past now and then, and gets watched.
  const crab = document.querySelector<SVGElement>('[data-crab]');
  const visible = onScreen(stage);
  const pass = async () => {
    if (crab && visible() && !document.hidden && !calm.matches && !playing()) {
      const { walk } = await import('./crab').catch(() => ({ walk: null }));
      await walk?.(crab, () => {
        const free = !asleep() && !playing() && !stage.dataset.held;
        if (free) pose(stage, { look: middleOf(crab) });
        return free;
      });
      if (!stage.dataset.held && !playing()) pose(stage, { look: null });
    }
    setTimeout(pass, NEXT_CRAB);
  };
  if (crab) setTimeout(pass, FIRST_CRAB);
}
