import rules from '../assets/game/arms.wasm?url';
import { curlAt } from '../lib/mesh';
import { openTable } from '../lib/table';
import type { Octopus } from './octopus';
import { middleOf, pose } from './pose';

const BEST = 'arms-full-best';
/** Where each arm's things come from: how far across the top of the stage. */
const FROM = [0.3, 0.02, 0.37, 0.63, 0.98, 0.7];

const readBest = () => {
  try {
    return Number(localStorage.getItem(BEST)) || 0;
  } catch {
    return 0;
  }
};
const saveBest = (score: number) => {
  try {
    localStorage.setItem(BEST, String(score));
  } catch {
    // Private windows can refuse. The game still works without it.
  }
};

/** Downloads the rules and gets the game ready. The page side only draws; `game/` decides what happens. */
export async function loadGame({ stage, panel, show, hold, under }: Octopus) {
  const response = await fetch(rules);
  if (!response.ok) throw new Error(`The game answered ${response.status}`);
  const table = await openTable(await response.arrayBuffer());

  const view = panel.querySelector<HTMLElement>('[data-view="game"]')!;
  const find = <T extends HTMLElement>(what: string) => view.querySelector<T>(`[data-${what}]`)!;
  const [title, score, drops, bestText, result] = [view.querySelector('h1')!, find('score'), find('drops'), find('best'), find('result')];
  const [play, leave] = [find<HTMLButtonElement>('play'), find<HTMLButtonElement>('leave')];
  const spots = new Map([...stage.querySelectorAll<HTMLElement>('[data-spot]')].map((spot) => [Number(spot.dataset.spot), spot]));
  const templates = new Map([...stage.querySelectorAll<HTMLTemplateElement>('template[data-item]')].map((t) => [Number(t.dataset.item), t]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const flying = new Map<number, { arm: number; element: HTMLElement }>();
  let frame = 0;
  let last = 0;
  let up = '';

  const part = (name: string) => {
    for (const each of view.querySelectorAll<HTMLElement>('[data-part]')) each.hidden = each.dataset.part !== name;
    play.hidden = name === 'play';
    play.textContent = name === 'over' ? 'Play again' : 'Play';
    leave.textContent = name === 'play' ? 'Stop' : 'Leave it alone';
  };

  const count = () => {
    score.textContent = String(table.score());
    const left = table.dropsLeft();
    drops.textContent = left === 1 ? 'Drop one more and it’s over' : `${left} drops left`;
  };

  /** Lets go of something: caught things shrink into the arm, dropped ones fall away. */
  const finish = (id: number, caught: boolean) => {
    const { element } = flying.get(id)!;
    flying.delete(id);
    element.removeAttribute('data-thing');
    if (calm.matches) return element.remove();
    const end = caught ? 'translate(-50%, -50%) scale(0.2)' : 'translate(-50%, 120%) rotate(50deg)';
    element.animate([{}, { transform: end, opacity: 0 }], { duration: caught ? 200 : 450, easing: caught ? 'ease-out' : 'ease-in', fill: 'forwards' }).finished.then(
      () => element.remove(),
      () => element.remove(),
    );
  };

  const draw = () => {
    const things = table.things();
    for (const { id, arm, fallen, ready } of things) {
      let thing = flying.get(id);
      if (!thing) {
        const element = (templates.get(arm)!.content.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
        element.dataset.thing = String(arm);
        stage.append(element);
        thing = { arm, element };
        flying.set(id, thing);
      }
      const end = curlAt(arm);
      const drift = calm.matches ? 0 : Math.sin(fallen * 9 + id) * 0.012 * (1 - fallen);
      const { style } = thing.element;
      style.left = `${(FROM[arm - 1] + (end.x - FROM[arm - 1]) * fallen + drift) * 100}%`;
      style.top = `${(end.y * fallen - 0.02) * 100}%`;
      style.opacity = String(Math.min(1, fallen * 7));
      thing.element.toggleAttribute('data-ready', ready);
    }
    // The octopus keeps an eye on whatever lands next.
    const next = things.sort((a, b) => b.fallen - a.fallen)[0];
    if (next) pose(stage, { look: middleOf(flying.get(next.id)!.element) });
  };

  const tick = (now: number) => {
    const { caught, dropped } = table.tick(Math.min(50, now - last));
    last = now;
    const still = new Set(table.things().map((thing) => thing.id));
    for (const [id, { arm }] of [...flying]) if (!still.has(id)) finish(id, caught.includes(arm));
    for (const arm of dropped) {
      spots.get(arm)!.toggleAttribute('data-missed', true);
      setTimeout(() => spots.get(arm)!.toggleAttribute('data-missed', false), 260);
    }
    if (caught.length || dropped.length) count();
    draw();
    const raised = table.raised();
    if (raised.join() !== up) {
      up = raised.join();
      pose(stage, { lifted: raised });
      for (const [arm, spot] of spots) spot.toggleAttribute('data-up', raised.includes(arm));
    }
    if (table.over()) end();
    else frame = requestAnimationFrame(tick);
  };

  /** Clears the stage, however the game ended. */
  const clear = () => {
    cancelAnimationFrame(frame);
    stage.removeAttribute('data-playing');
    for (const { element } of flying.values()) element.remove();
    flying.clear();
    for (const spot of spots.values()) spot.removeAttribute('data-up');
    up = '';
    pose(stage, { lifted: [], look: null, quick: false });
  };

  const end = () => {
    stage.setAttribute('data-just-over', '');
    setTimeout(() => stage.removeAttribute('data-just-over'), 1000);
    clear();
    const [got, best] = [table.score(), readBest()];
    if (got > best) saveBest(got);
    result.textContent = `You caught ${got}. ${got > best ? 'Your best yet.' : `Your best: ${best}.`}`;
    part('over');
    // Not the button: whoever is still hammering keys would start again.
    title.focus({ preventScroll: true });
  };

  const begin = () => {
    table.start((Math.random() * 2 ** 32) >>> 0);
    part('play');
    count();
    stage.setAttribute('data-playing', '');
    pose(stage, { quick: true, lid: 0 });
    stage.scrollIntoView({ block: 'nearest' });
    stage.querySelector<HTMLElement>('[data-arm="1"]')?.focus({ preventScroll: true });
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const stop = () => {
    clear();
    hold(null);
  };

  const playing = () => stage.hasAttribute('data-playing');
  play.addEventListener('click', begin);
  leave.addEventListener('click', stop);
  // Pressing counts, not letting go, so there's no delay.
  stage.addEventListener('pointerdown', (event) => {
    const arm = playing() && under(event);
    if (typeof arm === 'number') table.lift(arm);
  });
  // A click with no pointer comes from a keyboard or a screen reader.
  stage.addEventListener('click', (event) => {
    const arm = playing() && event.detail === 0 && under(event);
    if (typeof arm === 'number') table.lift(arm);
  });
  addEventListener('keydown', (event) => {
    if (!playing()) return;
    if (event.key === 'Escape') stop();
    else if (/^[1-6]$/.test(event.key) && !event.repeat) table.lift(Number(event.key));
  });

  return {
    open() {
      if (playing()) return;
      hold(null);
      const best = readBest();
      bestText.hidden = !best;
      bestText.textContent = `Your best: ${best}`;
      part('ask');
      show('game');
    },
  };
}
