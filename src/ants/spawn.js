// Creating adults. Called from brood emergence and world creation only.
import {
  GYNE,
  L_NONE,
  LAYER_NEST,
  LAYER_SURFACE,
  MALE,
  QUEEN,
  S_REST,
  S_QUEEN,
  S_RETURN,
  SOLDIER,
  T_IDLE,
  TICKS_PER_DAY,
  TICKS_PER_YEAR,
} from '../data/constants.js';
import { gauss, rand } from '../sim/rng.js';
import { allocAnt } from './pool.js';
import { initThresholds } from './tasks.js';

const MALE_LIFESPAN_DAYS = 18;
const GYNE_LIFESPAN_DAYS = 40;
const LIFE_VARIATION = 0.18;
const SOLDIER_SIZE = 1.45;
const MALE_SIZE = 0.8;
const QUEEN_SIZE = 1.9;

/** Lifespan in ticks for a new ant of a caste. */
function lifespanOf(world, caste) {
  const p = world.params;
  const r = world.rng;
  const noise = 1 + LIFE_VARIATION * gauss(r);
  if (caste === QUEEN) return p.queenLifespan * TICKS_PER_YEAR * Math.max(0.3, noise);
  if (caste === MALE) return MALE_LIFESPAN_DAYS * TICKS_PER_DAY * Math.max(0.3, noise);
  if (caste === GYNE) return GYNE_LIFESPAN_DAYS * TICKS_PER_DAY * Math.max(0.3, noise);
  return p.workerLifespan * TICKS_PER_DAY * Math.max(0.3, noise);
}

/** Creates an adult. Returns its slot, or -1 if the pool is full. */
export function spawnAdult(world, colony, caste, x, y, layer) {
  const A = world.ants;
  const i = allocAnt(A);
  if (i < 0) return -1;
  const r = world.rng;
  const species = colony.species;
  A.colony[i] = colony.id;
  A.caste[i] = caste;
  A.layer[i] = layer;
  A.x[i] = x;
  A.y[i] = y;
  A.h[i] = rand(r) * 2 * Math.PI;
  A.age[i] = 0;
  A.life[i] = lifespanOf(world, caste);
  A.noise[i] = Math.max(0.3, 1 + 0.35 * gauss(r));
  A.task[i] = T_IDLE;
  A.loadType[i] = L_NONE;
  A.crop[i] = 0;
  const main = colony.entrances[0];
  A.homeX[i] = main.x;
  A.homeY[i] = main.y;
  const heritable = colony.genome ? colony.genome.bodySize : 1;
  let size = species.size * heritable * (1 + 0.08 * gauss(r));
  if (caste === SOLDIER) size *= SOLDIER_SIZE;
  if (caste === MALE) size *= MALE_SIZE;
  if (caste === QUEEN || caste === GYNE) size *= QUEEN_SIZE;
  A.size[i] = size;
  A.maxHealth[i] = species.health * (caste === SOLDIER ? 2 : caste === QUEEN ? 4 : 1);
  A.health[i] = A.maxHealth[i];
  if (layer === LAYER_NEST) {
    A.state[i] = caste === QUEEN ? S_QUEEN : S_REST;
    A.timer[i] = 1 + Math.floor(rand(r) * 40);
  } else if (layer === LAYER_SURFACE) {
    A.state[i] = S_RETURN;
  }
  initThresholds(world, i, colony);
  return i;
}
