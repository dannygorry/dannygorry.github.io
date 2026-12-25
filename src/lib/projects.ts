export function inOrder<T extends { order: number }>(all: T[]): T[] {
  return [...all].sort((a, b) => a.order - b.order);
}

/** The project after this one, going back to the first after the last. */
export function nextOf<T extends { slug: string; order: number }>(all: T[], slug: string): T {
  const sorted = inOrder(all);
  const index = sorted.findIndex((project) => project.slug === slug);
  return sorted[(index + 1) % sorted.length];
}
