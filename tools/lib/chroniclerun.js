import { createWorld } from '../../src/sim/world.js';
import { runTicks } from '../../src/sim/step.js';
import { TICKS_PER_DAY } from '../../src/data/constants.js';

export function runJob({ seed, days }) {
  const world = createWorld({ seed });
  runTicks(world, days * TICKS_PER_DAY);
  const e = world.chronicle.entries;
  return { seed, entries: e.map((x) => x.text), dated: e.map((x) => `${x.date}: ${x.text}`) };
}
