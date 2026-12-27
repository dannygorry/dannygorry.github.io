export type Point = { x: number; y: number };

/** A change to how the octopus holds itself. Anything left out stays as it is. */
export type Pose = {
  /** Which arms are raised. */
  lifted?: number[];
  /** How far the eyelids are lowered: 0 is as drawn, 1 is shut. */
  lid?: number;
  /** Something on the page to watch in place of the mouse, or null to stop. */
  look?: Point | null;
  asleep?: boolean;
  /** Presses the head down for a moment. */
  poke?: true;
  /** Quicker, bigger arm movements, for the game. */
  quick?: boolean;
};

export type PoseChange = CustomEvent<Pose>;

export const pose = (stage: HTMLElement, change: Pose) => stage.dispatchEvent(new CustomEvent('octopus:pose', { detail: change }));

export const middleOf = (element: Element): Point => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};
