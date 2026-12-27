import { armAt, onBody } from '../lib/mesh';
import { middleOf, pose } from './pose';

/**
 * Lets people pick an arm. The panel shows the matching text, and the
 * octopus raises the arm and looks at it.
 */
export function startOctopus(stage: HTMLElement, panel: HTMLElement) {
  const labels = [...stage.querySelectorAll<HTMLButtonElement>('[data-arm]')];
  const views = [...panel.querySelectorAll<HTMLElement>('[data-view]')];
  let held: number | null = null;

  const show = (name: string) => {
    for (const view of views) view.toggleAttribute('data-off', view.dataset.view !== name);
    // On a phone the text sits above the octopus and may be off screen.
    if (name !== 'start') panel.scrollIntoView({ block: 'nearest' });
  };

  const hold = (arm: number | null) => {
    held = arm;
    for (const label of labels) label.setAttribute('aria-pressed', String(Number(label.dataset.arm) === arm));
    show(String(arm ?? 'start'));
    if (arm === null) stage.removeAttribute('data-held');
    else stage.dataset.held = String(arm);
    const label = labels.find((l) => Number(l.dataset.arm) === arm);
    pose(stage, { lifted: arm ? [arm] : [], look: label ? middleOf(label) : null });
  };

  /** What's under the pointer: an arm's number, the head or body, or nothing. */
  const under = (event: MouseEvent): number | 'body' | null => {
    const label = (event.target as Element).closest<HTMLElement>('[data-arm]');
    if (label) return Number(label.dataset.arm);
    const box = stage.getBoundingClientRect();
    const [x, y] = [(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height];
    return armAt(x, y) ?? (onBody(x, y) ? 'body' : null);
  };

  /** Also true for a moment after a game, so a late tap doesn't open a project. */
  const playing = () => stage.hasAttribute('data-playing') || stage.hasAttribute('data-just-over');

  panel.querySelector('[data-pick]')?.removeAttribute('hidden');
  for (const label of labels) label.hidden = false;

  // The arms themselves work too. The labels stay the way in for keyboards and screen readers.
  stage.addEventListener('click', (event) => {
    const arm = under(event);
    if (typeof arm === 'number' && !playing()) hold(arm === held ? null : arm);
  });
  stage.addEventListener('pointermove', (event) => {
    stage.style.cursor = typeof under(event) === 'number' ? 'pointer' : '';
  });

  panel.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('[data-drop]')) return;
    const label = labels.find((l) => Number(l.dataset.arm) === held);
    hold(null);
    label?.focus();
  });

  return { stage, panel, show, hold, under, playing };
}

export type Octopus = ReturnType<typeof startOctopus>;
