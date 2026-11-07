// Struct-of-arrays ant storage. Slots are recycled through a free list, and a generation counter
// lets targets detect that the ant they point at has been replaced.
import { HISTORY_LEN, MAX_ANTS, NUM_TASKS } from '../data/constants.js';

export function createAntPool(capacity = MAX_ANTS) {
  const n = capacity;
  const free = new Int32Array(n);
  for (let i = 0; i < n; i++) free[i] = n - 1 - i;
  return {
    capacity: n,
    freeTop: n,
    free,
    top: 0,
    count: 0,
    alive: new Uint8Array(n),
    gen: new Uint32Array(n),
    colony: new Uint8Array(n),
    caste: new Uint8Array(n),
    task: new Uint8Array(n),
    state: new Uint8Array(n),
    layer: new Uint8Array(n),
    x: new Float32Array(n),
    y: new Float32Array(n),
    h: new Float32Array(n),
    size: new Float32Array(n),
    age: new Float32Array(n),
    life: new Float32Array(n),
    // Float64 so that the food ledger stays exact over long runs.
    crop: new Float64Array(n),
    load: new Float64Array(n),
    loadType: new Uint8Array(n),
    loadQ: new Float32Array(n),
    health: new Float32Array(n),
    maxHealth: new Float32Array(n),
    contactTick: new Int32Array(n),
    infection: new Float32Array(n),
    memX: new Float32Array(n),
    memY: new Float32Array(n),
    memQ: new Float32Array(n),
    memV: new Float32Array(n),
    // What this trip makes of the player's paint: one of the BRUSH_ codes in data/constants.js.
    brush: new Uint8Array(n),
    homeX: new Float32Array(n),
    homeY: new Float32Array(n),
    steps: new Float32Array(n),
    tripLen: new Float32Array(n),
    timer: new Int32Array(n),
    wall: new Uint8Array(n),
    wallD: new Float32Array(n),
    side: new Int8Array(n),
    nav: new Uint8Array(n),
    after: new Uint8Array(n),
    target: new Int32Array(n),
    targetGen: new Uint32Array(n),
    noise: new Float32Array(n),
    thresholds: new Float32Array(n * NUM_TASKS),
    history: new Int32Array(n * HISTORY_LEN),
    historyTop: new Uint8Array(n),
  };
}

/** Claims a slot, or returns -1 if the pool is full. The caller fills in the fields. */
export function allocAnt(ants) {
  if (ants.freeTop === 0) return -1;
  const i = ants.free[--ants.freeTop];
  ants.alive[i] = 1;
  ants.gen[i]++;
  ants.count++;
  if (i >= ants.top) ants.top = i + 1;
  ants.historyTop[i] = 0;
  ants.history.fill(0, i * HISTORY_LEN, (i + 1) * HISTORY_LEN);
  ants.thresholds.fill(0.5, i * NUM_TASKS, (i + 1) * NUM_TASKS);
  ants.load[i] = 0;
  ants.loadType[i] = 0;
  ants.loadQ[i] = 0;
  ants.memQ[i] = 0;
  ants.brush[i] = 0;
  ants.infection[i] = 0;
  ants.steps[i] = 0;
  ants.tripLen[i] = 0;
  ants.timer[i] = 0;
  ants.wall[i] = 0;
  ants.target[i] = -1;
  ants.side[i] = 1;
  ants.health[i] = 1;
  return i;
}

/** Frees a slot. Only `killAnt` in ants/death.js should call this for a living ant. */
export function freeAnt(ants, i) {
  ants.alive[i] = 0;
  ants.count--;
  ants.free[ants.freeTop++] = i;
  while (ants.top > 0 && !ants.alive[ants.top - 1]) ants.top--;
}

/** Records something for the inspector. Packed as tick * 64 + code. */
export function logHistory(world, i, code) {
  const ants = world.ants;
  const t = ants.historyTop[i];
  ants.history[i * HISTORY_LEN + (t % HISTORY_LEN)] = world.tick * 64 + code;
  ants.historyTop[i] = (t + 1) % 251;
}
