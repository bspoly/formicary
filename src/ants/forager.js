// Foraging: the behaviour from which trails, shortest paths and source switching all emerge.
// No part of this code knows about paths. An ant smells, turns, walks and drops chemical.
import {
  BLOCK_WATER,
  BRUSH_DECLINED,
  BRUSH_FOLLOWING,
  BRUSH_NONE,
  L_DRY,
  L_NONE,
  L_SUBSTRATE,
  L_WET,
  LAYER_HOME,
  S_GUARD,
  S_HOME,
  S_RAID,
  S_RETURN,
  S_SEARCH,
  T_FORAGE,
  T_GUARD,
  T_SCOUT,
} from '../data/constants.js';
import { deposit } from '../pheromone/field.js';
import { rand } from '../sim/rng.js';
import { anyNeighbour } from './spatial.js';
import {
  angleDiff,
  cosOf,
  lineClear,
  sinOf,
  stepForward,
  steerByField,
  WALL_MEMORY,
} from './move.js';
import { takeFromResource } from '../surface/resources.js';
import { enterNest } from './nestAnt.js';
import { chooseDeparture, reportSite } from './recruitment.js';
import { reconsiderTask } from './tasks.js';
import { areKin } from '../colony/colony.js';
import { joinGroupCarry, tryBridge, tryStartTandem } from './surfaceAnt.js';

/** Within this range an ant can see or feel the entrance and walks straight in. */
const HOME_SIGHT = 9;
const ARRIVE_RADIUS = 1.5;
/** Fraction of its heading error an ant corrects per tick when following a memory or a vector. */
const MEMORY_PULL = 0.18;
const VECTOR_NO_TRAIL = 0.45;
const VECTOR_ON_TRAIL = 0.1;
/** Laden ants turn less. This asymmetry is half of the Couzin and Franks lane mechanism. */
const LADEN_TURN = 0.5;
const LADEN_SPEED = 0.88;
const AVOID_RADIUS = 2;
const AVOID_TURN = 0.5;
const AVOID_PERIOD = 3;
const MEMORY_REACHED = 4;
const SEARCH_LIMIT_FACTOR = 3.5;
/** Below this concentration an ant does not consider itself to be on a trail. */
const TRAIL_PRESENT = 0.05;
const POLARISE = 0.05;
/**
 * A trail this strong was laid by many ants and is trusted over wall following. Below it the ant
 * uses Bug2-style commitment: stay on the wall until closer to home than where it hit it, because
 * otherwise the vector drags it back into any obstacle lying across the way home.
 */
const TRAIL_STRONG = 1;
const COLD_RETREAT = 5;
const SCOUT_NOISE = 1.7;
const SCOUT_RANGE = 1.4;
const BRUSH_GAIN = 0.05;
const BRUSH_MAX_TURN = 0.45;
const BRUSH_SENSE_AHEAD = 4;
const DANGER_WEIGHT = 0.6;
const RECRUIT_MIN = 0.2;
const TANDEM_SMALL_COLONY = 120;
const BRIDGE_CHANCE_SMELL = 0.04;
const BRIDGE_CHANCE_TRAIL = 0.02;
const BRIDGE_CHANCE_LOST = 0.002;
const SIP_BELOW = 0.6;
const SIP_AMOUNT = 0.35;
/** How far one paint follower's outcome moves the colony's trust in paint. */
const TRUST_RATE = 0.05;
const TRUST_MIN = 0.25;
const GIVE_WAY_TICKS = 3;
const IDENTITY_PERIOD = 6;
const IDENTITY_MARK = 0.3;
const TERRITORY_PERIOD = 16;
const TERRITORY_NOTICED = 1.2;
const TERRITORY_TURN_CHANCE = 0.6;
const PAINT_FOLLOW_MIN = 0.2;
const FORGET_AT_WALL = 0.25;

const decayed = (world, steps) =>
  world.params.depositBase * Math.exp(-steps / world.params.depositDecay);

/**
 * Unladen ants give way to laden ones. On a busy trail this pushes outbound ants off the centre
 * line, and traffic separates into lanes with no rule that mentions lanes.
 */
function avoidOncoming(world, i) {
  const A = world.ants;
  if ((i + world.tick) % AVOID_PERIOD !== 0) return;
  const hi = A.h[i];
  const cosH = cosOf(hi);
  const sinH = sinOf(hi);
  const xi = A.x[i];
  const yi = A.y[i];
  const colony = A.colony[i];
  anyNeighbour(world, i, AVOID_RADIUS, (j) => {
    if (A.colony[j] !== colony || A.state[j] !== S_RETURN || A.load[j] <= 0) return false;
    const dx = A.x[j] - xi;
    const dy = A.y[j] - yi;
    if (dx * cosH + dy * sinH <= 0) return false;
    // Turn away from the side the other ant is on, and briefly stop following the scent. Otherwise
    // the trail pulls it straight back to the centre, and giving way leaves no lasting mark.
    A.h[i] = hi + (dx * -sinH + dy * cosH > 0 ? -AVOID_TURN : AVOID_TURN);
    A.timer[i] = GIVE_WAY_TICKS;
    return true;
  });
}

/**
 * The colony's trust in paint is a running share of the ants that followed it and came back with
 * food. Ants that never took the paint teach it nothing, so trust holds still while nothing is
 * painted, and a player who starts late is believed as readily as one who started early.
 */
function judgePaint(colony, found) {
  if (colony.brushTrust === undefined) return;
  const t = colony.brushTrust + TRUST_RATE * ((found ? 1 : 0) - colony.brushTrust);
  colony.brushTrust = Math.max(TRUST_MIN, t);
}

/** Picks up as much as the ant can carry and turns for home. */
export function harvest(world, i, r) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const capacity = colony.species.capacity * world.params.loadCapacity * A.size[i];
  const got = takeFromResource(world, r, capacity);
  if (got <= 0) return false;
  colony.ledger.foraged += got;
  colony.dayForaged += got;
  if (r.load === L_DRY || r.load === L_WET || r.load === L_SUBSTRATE) A.loadType[i] = r.load;
  A.load[i] = got;
  A.loadQ[i] = r.quality;
  A.memX[i] = r.x;
  A.memY[i] = r.y;
  A.memQ[i] = r.quality;
  A.target[i] = r.id;
  // Workers drink at the source. Real foragers fill a social stomach and share it at home.
  if (!colony.abstractNest && A.crop[i] < SIP_BELOW && r.load === L_WET) {
    const sip = takeFromResource(world, r, SIP_AMOUNT);
    A.crop[i] += sip;
    colony.ledger.foraged += sip;
    colony.dayForaged += sip;
  }
  if (r.discoveredBy === 0) {
    r.discoveredBy = colony.id + 1;
    world.chronicleEvents.push({
      type: 'sourceFound',
      kind: r.kind,
      x: r.x,
      y: r.y,
      colony: colony.id,
      id: r.id,
      scout: A.task[i] === T_SCOUT,
      tick: world.tick,
    });
  }
  if (world.tripLog) {
    world.tripLog.push({ tick: world.tick, kind: 'out', len: A.tripLen[i], id: r.id });
  }
  if (A.brush[i] === BRUSH_FOLLOWING) judgePaint(colony, true);
  A.brush[i] = BRUSH_NONE;
  A.steps[i] = 0;
  A.tripLen[i] = 0;
  A.wall[i] = 0;
  A.h[i] += Math.PI;
  A.state[i] = S_RETURN;
  return true;
}

/**
 * A chemical trail has no arrow on it, and its gradient over a few cells is tiny. Real foragers
 * get the direction from path integration: they know which way is away from the nest, and those
 * that remember a food site know which way that is. Without this, ants walk trails both ways.
 */
function polariseOnTrail(world, i) {
  const A = world.ants;
  const x = A.x[i];
  const y = A.y[i];
  const a =
    A.memQ[i] > 0
      ? Math.atan2(A.memY[i] - y, A.memX[i] - x)
      : Math.atan2(y - A.homeY[i], x - A.homeX[i]);
  A.h[i] += angleDiff(a, A.h[i]) * POLARISE;
}

/**
 * The player's brush and the colony's memory of death bend an ant's heading without forcing it.
 * Painted trails carry less weight when they keep leading nowhere (see colony.brushTrust).
 */
function chemicalBias(world, i, paintWeight) {
  const A = world.ants;
  const s = world.surface;
  const w = s.w;
  const h = A.h[i];
  const ang = world.params.senseAngle;
  const lx = (A.x[i] + cosOf(h - ang) * BRUSH_SENSE_AHEAD) | 0;
  const ly = (A.y[i] + sinOf(h - ang) * BRUSH_SENSE_AHEAD) | 0;
  const rx = (A.x[i] + cosOf(h + ang) * BRUSH_SENSE_AHEAD) | 0;
  const ry = (A.y[i] + sinOf(h + ang) * BRUSH_SENSE_AHEAD) | 0;
  if (lx < 0 || ly < 0 || rx < 0 || ry < 0 || lx >= w || rx >= w || ly >= s.h || ry >= s.h) return;
  const li = ly * w + lx;
  const ri = ry * w + rx;
  const f = world.fields;
  const left = f.attract.a[li] * paintWeight - f.repel.a[li] - f.danger.a[li] * DANGER_WEIGHT;
  const right = f.attract.a[ri] * paintWeight - f.repel.a[ri] - f.danger.a[ri] * DANGER_WEIGHT;
  let turn = (right - left) * BRUSH_GAIN;
  if (turn > BRUSH_MAX_TURN) turn = BRUSH_MAX_TURN;
  else if (turn < -BRUSH_MAX_TURN) turn = -BRUSH_MAX_TURN;
  A.h[i] = h + turn;
}

/**
 * How strongly paint bends this ant's heading. Only the player paints, and only for their own
 * colony. A follower feels it fully, and a lost ant as much as the colony trusts the painter, which
 * is how it comes to find the paint at all. An ant on a real trail, or one that has already turned
 * the paint down this trip, is not dragged off its way.
 */
function paintPull(colony, brush, guided) {
  if (colony.id !== 0) return 0;
  if (brush === BRUSH_FOLLOWING) return 1;
  if (brush === BRUSH_DECLINED || guided) return 0;
  return colony.brushTrust ?? 1;
}

/** An ant facing water may decide to link up. It needs a reason to think it worth crossing. */
function waterEdge(world, i, smelled, guided) {
  const { ants: A, surface: s } = world;
  const x = A.x[i] + cosOf(A.h[i]) * 1.2;
  const y = A.y[i] + sinOf(A.h[i]) * 1.2;
  if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
  if (!(s.block[(y | 0) * s.w + (x | 0)] & BLOCK_WATER)) return false;
  const chance = smelled ? BRIDGE_CHANCE_SMELL : guided ? BRIDGE_CHANCE_TRAIL : BRIDGE_CHANCE_LOST;
  return tryBridge(world, i, chance);
}

/**
 * Identity scent: an ant knows ground that smells of strangers. Foragers of timid species, or any
 * who are out of their own marked ground, tend to turn back. This is how territories hold their
 * shape, and why the outcome of a fight over a boundary shifts where everyone feeds.
 */
function respectTerritory(world, i, colony, cell) {
  const own = colony.fields.identity.a[cell];
  let foreign = 0;
  for (const other of world.colonies) {
    if (other === colony || other.extinct) continue;
    if (world.hasKin && areKin(world, colony, other)) continue;
    const v = other.fields.identity.a[cell];
    if (v > foreign) foreign = v;
  }
  if (foreign < TERRITORY_NOTICED || foreign < own) return;
  if (rand(world.rng) < TERRITORY_TURN_CHANCE * (1 - colony.species.aggression)) {
    world.ants.h[i] += Math.PI;
    colony.stats.territoryTurns = (colony.stats.territoryTurns ?? 0) + 1;
  }
}

/** An unladen ant out on the surface: trail, memory or random walk. */
export function stepSearch(world, i) {
  const { ants: A, params: p, surface: s, cache } = world;
  const colony = world.colonies[A.colony[i]];
  const x = A.x[i];
  const y = A.y[i];
  const cell = (y | 0) * s.w + (x | 0);
  const scout = A.task[i] === T_SCOUT;
  A.steps[i] += 1;

  if (world.flags.weather && world.weather.temp < COLD_RETREAT) {
    A.state[i] = S_RETURN;
    return;
  }

  // Home trail, weaker the further from the nest. Laid on alternate ticks to save work.
  if ((world.tick + i) & 1) deposit(colony.fields.home, x, y, decayed(world, A.steps[i]));

  const at = cache.resAt[cell];
  if (at) {
    const r = world.resources[at - 1];
    if (r.amount > 0 && colony.species.foodPref[r.kind] > 0) {
      if (r.carry === 'group' && r.amount > colony.species.capacity) joinGroupCarry(world, i, r);
      else if (harvest(world, i, r)) return;
      if (A.state[i] !== S_SEARCH) return;
    }
  }

  const speed = p.antSpeed * colony.species.speed * s.speed[cell] * world.activity;
  const halo = cache.resHalo[cell];
  const smelled = halo ? world.resources[halo - 1] : null;
  const canEat = smelled && smelled.amount > 0 && colony.species.foodPref[smelled.kind] > 0;
  let guided = false;
  if (canEat) {
    // Close enough to smell the food itself, so no trail is needed.
    if (A.wall[i] === 0) A.h[i] = Math.atan2(smelled.y - y, smelled.x - x);
    guided = true;
  } else if (scout) {
    // Scouts ignore trails on purpose. They are why the colony ever finds anything new.
    A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * SCOUT_NOISE;
  } else if (A.timer[i] > 0) {
    A.timer[i]--;
    guided = true;
  } else {
    const paint = world.fields.attract.a;
    // An ant that took the paint keeps to it while it lasts. Otherwise the first whiff of an older
    // trail carries it off to a site the colony already knows, and paint near a busy nest is wasted.
    if (A.brush[i] === BRUSH_FOLLOWING) {
      guided = steerByField(world, i, paint, s.w, s.h) >= PAINT_FOLLOW_MIN;
      if (guided && A.wall[i] === 0) polariseOnTrail(world, i);
    }
    if (!guided) {
      const trail = steerByField(world, i, colony.fields.food.a, s.w, s.h);
      guided = trail >= TRAIL_PRESENT;
      if (guided && A.wall[i] === 0) polariseOnTrail(world, i);
    }
    if (!guided) {
      const rec = steerByField(world, i, colony.fields.recruit.a, s.w, s.h);
      guided = rec >= RECRUIT_MIN;
    }
    // A lost ant that comes upon paint decides once whether to take it, as often as the colony
    // trusts the painter. Deciding every tick would make nearly every ant take it in the end. An ant
    // with a site in mind keeps to it: paint only sways those at the door, deciding where to go.
    if (
      !guided &&
      colony.id === 0 &&
      A.brush[i] === BRUSH_NONE &&
      A.memQ[i] === 0 &&
      paint[cell] >= PAINT_FOLLOW_MIN &&
      steerByField(world, i, paint, s.w, s.h) >= PAINT_FOLLOW_MIN
    ) {
      guided = rand(world.rng) < (colony.brushTrust ?? 1);
      A.brush[i] = guided ? BRUSH_FOLLOWING : BRUSH_DECLINED;
    }
    if (!guided && A.memQ[i] > 0 && A.wall[i] === 0) {
      const dx = A.memX[i] - x;
      const dy = A.memY[i] - y;
      if (dx * dx + dy * dy < MEMORY_REACHED * MEMORY_REACHED) A.memQ[i] = 0;
      else A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * MEMORY_PULL;
    }
  }
  if (!canEat) chemicalBias(world, i, paintPull(colony, A.brush[i], guided));
  A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * A.noise[i];
  avoidOncoming(world, i);

  if (
    !colony.immortal &&
    colony.counts.workers < TANDEM_SMALL_COLONY &&
    A.memQ[i] > 0 &&
    A.steps[i] < 4
  ) {
    if (rand(world.rng) < p.tandemRate && tryStartTandem(world, i)) return;
  }

  if ((world.tick + i) % TERRITORY_PERIOD === 0) respectTerritory(world, i, colony, cell);

  const hx = A.homeX[i] - x;
  const hy = A.homeY[i] - y;
  const reach = p.searchRadius * (scout ? SCOUT_RANGE : 1) * (colony.rangeScale ?? 1);
  // Only a lost ant gives up. An ant with a trail under its feet walks as far as the trail goes.
  if (!guided && (A.steps[i] > reach * SEARCH_LIMIT_FACTOR || hx * hx + hy * hy > reach * reach)) {
    A.state[i] = S_RETURN;
    return;
  }
  if (waterEdge(world, i, canEat, guided)) return;
  stepForward(world, i, speed, undefined, colony.fields.food.a);
  // A remembered straight line that runs into a wall is no use. Time to look around instead.
  if (!guided && A.wall[i] === WALL_MEMORY && A.memQ[i] > 0 && rand(world.rng) < FORGET_AT_WALL) {
    A.memQ[i] = 0;
  }
}

/** Going home, with or without food. Laden ants lay the food trail on the way. */
export function stepReturn(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const colony = world.colonies[A.colony[i]];
  const x = A.x[i];
  const y = A.y[i];
  const cell = (y | 0) * s.w + (x | 0);
  const laden = A.load[i] > 0;
  A.steps[i] += 1;

  if ((world.tick + i) % IDENTITY_PERIOD === 0)
    deposit(colony.fields.identity, x, y, IDENTITY_MARK);
  if (laden) {
    const q = Math.pow(A.loadQ[i], p.qualityWeight);
    deposit(colony.fields.food, x, y, decayed(world, A.steps[i]) * q * colony.species.deposit);
  }

  const hx = A.homeX[i];
  const hy = A.homeY[i];
  const dx = hx - x;
  const dy = hy - y;
  const d2 = dx * dx + dy * dy;
  if (d2 < ARRIVE_RADIUS * ARRIVE_RADIUS) {
    arriveHome(world, i);
    return;
  }

  const turn = laden ? LADEN_TURN : 1;
  if (d2 < HOME_SIGHT * HOME_SIGHT && lineClear(s, x, y, hx, hy)) {
    A.h[i] = Math.atan2(dy, dx);
  } else {
    const trail = steerByField(world, i, colony.fields.home.a, s.w, s.h, turn);
    // A strong trail lets the commitment lapse by itself. Dropping it at once would turn the ant
    // straight back into any new obstacle lying across an old trail, again and again.
    if (trail < TRAIL_STRONG && A.wall[i] > 0 && d2 >= (A.wallD[i] - 1) * (A.wallD[i] - 1)) {
      A.wall[i] = WALL_MEMORY;
    }
    if (A.wall[i] === 0) {
      const k = trail > TRAIL_PRESENT ? p.vectorWeight * VECTOR_ON_TRAIL : VECTOR_NO_TRAIL;
      A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * k;
    }
    A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * A.noise[i] * turn;
  }

  const speed = p.antSpeed * colony.species.speed * s.speed[cell] * (laden ? LADEN_SPEED : 1);
  stepForward(world, i, speed, undefined, colony.fields.home.a);
}

/** Reaching the door. Rival colonies and benchmark arenas have an abstract home. */
function arriveHome(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (A.brush[i] === BRUSH_FOLLOWING) judgePaint(colony, false);
  A.brush[i] = BRUSH_NONE;
  if (colony.abstractNest) {
    arriveAbstractHome(world, i);
    return;
  }
  enterNest(world, i, nearestEntrance(colony, A.x[i], A.y[i]));
}

function nearestEntrance(colony, x, y) {
  let best = colony.nest.entrances[0];
  let bestD = Infinity;
  for (const e of colony.nest.entrances) {
    if (!e.open) continue;
    const d = (e.sx - x) * (e.sx - x) + (e.sy - y) * (e.sy - y);
    if (d < bestD) {
      bestD = d;
      best = e;
    }
  }
  return best;
}

function arriveAbstractHome(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (A.load[i] > 0) {
    if (world.tripLog) {
      world.tripLog.push({ tick: world.tick, kind: 'home', len: A.tripLen[i], id: A.target[i] });
    }
    reportSite(world, i, colony);
    if (colony.species.farmer) colony.fungus.substrate += A.load[i];
    else colony.stores.dry += A.load[i];
    A.load[i] = 0;
    A.loadType[i] = L_NONE;
  }
  A.layer[i] = LAYER_HOME;
  A.state[i] = S_HOME;
  A.timer[i] = colony.species.homeRest;
}

/** Back out of an abstract home, if the ant has a reason to go. */
export function leaveAbstractHome(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  if (!colony.immortal) reconsiderTask(world, i);
  const task = A.task[i];
  let next = -1;
  if (colony.raid && colony.raid.slots > 0 && rand(world.rng) < colony.species.aggression) {
    colony.raid.slots--;
    next = S_RAID;
  } else if (task === T_FORAGE || task === T_SCOUT) next = S_SEARCH;
  else if (task === T_GUARD) next = S_GUARD;
  if (next < 0) {
    A.timer[i] = colony.species.homeRest * 2;
    return;
  }
  A.layer[i] = 0;
  A.state[i] = next;
  A.x[i] = A.homeX[i];
  A.y[i] = A.homeY[i];
  A.steps[i] = 0;
  A.tripLen[i] = 0;
  A.wall[i] = 0;
  A.timer[i] = 0;
  if (next === S_SEARCH && task !== T_SCOUT) chooseDeparture(world, i, colony);
  else A.h[i] = rand(world.rng) * 2 * Math.PI;
}
