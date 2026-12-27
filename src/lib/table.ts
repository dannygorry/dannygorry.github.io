/** Something in the air. `fallen` is 1 when it reaches its arm, and `ready` means lifting now would catch it. */
export type Falling = { id: number; arm: number; fallen: number; ready: boolean };

type Exports = {
  memory: WebAssembly.Memory;
  start(seed: number): void;
  tick(ms: number): number;
  lift(arm: number): number;
  raised(): number;
  score(): number;
  drops(): number;
  over(): number;
  count(): number;
  rows(): number;
};

const DROPS = 3;
/** The arms, numbered from 1, whose bits are set. The rules count from 0. */
const armsIn = (bits: number) => [1, 2, 3, 4, 5, 6].filter((arm) => bits & (1 << (arm - 1)));

/** Opens the compiled rules in `game/`, written in Rust. */
export async function openTable(file: BufferSource) {
  const { instance } = await WebAssembly.instantiate(file);
  const rules = instance.exports as unknown as Exports;
  return {
    start: rules.start,
    lift: (arm: number) => Boolean(rules.lift(arm - 1)),
    tick(ms: number) {
      const events = rules.tick(ms);
      return { caught: armsIn(events), dropped: armsIn(events >> 8) };
    },
    raised: () => armsIn(rules.raised()),
    score: rules.score,
    dropsLeft: () => DROPS - rules.drops(),
    over: () => Boolean(rules.over()),
    things(): Falling[] {
      const count = rules.count();
      const rows = new Float32Array(rules.memory.buffer, rules.rows(), count * 4);
      return Array.from({ length: count }, (_, i) => ({
        id: rows[i * 4],
        arm: rows[i * 4 + 1] + 1,
        fallen: rows[i * 4 + 2],
        ready: rows[i * 4 + 3] === 1,
      }));
    },
  };
}

export type Table = Awaited<ReturnType<typeof openTable>>;
