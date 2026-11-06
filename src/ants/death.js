// Removing an ant. Every list that can hold an ant id checks alive and generation before use,
// and this is the only place that frees a living slot, so a dead ant cannot linger.
import {
  D_FLIGHT,
  L_BROOD,
  L_DRY,
  L_SUBSTRATE,
  LAYER_HOME,
  LAYER_NEST,
  LAYER_SURFACE,
  MALE,
  GYNE,
  QUEEN,
  S_BRIDGE,
  S_GROUP_CARRY,
  S_RAFT,
} from '../data/constants.js';
import { deposit } from '../pheromone/field.js';
import { freeAnt } from './pool.js';
import { dropCarriedBrood } from '../brood/brood.js';

const CORPSE_LIMIT = 800;
const DEATH_SCENT = 6;

export function killAnt(world, i, cause) {
  const A = world.ants;
  if (!A.alive[i]) return;
  const colony = world.colonies[A.colony[i]];
  const layer = A.layer[i];

  let lost = A.crop[i];
  if (A.loadType[i] >= L_DRY && A.loadType[i] <= L_SUBSTRATE) lost += A.load[i];
  colony.ledger.lost += lost;
  if (A.loadType[i] === L_BROOD) dropCarriedBrood(world, i);

  colony.deaths[cause]++;
  colony.deathsToday++;
  if (world.stats) world.stats.deathsToday[cause]++;

  if (A.state[i] === S_BRIDGE) releaseBridgeCell(world, i);
  if (A.state[i] === S_GROUP_CARRY) releaseCarrier(world, i);
  if (A.state[i] === S_RAFT) world.raftedToday = (world.raftedToday ?? 0) + 1;

  const caste = A.caste[i];
  if (caste === QUEEN) {
    world.chronicleEvents.push({
      type: 'queenDied',
      colony: colony.id,
      cause,
      age: A.age[i],
      tick: world.tick,
    });
  }

  if (cause !== D_FLIGHT && layer !== LAYER_HOME && caste !== MALE && caste !== GYNE) {
    addCorpse(world, A.x[i], A.y[i], layer, colony.id);
    if (layer === LAYER_SURFACE) deposit(world.fields.death, A.x[i], A.y[i], DEATH_SCENT);
    else if (layer === LAYER_NEST && colony.nest)
      deposit(colony.nest.fields.death, A.x[i], A.y[i], DEATH_SCENT);
  }
  freeAnt(A, i);
}

export function addCorpse(world, x, y, layer, colonyId) {
  if (world.corpses.length >= CORPSE_LIMIT) world.corpses.shift();
  world.corpses.push({ x, y, layer, colony: colonyId, born: world.tick });
  if (layer === LAYER_NEST) {
    const colony = world.colonies[colonyId];
    if (colony.nest) colony.nest.dirty = true;
  }
}

export function releaseBridgeCell(world, i) {
  const s = world.surface;
  const A = world.ants;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (s.bridge[c] === i) {
    s.bridge[c] = -1;
    if (s.water[c] > 0) s.block[c] |= 2;
  }
}

export function releaseCarrier(world, i) {
  const A = world.ants;
  const r = world.resources.find((res) => res.id === A.target[i]);
  if (r && r.carriers > 0) r.carriers--;
}
