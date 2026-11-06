// Light genetics: a colony's heritable leanings. They drift when a new queen takes over, so
// colonies with the same species and start still develop their own strengths.
import { NUM_TASKS, T_IDLE } from '../data/constants.js';
import { gauss } from '../sim/rng.js';

const FOUNDER_SPREAD = 0.2;
const DRIFT = 0.06;
const MIN_THRESHOLD = 0.15;
const MAX_THRESHOLD = 1.2;

export function createGenome(rng) {
  const thresholds = new Float64Array(NUM_TASKS);
  for (let t = 0; t < NUM_TASKS; t++) thresholds[t] = 0.5 * Math.exp(FOUNDER_SPREAD * gauss(rng));
  thresholds[T_IDLE] = 1;
  return {
    thresholds,
    /** Reduces infection received. Costs nothing here, since variation is what matters. */
    resistance: Math.exp(0.25 * gauss(rng)),
    /** Larger bodies carry more and eat more. */
    bodySize: Math.exp(0.06 * gauss(rng)),
    /** Fraction of larvae leaning towards soldier. */
    soldierLean: Math.exp(0.3 * gauss(rng)),
    coldHardy: 0.5 * gauss(rng),
  };
}

export function driftGenome(world, colony) {
  const g = colony.genome;
  if (!g) return;
  const r = world.rng;
  for (let t = 0; t < NUM_TASKS; t++) {
    if (t === T_IDLE) continue;
    const v = g.thresholds[t] * Math.exp(DRIFT * gauss(r));
    g.thresholds[t] = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, v));
  }
  g.resistance *= Math.exp(DRIFT * gauss(r));
  g.bodySize *= Math.exp(DRIFT * 0.3 * gauss(r));
  g.soldierLean *= Math.exp(DRIFT * gauss(r));
}
