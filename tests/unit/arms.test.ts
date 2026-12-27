import { expect, test } from 'vitest';
import { armNumber, fillArms } from '../../src/lib/arms';

test('fills five arms and leaves the sixth free', () => {
  const arms = fillArms([1, 2, 3, 4, 5].map((n) => ({ slug: `p${n}`, label: `P${n}`, arm: n })));
  expect(arms).toHaveLength(6);
  expect(arms[5]).toEqual({ arm: 6, x: 84, y: 19, kind: 'free', label: 'Free arm', item: 'letter' });
  expect(arms[0]).toMatchObject({ kind: 'project', slug: 'p1', x: 16, y: 19 });
});

test('refuses two projects on one arm', () => {
  expect(() => fillArms([{ slug: 'a', label: 'A', arm: 1 }, { slug: 'b', label: 'B', arm: 1 }])).toThrow(
    'Arm 1 already holds "a"; "b" needs another arm',
  );
});

test('refuses more than six projects', () => {
  expect(() => fillArms(Array.from({ length: 7 }, (_, i) => ({ slug: `p${i}`, label: 'P', arm: i + 1 })))).toThrow(
    'The octopus has six arms for projects, but there are 7',
  );
});

test('explains an arm number the octopus does not have', () => {
  expect(armNumber.parse(6)).toBe(6);
  for (const arm of [0, 7, 1.5]) expect(() => armNumber.parse(arm)).toThrow('Arms go from 1 to 6: the octopus holds six projects at most');
});
