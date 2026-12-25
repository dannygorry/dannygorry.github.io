import { armAt } from '../lib/mesh';

export type ArmChange = CustomEvent<{ arm: number | null }>;

/**
 * Lets people pick an arm. The panel shows the matching text, and the stage
 * announces each change with an `arm:change` event so the drawing can react.
 */
export function startOctopus(stage: HTMLElement, panel: HTMLElement): void {
  const labels = [...stage.querySelectorAll<HTMLButtonElement>('[data-arm]')];
  const views = [...panel.querySelectorAll<HTMLElement>('[data-view]')];
  let held: number | null = null;

  const hold = (arm: number | null) => {
    held = arm;
    for (const label of labels) label.setAttribute('aria-pressed', String(Number(label.dataset.arm) === arm));
    for (const view of views) view.toggleAttribute('data-off', view.dataset.view !== String(arm ?? 'start'));
    if (arm === null) stage.removeAttribute('data-held');
    else stage.dataset.held = String(arm);
    stage.dispatchEvent(new CustomEvent('arm:change', { bubbles: true, detail: { arm } }));
  };

  panel.querySelector('[data-pick]')?.removeAttribute('hidden');

  for (const label of labels) {
    label.hidden = false;
    label.addEventListener('click', () => {
      const arm = Number(label.dataset.arm);
      hold(arm === held ? null : arm);
      // On a phone the text sits above the octopus and may be off screen.
      panel.scrollIntoView({ block: 'nearest' });
    });
  }

  // The arms themselves work too. The labels stay the way in for keyboards and screen readers.
  const labelAt = (event: MouseEvent) => {
    if ((event.target as Element).closest('[data-arm]')) return undefined;
    const box = stage.getBoundingClientRect();
    const arm = armAt((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height);
    return labels.find((label) => Number(label.dataset.arm) === arm);
  };
  stage.addEventListener('click', (event) => labelAt(event)?.click());
  stage.addEventListener('pointermove', (event) => {
    stage.style.cursor = labelAt(event) ? 'pointer' : '';
  });

  panel.addEventListener('click', (event) => {
    if (!(event.target as Element).closest('[data-drop]')) return;
    const label = labels.find((l) => Number(l.dataset.arm) === held);
    hold(null);
    label?.focus();
  });
}
