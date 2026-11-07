// Eggs, larvae and pupae. Development is monotonic: stage only ever goes up.
import {
  D_DROWN,
  EGG,
  GYNE,
  L_NONE,
  LARVA,
  LAYER_NEST,
  MALE,
  MAX_BROOD,
  PUPA,
  SOLDIER,
  SPRING,
  SUMMER,
  TICKS_PER_DAY,
  WORKER,
} from '../data/constants.js';
import { rand } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { spawnAdult } from '../ants/spawn.js';
import { deposit } from '../pheromone/field.js';

/** Stage durations in days at optimal temperature. */
const STAGE_DAYS = [3, 5, 4];
const OPTIMAL_TEMP = 25;
const TEMP_WIDTH = 10;
/** Below this temperature brood does not develop at all. */
const STALL_TEMP = 7;
const LARVA_STARVE_DAYS = 4;
const EGG_COST = 0.05;
export const FEED_AMOUNT = 0.18;
/** Brood in flooded cells die after this many ticks. */
const FLOOD_LETHAL = 160;
const FLOOD_DEPTH = 0.5;
const ALATE_MIN_ADULTS = 350;
const ALATE_RATE = 0.05;
const ALATE_BOOST = 3;
const GYNE_SHARE = 0.35;
const EMERGENCY_QUEEN_RATE = 0.2;
const QUEEN_SIGNAL_LOW = 0.15;
const CANNIBAL_RETURN = 0.6;
const EMERGE_CROP = 0.3;
/** Brood smell, which is how a nurse finds the pile. Each item renews it on its own cadence. */
const BROOD_SCENT_PERIOD = 32;
const BROOD_SCENT = 1.2;
const BROOD_INFECTION_GROWTH = 0.0002;

export function createBroodPool(capacity = MAX_BROOD) {
  const n = capacity;
  const free = new Int32Array(n);
  for (let i = 0; i < n; i++) free[i] = n - 1 - i;
  return {
    capacity: n,
    free,
    freeTop: n,
    top: 0,
    count: 0,
    alive: new Uint8Array(n),
    stage: new Uint8Array(n),
    progress: new Float32Array(n),
    fed: new Float64Array(n),
    starving: new Float32Array(n),
    flooded: new Float32Array(n),
    infection: new Float32Array(n),
    x: new Float32Array(n),
    y: new Float32Array(n),
    carried: new Uint8Array(n),
    chamber: new Int16Array(n),
    mother: new Int32Array(n),
  };
}

function allocBrood(b) {
  if (b.freeTop === 0) return -1;
  const i = b.free[--b.freeTop];
  b.alive[i] = 1;
  b.count++;
  if (i >= b.top) b.top = i + 1;
  b.progress[i] = 0;
  b.fed[i] = 0;
  b.starving[i] = 0;
  b.flooded[i] = 0;
  b.infection[i] = 0;
  b.carried[i] = 0;
  return i;
}

export function freeBrood(b, i) {
  b.alive[i] = 0;
  b.count--;
  b.free[b.freeTop++] = i;
  while (b.top > 0 && !b.alive[b.top - 1]) b.top--;
}

/** A queen lays an egg at a cell of the given chamber. The cost is taken from her crop. */
export function layEgg(world, colony, queen, cell, chamberId) {
  const A = world.ants;
  const b = world.brood;
  if (A.crop[queen] < EGG_COST) return -1;
  const i = allocBrood(b);
  if (i < 0) return -1;
  const nest = colony.nest;
  b.stage[i] = EGG;
  b.x[i] = (cell % nest.w) + 0.2 + rand(world.rng) * 0.6;
  b.y[i] = Math.floor(cell / nest.w) + 0.2 + rand(world.rng) * 0.6;
  b.chamber[i] = chamberId;
  A.crop[queen] -= EGG_COST;
  colony.ledger.broodFed += EGG_COST;
  colony.stats.eggsLaid++;
  return i;
}

/** Temperature curve: a bell around the optimum, zero below the stall temperature. */
export function developmentRate(temp) {
  if (temp <= STALL_TEMP) return 0;
  const d = (temp - OPTIMAL_TEMP) / TEMP_WIDTH;
  return Math.exp(-0.5 * d * d);
}

/** Nurses and the founding queen feed larvae through here. */
export function feedLarva(world, colony, i, amount) {
  const b = world.brood;
  b.fed[i] += amount;
  b.starving[i] = 0;
  colony.ledger.broodFed += amount;
}

/** A larva that has eaten enough for its current stage of growth is not hungry. */
export function isHungry(world, i) {
  const b = world.brood;
  return (
    b.alive[i] === 1 &&
    b.stage[i] === LARVA &&
    b.fed[i] < world.params.larvaFood * (b.progress[i] + 0.15)
  );
}

function chooseCaste(world, colony) {
  const p = world.params;
  const r = world.rng;
  const counts = colony.counts;
  // Queen scent suppresses reproductive larvae. When it fades, young larvae can become queens.
  if (
    colony.queenSignal < QUEEN_SIGNAL_LOW &&
    counts.queens === 0 &&
    rand(r) < EMERGENCY_QUEEN_RATE
  )
    return GYNE;
  const season = seasonOf(world.tick);
  const adults = counts.workers + counts.soldiers;
  const food = colony.stores.dry + colony.stores.wet;
  if (
    (season === SPRING || season === SUMMER) &&
    adults > ALATE_MIN_ADULTS &&
    food > adults * 0.8 &&
    rand(r) < (colony.alateBoostUntil > world.tick ? ALATE_RATE * ALATE_BOOST : ALATE_RATE)
  ) {
    return rand(r) < GYNE_SHARE ? GYNE : MALE;
  }
  if (
    rand(r) <
    p.soldierFraction *
      (colony.genome ? colony.genome.soldierLean : 1) *
      colony.policy.soldierBias *
      (1 + Math.min(2, colony.alarm * 2))
  )
    return SOLDIER;
  return WORKER;
}

function emerge(world, colony, i) {
  const b = world.brood;
  const caste = chooseCaste(world, colony);
  const a = spawnAdult(world, colony, caste, b.x[i], b.y[i], LAYER_NEST);
  if (a >= 0) {
    // New adults leave the pupa with a little in the crop, drawn from what the larva ate.
    world.ants.crop[a] = EMERGE_CROP;
    colony.ledger.recycled += EMERGE_CROP;
    colony.stats.emerged++;
    if (colony.stats.emerged === 1)
      world.chronicleEvents.push({ type: 'firstWorker', colony: colony.id, tick: world.tick });
    if (caste === GYNE)
      world.chronicleEvents.push({ type: 'gyneEmerged', colony: colony.id, tick: world.tick });
  }
  freeBrood(b, i);
}

export function dropCarriedBrood(world, antIndex) {
  const A = world.ants;
  const b = world.brood;
  const k = A.target[antIndex];
  if (k >= 0 && k < b.capacity && b.alive[k] && b.carried[k]) {
    b.carried[k] = 0;
    b.x[k] = A.x[antIndex];
    b.y[k] = A.y[antIndex];
  }
  A.loadType[antIndex] = L_NONE;
  A.load[antIndex] = 0;
}

/** Develops, starves and floods brood. Runs per tick but touches each item cheaply. */
export function stepBrood(world) {
  const b = world.brood;
  if (!b.count) return;
  const colony = world.colonies[0];
  const nest = colony.nest;
  if (!nest) return;
  const p = world.params;
  const STARVE_LIMIT = LARVA_STARVE_DAYS * TICKS_PER_DAY;
  const speed = p.broodSpeed / TICKS_PER_DAY;
  for (let i = 0; i < b.top; i++) {
    if (!b.alive[i]) continue;
    const cell = (b.y[i] | 0) * nest.w + (b.x[i] | 0);
    if ((world.tick + i) % BROOD_SCENT_PERIOD === 0) {
      deposit(nest.fields.brood, b.x[i], b.y[i], BROOD_SCENT);
    }
    if (b.infection[i] > 0) {
      b.infection[i] += BROOD_INFECTION_GROWTH;
      if (b.infection[i] >= 1) {
        colony.stats.broodLost++;
        freeBrood(b, i);
        continue;
      }
    }
    if (b.carried[i] === 0 && nest.water[cell] > FLOOD_DEPTH) {
      b.flooded[i] += 1;
      if (b.flooded[i] > FLOOD_LETHAL) {
        colony.stats.broodLost++;
        colony.deaths[D_DROWN]++;
        freeBrood(b, i);
        continue;
      }
    }
    const stage = b.stage[i];
    let rate = developmentRate(nest.temp[cell]) * speed;
    if (stage === LARVA) {
      // Growth stops when a larva has outgrown its food, and in the end it starves.
      if (b.fed[i] < p.larvaFood * b.progress[i]) {
        rate = 0;
        b.starving[i] += 1;
        if (b.starving[i] > STARVE_LIMIT) {
          colony.stats.broodLost++;
          freeBrood(b, i);
          continue;
        }
      }
    }
    b.progress[i] += rate / STAGE_DAYS[stage];
    if (b.progress[i] >= 1) {
      if (stage === PUPA) {
        emerge(world, colony, i);
      } else {
        b.stage[i] = stage + 1;
        b.progress[i] = 0;
        // A larva's food counter restarts relative to its own stage only.
        if (stage === LARVA) b.fed[i] = 0;
      }
    }
  }
}

/**
 * Nurses eat eggs when the colony is starving. It is grim and real, and it is the colony's way of
 * turning next month's workers into today's food. Returns the energy recovered, always less than
 * what was spent making the egg, which means the recycling can never create food.
 */
export function cannibalise(world, colony, antIndex) {
  const b = world.brood;
  const A = world.ants;
  for (let tries = 0; tries < 6; tries++) {
    const i = Math.floor(rand(world.rng) * b.top);
    if (!b.alive[i] || b.carried[i] || b.stage[i] !== EGG) continue;
    freeBrood(b, i);
    const got = EGG_COST * CANNIBAL_RETURN;
    A.crop[antIndex] += got;
    colony.ledger.recycled += got;
    colony.stats.broodEaten++;
    return got;
  }
  return 0;
}
