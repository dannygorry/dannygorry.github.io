/** What can fall towards an arm in the hidden game. Drawn in Item.astro. */
export const ITEMS = ['card', 'fish', 'book', 'map', 'coin', 'letter'] as const;
export type ItemName = (typeof ITEMS)[number];
