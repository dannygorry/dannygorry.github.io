import { z } from 'astro/zod';
import type { ItemName } from './items';

const RANGE = 'Arms go from 1 to 6: the octopus holds six projects at most';
export const armNumber = z.number().int(RANGE).min(1, RANGE).max(6, RANGE);

export type ArmInput = { slug: string; label: string; arm: number; item?: ItemName };
export type Arm = { arm: number; x: number; y: number; item: ItemName } & (
  | { kind: 'project'; slug: string; label: string }
  | { kind: 'free'; label: 'Free arm' }
);

/** Where each arm's label sits, as a percentage of the octopus picture. */
const POSITIONS = [
  { arm: 1, x: 16, y: 19 },
  { arm: 2, x: 13, y: 84 },
  { arm: 3, x: 34, y: 100 },
  { arm: 4, x: 66, y: 100 },
  { arm: 5, x: 87, y: 84 },
  { arm: 6, x: 84, y: 19 },
];

export function fillArms(projects: ArmInput[]): Arm[] {
  if (projects.length > POSITIONS.length) {
    throw new Error(`The octopus has six arms for projects, but there are ${projects.length}`);
  }
  const held = new Map<number, ArmInput>();
  for (const project of projects) {
    const other = held.get(project.arm);
    if (other) throw new Error(`Arm ${project.arm} already holds "${other.slug}"; "${project.slug}" needs another arm`);
    held.set(project.arm, project);
  }
  return POSITIONS.map((position) => {
    const project = held.get(position.arm);
    return project
      ? { ...position, kind: 'project', slug: project.slug, label: project.label, item: project.item ?? 'letter' }
      : { ...position, kind: 'free', label: 'Free arm', item: 'letter' };
  });
}
