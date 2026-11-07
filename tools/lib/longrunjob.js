import { createWorld } from '../../src/sim/world.js';
import { stepWorld } from '../../src/sim/step.js';
import { DAYS_PER_YEAR, TICKS_PER_DAY } from '../../src/data/constants.js';
import { checkHealth } from './colonyrun.js';

const heap = () => process.memoryUsage().heapUsed / 1e6;

function checkShape(world) {
  const A = world.ants;
  const s = world.surface;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    if (A.layer[i] === 0) {
      if (A.x[i] < 0 || A.y[i] < 0 || A.x[i] >= s.w || A.y[i] >= s.h) return `ant ${i} off the map`;
      if (s.block[(A.y[i] | 0) * s.w + (A.x[i] | 0)] & 1)
        return `ant ${i} in solid, state ${A.state[i]}`;
    } else if (A.layer[i] === 1) {
      const nest = world.colonies[A.colony[i]].nest;
      if (nest.soil[(A.y[i] | 0) * nest.w + (A.x[i] | 0)] !== 0)
        return `ant ${i} buried, state ${A.state[i]}`;
    }
  }
  return null;
}

export function runJob({ seed, years }) {
  const t0 = performance.now();
  const world = createWorld({ seed });
  let error = null;
  let lastAliveYear = 0;
  let heapStart = 0;
  let maxList = 0;
  for (let y = 0; y < years && !error; y++) {
    try {
      for (let t = 0; t < DAYS_PER_YEAR * TICKS_PER_DAY; t++) stepWorld(world);
    } catch (e) {
      error = `year ${y}: ${e.message}`;
      break;
    }
    error = checkHealth(world) ?? checkShape(world);
    const c = world.colonies[0].counts;
    if (c.workers + c.soldiers > 0) lastAliveYear = y;
    if (y === 9) heapStart = heap();
    maxList = Math.max(
      maxList,
      world.resources.length,
      world.hazards.length,
      world.corpses.length,
      world.chronicleEvents.length,
      world.stats.history.length,
      world.colonies[0].nest.chambers.length,
    );
  }
  return {
    seed,
    years,
    error,
    peak: world.stats.peakPopulation,
    lastAliveYear,
    queenGenerations: world.colonies[0].queenGeneration ?? 0,
    rivalsAlive: world.colonies.slice(1).filter((c) => !c.extinct).length,
    entries: world.chronicle.entries.length,
    maxList,
    heapStart: heapStart || heap(),
    heapEnd: heap(),
    seconds: (performance.now() - t0) / 1000,
  };
}
