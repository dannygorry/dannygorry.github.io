import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { openTable } from '../../src/lib/table';

const file = readFileSync(new URL('../../src/assets/game/arms.wasm', import.meta.url));

test('the compiled game can be played from the page', async () => {
  const table = await openTable(file);
  table.start(1);
  let caught = 0;
  for (let i = 0; i < 2000 && caught < 5; i++) {
    for (const thing of table.things()) if (thing.fallen > 0.98) table.lift(thing.arm);
    caught += table.tick(16).caught.length;
  }
  expect(caught).toBe(5);
  expect(table.score()).toBe(5);
  expect(table.dropsLeft()).toBe(3);
});

test('arms are numbered 1 to 6 like everywhere else on the site', async () => {
  const table = await openTable(file);
  table.start(1);
  const seen = new Set<number>();
  for (let i = 0; i < 3000; i++) {
    for (const thing of table.things()) {
      seen.add(thing.arm);
      if (thing.fallen > 0.98) table.lift(thing.arm);
    }
    table.tick(16);
  }
  expect([...seen].sort()).toEqual([1, 2, 3, 4, 5, 6]);
  table.start(1);
  table.lift(6);
  expect(table.raised()).toEqual([6]);
});

test('doing nothing ends the game', async () => {
  const table = await openTable(file);
  table.start(2);
  const dropped: number[] = [];
  for (let i = 0; i < 2000; i++) dropped.push(...table.tick(16).dropped);
  expect(dropped).toHaveLength(3);
  expect(table.over()).toBe(true);
  expect(table.dropsLeft()).toBe(0);
});
