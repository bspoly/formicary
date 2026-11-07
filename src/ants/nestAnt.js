// Life below ground: walking the distance maps, eating, nursing, digging, carrying.
import {
  CH_ENTRANCE,
  CH_TUNNEL,
  CH_FUNGUS,
  CH_GRAVE,
  CH_NURSERY,
  CH_STORE,
  CH_WASTE,
  DX4,
  DY4,
  L_BROOD,
  L_CORPSE,
  L_DRY,
  L_NONE,
  L_SOIL,
  L_SUBSTRATE,
  L_WASTE,
  L_WET,
  LAYER_NEST,
  LAYER_SURFACE,
  NAV_CORPSE,
  NAV_FRONTIER,
  S_CARRY_BROOD,
  S_CARRY_CORPSE,
  S_CARRY_SOIL,
  S_CARRY_WASTE,
  S_DIG,
  S_DORMANT,
  S_DUMP_SOIL,
  S_EAT,
  S_FARM,
  S_GUARD,
  S_ISOLATE,
  S_NUPTIAL,
  S_NURSE,
  S_RAID,
  S_REST,
  S_SEARCH,
  S_SEEK_CORPSE,
  S_SEEK_CORPSE_OUTSIDE,
  S_UNLOAD,
  S_WALK,
  SOIL_AIR,
  SOIL_HARDNESS,
  SOIL_STONE,
  T_DIG,
  T_FARM,
  T_FORAGE,
  T_GUARD,
  T_NURSE,
  T_SCOUT,
  T_UNDERTAKE,
} from '../data/constants.js';
import { FEED_AMOUNT, cannibalise, feedLarva, isHungry } from '../brood/brood.js';
import { anyNeighbour } from './spatial.js';
import { hasChamber, randomChamberCell, firstChamber } from '../nest/nest.js';
import { onCellDug, proposeSite } from '../nest/digging.js';
import { rand } from '../sim/rng.js';
import { reconsiderTask, surfaceWarmth } from './tasks.js';
import { logHistory } from './pool.js';
import { placeAnt } from './move.js';
import { doorsShut } from '../nest/climate.js';
import { chooseDeparture, reportSite } from './recruitment.js';

const NEST_SPEED = 1;
const LOADED_SPEED = 0.8;
const TASK_PERIOD_REFERENCE = 70;
const NURSE_SHIFT = 140;
const NURSE_PERIOD = 10;
const NURSE_SAMPLES = 8;
const HUNGRY = 0.25;
const EAT_TO = 0.85;
const WANDER_PERIOD = 25;
const WANDER_STEP = 0.5;
const DOOR_SHUT_REST = 40;
const SPREAD_STEP_A = 0.7548776662;
const SPREAD_STEP_B = 0.569840291;
const SETTLE_PERIOD = 6;
const SETTLE_STEP = 0.9;
const SETTLE_REACH = 0.85;
const SETTLE_CLOSE = 0.6;
const DIG_SHIFT = 200;
const FARM_SHIFT = 160;
const FARM_RATE = 0.012;
const SOLICIT_RADIUS = 2;
const SOLICIT_AMOUNT = 0.3;
const SOLICIT_MIN_DONOR = 0.55;
const SICK_LEAVE_LEVEL = 0.45;
const BROOD_MOVE_CHANCE = 0.08;
const WARM_ENOUGH_GAIN = 3;
const FARMER_SUBSTRATE_YIELD = 0.8;
const BROOD_CONTACT_RISK = 8;
const BROOD_INFECTION_DOSE = 0.1;
const HEAL_RATE = 0.0006;
const HEAL_MIN_CROP = 0.3;
const ALARM_WAKES = 0.5;
const ALARM_FELT = 0.02;
const NEST_ALARM_REST_TICKS = 4;

/** Begin walking to a destination map, then enter state `after` on arrival. */
export function startWalk(world, i, nav, after) {
  const A = world.ants;
  A.nav[i] = nav;
  A.after[i] = after;
  A.state[i] = S_WALK;
}

function walkSpeed(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  return (
    (A.load[i] > 0 || A.loadType[i] !== L_NONE ? LOADED_SPEED : NEST_SPEED) *
    world.params.antSpeed *
    colony.species.speed
  );
}

/**
 * Takes one step downhill on a distance map. Moving towards the centre of an adjacent air cell
 * keeps the ant inside the rectangle made by the two cells, so it can never clip into soil.
 * Returns true on arrival.
 */
export function walkOnMap(world, i, nest, map) {
  const A = world.ants;
  const w = nest.w;
  const cx = A.x[i] | 0;
  const cy = A.y[i] | 0;
  const c = cy * w + cx;
  const d = map[c];
  if (d <= 0) return true;
  let best = -1;
  let bestD = d;
  const start = (i + world.tick) & 3;
  for (let k = 0; k < 4; k++) {
    const dir = (k + start) & 3;
    const nx = cx + DX4[dir];
    const ny = cy + DY4[dir];
    if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
    const n = ny * w + nx;
    const nd = map[n];
    // The map can be a few ticks stale after a roof fall, so soil is checked as well as distance.
    if (nd >= 0 && nd < bestD && nest.soil[n] === SOIL_AIR) {
      bestD = nd;
      best = dir;
    }
  }
  if (best < 0) return true;
  const offset = ((i % 7) - 3) * 0.07;
  const tx = cx + DX4[best] + 0.5 + offset;
  const ty = cy + DY4[best] + 0.5 + offset;
  const dx = tx - A.x[i];
  const dy = ty - A.y[i];
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  const v = walkSpeed(world, i);
  const step = v < len ? v : len;
  A.x[i] += (dx / len) * step;
  A.y[i] += (dy / len) * step;
  A.h[i] = Math.atan2(dy, dx);
  nest.traffic[c] += 1;
  return false;
}

/** A small random step within the current chamber. It keeps a resting nest gently alive. */
function wander(world, i, nest) {
  const A = world.ants;
  const r = world.rng;
  const nx = A.x[i] + (rand(r) - 0.5) * 2 * WANDER_STEP;
  const ny = A.y[i] + (rand(r) - 0.5) * 2 * WANDER_STEP;
  const cx = nx | 0;
  const cy = ny | 0;
  if (nx < 0 || ny < 0 || cx >= nest.w || cy >= nest.h) return;
  if (nest.soil[cy * nest.w + cx] === SOIL_AIR) {
    A.h[i] = Math.atan2(ny - A.y[i], nx - A.x[i]);
    placeAnt(A, i, nx, ny);
  }
}

/**
 * Where in a room ant i rests, within a circle of radius SETTLE_REACH. Angle and distance use two
 * unrelated irrational steps, the R2 sequence, which fills a disc evenly however many ants there are.
 * With a single step for both, as the first version had, every ant sat on one spiral.
 */
export function restingSpot(i) {
  const angle = ((i * SPREAD_STEP_A) % 1) * 2 * Math.PI;
  const reach = Math.sqrt((i * SPREAD_STEP_B) % 1) * SETTLE_REACH;
  return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
}

/**
 * Resting ants spread through a room rather than heaping up at its door. Each keeps to a spot of its
 * own, as real workers keep to small personal zones (Sendova-Franks and Franks, 1995).
 */
function settleIn(world, i, nest) {
  const A = world.ants;
  const id = nest.chamberId[(A.y[i] | 0) * nest.w + (A.x[i] | 0)];
  if (!id) return;
  const room = nest.chambers.find((r) => r.id === id);
  if (!room) return;
  const spot = restingSpot(i);
  const dx = room.cx + spot.x * room.rx - A.x[i];
  const dy = room.cy + spot.y * room.ry - A.y[i];
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < SETTLE_CLOSE) return;
  const step = len < SETTLE_STEP ? len : SETTLE_STEP;
  const nx = A.x[i] + (dx / len) * step;
  const ny = A.y[i] + (dy / len) * step;
  const cell = (ny | 0) * nest.w + (nx | 0);
  if (nest.soil[cell] === SOIL_AIR && nest.chamberId[cell] === id) {
    A.h[i] = Math.atan2(dy, dx);
    placeAnt(A, i, nx, ny);
  }
}

/** One step up a nest scent if there is any to smell, otherwise a small random step. */
function climbOrWander(world, i, nest, scent) {
  const A = world.ants;
  const w = nest.w;
  const cx = A.x[i] | 0;
  const cy = A.y[i] | 0;
  let best = scent[cy * w + cx];
  let bx = -1;
  let by = -1;
  for (let k = 0; k < 4; k++) {
    const nx = cx + DX4[k];
    const ny = cy + DY4[k];
    if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
    const n = ny * w + nx;
    if (nest.soil[n] === SOIL_AIR && scent[n] > best) {
      best = scent[n];
      bx = nx;
      by = ny;
    }
  }
  if (bx < 0) {
    wander(world, i, nest);
    return;
  }
  placeAnt(A, i, bx + 0.5, by + 0.5);
  A.h[i] = Math.atan2(by - cy, bx - cx);
}

/** After finishing something: consider the colony's needs, then start whatever that is. */
function nextJob(world, i) {
  reconsiderTask(world, i);
  startTask(world, i);
}

/**
 * How long an ant stays with something before it reconsiders. Shifts scale with the same tunable,
 * since a colony that rethinks often does so in everything it does.
 */
const shift = (world, base) => (base * world.params.taskPeriod) / TASK_PERIOD_REFERENCE;

function rest(world, i, ticks = world.params.taskPeriod) {
  const A = world.ants;
  A.state[i] = S_REST;
  A.timer[i] = ticks;
}

function startTask(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const nest = colony.nest;
  if (A.infection[i] > SICK_LEAVE_LEVEL) {
    startWalk(world, i, CH_ENTRANCE, S_ISOLATE);
    return;
  }
  switch (A.task[i]) {
    case T_NURSE:
      startWalk(world, i, CH_NURSERY, S_NURSE);
      A.timer[i] = shift(world, NURSE_SHIFT);
      return;
    case T_DIG:
      // The player's marks are scent on the ground: a digger acts on them ahead of other work.
      if (nest.marks.length) proposeSite(world, colony);
      if (!world.cache.frontierOpen && !nest.dirty && !proposeSite(world, colony)) {
        rest(world, i);
        return;
      }
      if (nest.dirty) {
        rest(world, i, 8);
        return;
      }
      startWalk(world, i, NAV_FRONTIER, S_DIG);
      A.timer[i] = shift(world, DIG_SHIFT);
      return;
    case T_FORAGE:
    case T_SCOUT:
      if (surfaceWarmth(world.weather.temp) <= 0) {
        rest(world, i);
        return;
      }
      startWalk(world, i, CH_ENTRANCE, S_SEARCH);
      return;
    case T_GUARD:
      if (colony.raid && colony.raid.slots > 0) {
        colony.raid.slots--;
        startWalk(world, i, CH_ENTRANCE, S_RAID);
      } else {
        startWalk(world, i, CH_ENTRANCE, S_GUARD);
      }
      return;
    case T_UNDERTAKE:
      if (world.cache.corpseOpen) {
        startWalk(world, i, NAV_CORPSE, S_SEEK_CORPSE);
        return;
      }
      if (colony.surfaceDead > 0) {
        startWalk(world, i, CH_ENTRANCE, S_SEEK_CORPSE_OUTSIDE);
        return;
      }
      if (colony.waste >= 1) {
        // Waste is picked up from wherever it lies, then carried to the dump.
        colony.waste -= 1;
        A.loadType[i] = L_WASTE;
        A.load[i] = 1;
        startWalk(world, i, hasChamber(nest, CH_WASTE) ? CH_WASTE : CH_ENTRANCE, S_CARRY_WASTE);
        return;
      }
      rest(world, i);
      return;
    case T_FARM:
      startWalk(world, i, CH_FUNGUS, S_FARM);
      A.timer[i] = shift(world, FARM_SHIFT);
      return;
    default:
      rest(world, i);
  }
}

/** Eat from the stores, wet food first since it will not keep. */
function eatFromStore(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const want = EAT_TO - A.crop[i];
  if (want <= 0) return true;
  const stores = colony.stores;
  const fromWet = Math.min(want, stores.wet);
  stores.wet -= fromWet;
  const fromDry = Math.min(want - fromWet, stores.dry);
  stores.dry -= fromDry;
  A.crop[i] += fromWet + fromDry;
  return fromWet + fromDry > 0;
}

/** Trophallaxis: beg from a nearby ant with a full crop. This moves food and also disease. */
function solicit(world, i) {
  const A = world.ants;
  const colony = A.colony[i];
  return anyNeighbour(world, i, SOLICIT_RADIUS, (j) => {
    if (A.colony[j] !== colony || A.crop[j] < SOLICIT_MIN_DONOR) return false;
    A.contactTick[i] = world.tick;
    A.contactTick[j] = world.tick;
    A.crop[j] -= SOLICIT_AMOUNT;
    A.crop[i] += SOLICIT_AMOUNT;
    if (world.stats) world.stats.trophallaxisToday++;
    transmit(world, j, i);
    return true;
  });
}

/** Passes infection along a contact. Rate rises with the donor's load. */
export function transmit(world, from, to) {
  const A = world.ants;
  if (A.infection[from] <= 0) return;
  // Each colony's heritable resistance decides how much of a dose takes hold.
  const genome = world.colonies[A.colony[to]].genome;
  const resist = genome ? genome.resistance : 1;
  const rate = (world.params.diseaseTransmission * A.infection[from]) / resist;
  if (rand(world.rng) < rate * 8) {
    A.infection[to] = Math.min(1, A.infection[to] + Math.max(rate, 0.03));
  }
}

function pickHungryLarva(world, chamberId) {
  const b = world.brood;
  for (let k = 0; k < NURSE_SAMPLES; k++) {
    const i = Math.floor(rand(world.rng) * b.top);
    if (isHungry(world, i) && !b.carried[i] && (chamberId === 0 || b.chamber[i] === chamberId))
      return i;
  }
  return -1;
}

/** Nurses shift brood to a nursery when one exists and is better. */
function maybeMoveBrood(world, i, nest) {
  const b = world.brood;
  const A = world.ants;
  if (rand(world.rng) > BROOD_MOVE_CHANCE) return false;
  const nursery = firstChamber(nest, CH_NURSERY);
  if (!nursery) return false;
  for (let k = 0; k < NURSE_SAMPLES; k++) {
    const j = Math.floor(rand(world.rng) * b.top);
    if (!b.alive[j] || b.carried[j]) continue;
    const cell = (b.y[j] | 0) * nest.w + (b.x[j] | 0);
    const here = nest.chambers.find((c) => c.id === b.chamber[j]);
    const flooding = nest.water[cell] > 0.2 || nest.evacuateUntil > world.tick;
    const misplaced = !here || here.type !== CH_NURSERY || here.state === 'collapsed';
    const colder = nest.temp[nursery.cells[0]] > nest.temp[cell] + WARM_ENOUGH_GAIN;
    if (!misplaced && !flooding && !colder) continue;
    b.carried[j] = 1;
    A.target[i] = j;
    A.loadType[i] = L_BROOD;
    A.load[i] = 0;
    startWalk(world, i, CH_NURSERY, S_CARRY_BROOD);
    return true;
  }
  return false;
}

function stepNurse(world, i, nest) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (--A.timer[i] <= 0) {
    nextJob(world, i);
    return;
  }
  if ((world.tick + i) % WANDER_PERIOD === 0) climbOrWander(world, i, nest, nest.fields.brood.a);
  if ((world.tick + i) % NURSE_PERIOD !== 0) return;
  if (maybeMoveBrood(world, i, nest)) return;
  if (A.crop[i] < FEED_AMOUNT + 0.05) {
    if (!eatFromStore(world, i) && cannibalise(world, colony, i) === 0 && !solicit(world, i))
      return;
  }
  const larva = pickHungryLarva(world, 0);
  if (larva >= 0 && A.crop[i] >= FEED_AMOUNT) {
    A.crop[i] -= FEED_AMOUNT;
    feedLarva(world, colony, larva, FEED_AMOUNT);
    tendBroodHygiene(world, i, larva);
    // Each feeding is a contact, so disease can reach the brood by the same route.
    colony.stats.feedings++;
  }
}

/** Feeding is contact. A sick nurse may pass it on, and a healthy one licks the larva clean. */
function tendBroodHygiene(world, i, larva) {
  const A = world.ants;
  const b = world.brood;
  const p = world.params;
  if (A.infection[i] > 0) {
    if (rand(world.rng) < p.diseaseTransmission * BROOD_CONTACT_RISK) {
      b.infection[larva] = Math.min(1, b.infection[larva] + BROOD_INFECTION_DOSE);
    }
  } else if (b.infection[larva] > 0) {
    b.infection[larva] = Math.max(0, b.infection[larva] - p.groomEffect);
  }
}

/** Finds a planned soil cell next to this ant, or -1. */
function adjacentPlanned(nest, x, y) {
  const w = nest.w;
  for (let k = 0; k < 4; k++) {
    const nx = x + DX4[k];
    const ny = y + DY4[k];
    if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
    const c = ny * w + nx;
    if (nest.plan[c] > 0 && nest.soil[c] !== SOIL_AIR && nest.soil[c] !== SOIL_STONE) return c;
  }
  return -1;
}

function stepDig(world, i, nest) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (--A.timer[i] <= 0) {
    nextJob(world, i);
    return;
  }
  const c = adjacentPlanned(nest, A.x[i] | 0, A.y[i] | 0);
  if (c < 0) {
    if (world.cache.frontierOpen && !nest.dirty) {
      const here = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
      if (world.cache.nav[NAV_FRONTIER][here] > 0) {
        startWalk(world, i, NAV_FRONTIER, S_DIG);
        return;
      }
    }
    if (!nest.dirty) nextJob(world, i);
    return;
  }
  A.h[i] = Math.atan2(Math.floor(c / nest.w) + 0.5 - A.y[i], (c % nest.w) + 0.5 - A.x[i]);
  nest.work[c] += (world.params.digRate * A.size[i]) / SOIL_HARDNESS[nest.soil[c]];
  if (nest.work[c] >= 1) {
    onCellDug(world, colony, c);
    colony.stats.cellsDug++;
    A.loadType[i] = L_SOIL;
    A.load[i] = 1;
    startWalk(world, i, CH_ENTRANCE, S_CARRY_SOIL);
  }
}

/** Food arriving at the store. Over capacity it goes in anyway, and spoils faster there. */
function unloadFood(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const type = A.loadType[i];
  if (type === L_SUBSTRATE) {
    colony.fungus.substrate += A.load[i];
    colony.substrateSeen = (colony.substrateSeen ?? 0) + A.load[i];
  } else if (type === L_DRY) {
    colony.stores.dry += A.load[i];
  } else if (type === L_WET) {
    colony.stores.wet += A.load[i];
  }
  A.load[i] = 0;
  A.loadType[i] = L_NONE;
}

function stepFarm(world, i, nest) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (--A.timer[i] <= 0) {
    nextJob(world, i);
    return;
  }
  if ((world.tick + i) % WANDER_PERIOD === 0) wander(world, i, nest);
  // A gardener turns ripe fungus into stored food. Only part of the substrate ever comes back.
  const f = colony.fungus;
  const take = Math.min(FARM_RATE, f.biomass);
  if (take > 0) {
    f.biomass -= take;
    f.harvested = (f.harvested ?? 0) + take;
    const keep = take * FARMER_SUBSTRATE_YIELD;
    colony.stores.wet += keep;
    colony.ledger.spoiled += take - keep;
  }
}

function arrive(world, i, nest) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const after = A.after[i];
  switch (after) {
    case S_EAT:
      if (!eatFromStore(world, i)) solicit(world, i);
      nextJob(world, i);
      return;
    case S_NURSE:
    case S_DIG:
    case S_FARM:
      A.state[i] = after;
      return;
    case S_UNLOAD:
      unloadFood(world, i);
      if (A.crop[i] < EAT_TO * 0.6) eatFromStore(world, i);
      nextJob(world, i);
      return;
    case S_SEARCH:
    case S_GUARD:
    case S_RAID:
    case S_ISOLATE:
    case S_NUPTIAL:
    case S_SEEK_CORPSE_OUTSIDE:
      exitNest(world, i, after);
      return;
    case S_CARRY_SOIL:
      exitNest(world, i, S_DUMP_SOIL);
      return;
    case S_CARRY_WASTE:
      if (hasChamber(nest, CH_WASTE)) {
        A.loadType[i] = L_NONE;
        A.load[i] = 0;
        colony.stats.wasteMoved++;
        nextJob(world, i);
      } else {
        exitNest(world, i, S_DUMP_SOIL);
      }
      return;
    case S_SEEK_CORPSE:
      pickCorpse(world, i, nest);
      return;
    case S_CARRY_CORPSE:
      if (hasChamber(nest, CH_GRAVE)) {
        A.loadType[i] = L_NONE;
        colony.stats.buried++;
        nextJob(world, i);
      } else {
        exitNest(world, i, S_DUMP_SOIL);
      }
      return;
    case S_CARRY_BROOD:
      dropBroodHere(world, i, nest);
      nextJob(world, i);
      return;
    case S_DORMANT:
      A.state[i] = S_DORMANT;
      return;
    default:
      rest(world, i);
  }
}

function pickCorpse(world, i, nest) {
  const A = world.ants;
  const cx = A.x[i] | 0;
  const cy = A.y[i] | 0;
  for (let k = 0; k < world.corpses.length; k++) {
    const b = world.corpses[k];
    if (b.layer === LAYER_NEST && Math.abs((b.x | 0) - cx) <= 1 && Math.abs((b.y | 0) - cy) <= 1) {
      world.corpses.splice(k, 1);
      nest.dirty = true;
      A.loadType[i] = L_CORPSE;
      A.load[i] = 1;
      startWalk(world, i, hasChamber(nest, CH_GRAVE) ? CH_GRAVE : CH_ENTRANCE, S_CARRY_CORPSE);
      return;
    }
  }
  nest.dirty = true;
  nextJob(world, i);
}

/** Normally the nursery. In an evacuation or a flood, the driest and highest ready room. */
function broodDestination(world, nest) {
  if (!(nest.evacuateUntil > world.tick) && !nest.floodActive)
    return firstChamber(nest, CH_NURSERY);
  let best = null;
  for (const c of nest.chambers) {
    if (c.state !== 'ready' || c.type === CH_TUNNEL || !c.dug) continue;
    if (!best || c.cy < best.cy) best = c;
  }
  return best;
}

function dropBroodHere(world, i, nest) {
  const A = world.ants;
  const b = world.brood;
  const j = A.target[i];
  if (j >= 0 && b.alive[j] && b.carried[j]) {
    const nursery = broodDestination(world, nest);
    const cell = nursery ? randomChamberCell(world, nest, nursery) : null;
    if (cell !== null && nest.water[cell] <= 0.2) {
      b.x[j] = (cell % nest.w) + 0.5;
      b.y[j] = Math.floor(cell / nest.w) + 0.5;
      b.chamber[j] = nursery.id;
    } else {
      b.x[j] = A.x[i];
      b.y[j] = A.y[i];
    }
    b.carried[j] = 0;
  }
  A.loadType[i] = L_NONE;
  A.load[i] = 0;
}

/** One tick for an ant in the nest. */
export function stepNestAnt(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const nest = colony.nest;
  const state = A.state[i];
  const hungry = A.crop[i] < HUNGRY;
  if (
    hungry &&
    (world.tick + i) % 16 === 0 &&
    (state === S_REST ||
      state === S_NURSE ||
      state === S_DIG ||
      state === S_FARM ||
      // A sleeper who runs low wakes to eat. Otherwise a colony could starve beside a full larder.
      state === S_DORMANT)
  ) {
    // In the nursery a nurse may just solicit from a neighbour. Otherwise walk to the store.
    if (!solicit(world, i)) startWalk(world, i, CH_STORE, S_EAT);
    return;
  }
  switch (state) {
    case S_WALK: {
      const map = world.cache.nav[A.nav[i]];
      if (walkOnMap(world, i, nest, map)) arrive(world, i, nest);
      return;
    }
    case S_REST:
      if ((world.tick + i) % SETTLE_PERIOD === 0) settleIn(world, i, nest);
      if (A.health[i] < A.maxHealth[i] && A.crop[i] > HEAL_MIN_CROP) {
        A.health[i] = Math.min(A.maxHealth[i], A.health[i] + HEAL_RATE);
      }
      if ((world.tick + i) % WANDER_PERIOD === 0) {
        wander(world, i, nest);
        if (nest.fields.alarm.a[(A.y[i] | 0) * nest.w + (A.x[i] | 0)] > ALARM_WAKES) {
          // Alarm passes by smell: anyone resting in it wakes, and the colony's alert goes up.
          A.timer[i] = Math.min(A.timer[i], NEST_ALARM_REST_TICKS);
          colony.alarm = Math.min(1, colony.alarm + ALARM_FELT);
        }
      }
      if (--A.timer[i] <= 0) nextJob(world, i);
      return;
    case S_NURSE:
      stepNurse(world, i, nest);
      return;
    case S_DIG:
      stepDig(world, i, nest);
      return;
    case S_FARM:
      stepFarm(world, i, nest);
      return;
    case S_DORMANT:
      if ((world.tick + i) % SETTLE_PERIOD === 0) settleIn(world, i, nest);
      return;
    default:
      rest(world, i);
  }
}

/** Arrival from the surface: this is where foragers enter the nest and go to the stores. */
export function enterNest(world, i, entrance) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  A.layer[i] = LAYER_NEST;
  A.x[i] = (entrance.nx % colony.nest.w) + 0.5;
  A.y[i] = Math.floor(entrance.nx / colony.nest.w) + 0.5;
  A.steps[i] = 0;
  A.wall[i] = 0;
  if (world.tripLog && A.load[i] > 0) {
    world.tripLog.push({ tick: world.tick, kind: 'home', len: A.tripLen[i], id: A.target[i] });
  }
  if (A.load[i] > 0 && A.loadType[i] <= L_SUBSTRATE && A.loadType[i] >= L_DRY)
    reportSite(world, i, colony);
  A.tripLen[i] = 0;
  const type = A.loadType[i];
  if (type === L_DRY || type === L_WET) {
    colony.dayDelivered = (colony.dayDelivered ?? 0) + A.load[i];
    startWalk(world, i, CH_STORE, S_UNLOAD);
  } else if (type === L_SUBSTRATE) {
    startWalk(world, i, CH_FUNGUS, S_UNLOAD);
  } else {
    A.load[i] = 0;
    A.loadType[i] = L_NONE;
    if (A.crop[i] < HUNGRY) startWalk(world, i, CH_STORE, S_EAT);
    else nextJob(world, i);
  }
}

/** Departure to the surface. `state` is what the ant will do up there. */
function exitNest(world, i, state) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (doorsShut(colony.nest)) {
    // Nobody gets out. An ant with nothing to carry goes back to resting, and may find other work.
    // One with a load waits here to take it out, so digging stalls while the doors are shut.
    if (A.loadType[i] === L_NONE) rest(world, i, DOOR_SHUT_REST);
    else if (A.crop[i] < HUNGRY) eatFromStore(world, i);
    return;
  }
  const here = A.x[i] | 0;
  let best = colony.nest.entrances[0];
  for (const e of colony.nest.entrances) {
    if (
      e.open &&
      Math.abs((e.nx % colony.nest.w) - here) <= Math.abs((best.nx % colony.nest.w) - here)
    )
      best = e;
  }
  A.layer[i] = LAYER_SURFACE;
  A.x[i] = best.sx + (rand(world.rng) - 0.5);
  A.y[i] = best.sy + (rand(world.rng) - 0.5);
  A.homeX[i] = best.sx;
  A.homeY[i] = best.sy;
  A.steps[i] = 0;
  A.tripLen[i] = 0;
  A.wall[i] = 0;
  A.state[i] = state;
  A.timer[i] = 0;
  logHistory(world, i, 32 + state);
  if (state === S_SEARCH && A.task[i] !== T_SCOUT) chooseDeparture(world, i, colony);
  else A.h[i] = rand(world.rng) * 2 * Math.PI;
}
