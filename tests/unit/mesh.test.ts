import { expect, test } from 'vitest';
import { armAt, onBody } from '../../src/lib/mesh';

// Points are fractions of the stage, the box the octopus sits in.
test('finds the arm under a point', () => {
  expect(armAt(0.11, 0.38)).toBe(1);
  expect(armAt(0.31, 0.75)).toBe(3);
  expect(armAt(0.89, 0.38)).toBe(6);
});

test('finds nothing on the head, the two small arms, empty space or off the picture', () => {
  for (const [x, y] of [[0.5, 0.15], [0.445, 0.66], [0.02, 0.02], [0.5, 0.95], [-1, 0.5], [2, 2]]) expect(armAt(x, y)).toBeNull();
});

test('knows the head and body from everything around them', () => {
  for (const [x, y] of [[0.5, 0.15], [0.5, 0.32], [0.36, 0.2], [0.5, 0.5]]) expect(onBody(x, y)).toBe(true);
  for (const [x, y] of [[0.11, 0.38], [0.31, 0.05], [0.5, 0.6], [0.02, 0.02], [0.5, -0.1]]) expect(onBody(x, y)).toBe(false);
});
