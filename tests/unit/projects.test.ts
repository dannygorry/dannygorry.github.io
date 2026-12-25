import { expect, test } from 'vitest';
import { nextOf } from '../../src/lib/projects';

test('next goes in order and wraps', () => {
  const all = [{ slug: 'b', order: 2 }, { slug: 'a', order: 1 }];
  expect(nextOf(all, 'a').slug).toBe('b');
  expect(nextOf(all, 'b').slug).toBe('a');
});
