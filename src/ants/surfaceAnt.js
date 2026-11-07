// Surface behaviours other than plain foraging: guarding, fighting, hauling, bridging, rafting.
import {
  BLOCK_SOLID,
  BLOCK_WATER,
  D_COMBAT,
  D_DROWN,
  D_FLIGHT,
  GYNE,
  L_CORPSE,
  L_NONE,
  L_SOIL,
  L_WASTE,
  LAYER_SURFACE,
  S_BRIDGE,
  S_DUMP_SOIL,
  S_FIGHT,
  S_FLEE,
  S_GROUP_CARRY,
  S_GUARD,
  S_RAFT,
  S_RAID,
  S_RETURN,
  S_SEARCH,
  S_TANDEM_FOLLOW,
  S_TANDEM_LEAD,
  SOLDIER,
  T_GUARD,
} from '../data/constants.js';
import { killAnt, releaseBridgeCell, releaseCarrier } from './death.js';
import { harvest } from './forager.js';
import { angleDiff, cosOf, isBlocked, placeAnt, sinOf, steerByField, stepForward } from './move.js';
import { logHistory } from './pool.js';
import { anyNeighbour } from './spatial.js';
import { deposit } from '../pheromone/field.js';
import { rand } from '../sim/rng.js';
import { areKin } from '../colony/colony.js';
import { foundDaughterColony } from '../rivals/rivals.js';
import { doorsShut } from '../nest/climate.js';

const SCENT_OF_DEATH_MIN = 0.1;
const CORPSE_SEARCH_NOISE = 0.8;
const CORPSE_CHECK_PERIOD = 4;
const CORPSE_REACH = 2.5;
const CORPSE_SEARCH_TICKS = 400;
const GUARD_SHIFT = 420;
const GUARD_RADIUS = 11;
const IDENTITY_DEPOSIT = 0.8;
const ALARM_FOLLOW_MIN = 0.3;
const ALARM_DEPOSIT = 3;
const DANGER_DEPOSIT = 1;
const FLEE_TICKS = 50;
const SOLDIER_ATTACK = 2.6;
const FIGHT_RANGE = 2.6;
const DUMP_MIN_TICKS = 8;
const DUMP_EXTRA_TICKS = 16;
const RECRUIT_DEPOSIT = 5;
const CARRY_PATIENCE = 500;
const TANDEM_TIMEOUT = 700;
const TANDEM_LAG = 3.2;
const TANDEM_SPEED = 0.7;
const TANDEM_ARRIVE = 5;
const BRIDGE_TIMEOUT = 260;
const BRIDGE_PASS_RADIUS = 1.6;
const RAFT_SPEED = 0.2;
const RAFT_HEALTH_LOSS = 0.0012;
const RAFT_ALONE_FACTOR = 3;
const RAFT_SCAN = 8;
const NUPTIAL_TICKS = 260;
const NUPTIAL_MIN_TICKS = 30;
const NUPTIAL_LAND_CHANCE = 0.025;
const NUPTIAL_MARGIN = 4;
const NUPTIAL_SPEED = 1.6;
const GYNE_SURVIVAL = 0.2;
const ISOLATE_RECOVERED = 0.12;
const ISOLATE_DRIFT_TICKS = 90;
const RAID_REACH = 4;
const RAID_DAMAGE_HOME = 0.0012;
const RAID_STEAL_FOOD = 0.04;
const RAID_BROOD_CHANCE = 0.01;

function colonyOf(world, i) {
  return world.colonies[world.ants.colony[i]];
}

function homeDistance2(A, i) {
  const dx = A.x[i] - A.homeX[i];
  const dy = A.y[i] - A.homeY[i];
  return dx * dx + dy * dy;
}

/** Guards patrol near the entrance, mark territory, and run towards alarm. */
export function stepGuard(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const colony = colonyOf(world, i);
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if ((world.tick + i) % 6 === 0) deposit(colony.fields.identity, A.x[i], A.y[i], IDENTITY_DEPOSIT);
  const alarm = steerByField(world, i, world.fields.alarm.a, s.w, s.h);
  if (alarm < ALARM_FOLLOW_MIN) {
    const patrol = GUARD_RADIUS * colony.species.patrol;
    if (homeDistance2(A, i) > patrol * patrol) {
      A.h[i] += angleDiff(Math.atan2(A.homeY[i] - A.y[i], A.homeX[i] - A.x[i]), A.h[i]) * 0.3;
    }
    A.h[i] += (rand(world.rng) - 0.5) * 0.7;
  }
  A.timer[i]++;
  if (A.timer[i] > GUARD_SHIFT && alarm < ALARM_FOLLOW_MIN) {
    A.state[i] = S_RETURN;
    return;
  }
  stepForward(
    world,
    i,
    p.antSpeed * colony.species.speed * s.speed[c] * 0.7,
    undefined,
    world.fields.alarm.a,
  );
}

/**
 * Necrophoresis. An undertaker follows the smell of death near the door, picks up a body, and
 * walks it away to the midden. Wilson showed that ants react to oleic acid rather than to death:
 * this is why the scent is what drives them here.
 */
export function stepSeekCorpseOutside(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  A.timer[i]++;
  const scent = steerByField(world, i, world.fields.death.a, s.w, s.h);
  if (scent < SCENT_OF_DEATH_MIN) A.h[i] += (rand(world.rng) - 0.5) * CORPSE_SEARCH_NOISE;
  if (A.timer[i] % CORPSE_CHECK_PERIOD === 0) {
    const list = world.corpses;
    for (let k = 0; k < list.length; k++) {
      const b = list[k];
      if (b.layer !== LAYER_SURFACE) continue;
      const dx = b.x - A.x[i];
      const dy = b.y - A.y[i];
      if (dx * dx + dy * dy < CORPSE_REACH * CORPSE_REACH) {
        list.splice(k, 1);
        A.loadType[i] = L_CORPSE;
        A.load[i] = 1;
        A.state[i] = S_DUMP_SOIL;
        A.timer[i] = 0;
        A.h[i] = Math.atan2(A.y[i] - A.homeY[i], A.x[i] - A.homeX[i]);
        colonyOf(world, i).stats.buried++;
        return;
      }
    }
  }
  if (A.timer[i] > CORPSE_SEARCH_TICKS) {
    A.state[i] = S_RETURN;
    return;
  }
  stepForward(world, i, p.antSpeed * s.speed[c], undefined, world.fields.death.a);
}

/** Taking soil, waste or a corpse out to the midden. */
export function stepDump(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  A.timer[i]++;
  A.h[i] += (rand(world.rng) - 0.5) * 0.4;
  stepForward(world, i, p.antSpeed * 0.6 * s.speed[c]);
  if (A.timer[i] > DUMP_MIN_TICKS + ((i * 7) % DUMP_EXTRA_TICKS)) {
    const type = A.loadType[i];
    const here = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (type === L_SOIL && s.mound[here] < 60000) s.mound[here]++;
    if (type === L_WASTE || type === L_CORPSE) colonyOf(world, i).stats.wasteMoved++;
    A.load[i] = 0;
    A.loadType[i] = L_NONE;
    A.state[i] = S_RETURN;
  }
}

/**
 * Social immunity. Sick ants walk away from the nest and stay out, which real infected workers
 * also do. It costs the colony a worker and spares it an epidemic.
 */
export function stepIsolate(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  A.timer[i]++;
  if (A.timer[i] < ISOLATE_DRIFT_TICKS) A.h[i] += (rand(world.rng) - 0.5) * 0.3;
  else if (A.timer[i] % 40 !== 0) return;
  else A.h[i] += (rand(world.rng) - 0.5) * 3;
  stepForward(world, i, p.antSpeed * 0.5 * s.speed[c]);
  if (A.infection[i] < ISOLATE_RECOVERED) A.state[i] = S_RETURN;
}

function attackPower(world, i) {
  const A = world.ants;
  const colony = colonyOf(world, i);
  return (
    world.params.antAttack *
    colony.species.attack *
    A.size[i] *
    (A.caste[i] === SOLDIER ? SOLDIER_ATTACK : 1)
  );
}

/** Toe to toe. Damage is simultaneous in effect because both ants take a turn each tick. */
export function stepFight(world, i) {
  const A = world.ants;
  const j = A.target[i];
  if (j < 0 || !A.alive[j] || A.gen[j] !== A.targetGen[i] || A.layer[j] !== A.layer[i]) {
    A.state[i] = S_RETURN;
    return;
  }
  const dx = A.x[j] - A.x[i];
  const dy = A.y[j] - A.y[i];
  const d2 = dx * dx + dy * dy;
  if (d2 > FIGHT_RANGE * FIGHT_RANGE) {
    A.state[i] = S_RETURN;
    return;
  }
  A.h[i] = Math.atan2(dy, dx);
  if ((world.tick + i) % 7 === 0) deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
  A.health[j] -= attackPower(world, i);
  const colony = colonyOf(world, i);
  colony.alarm = Math.min(1, colony.alarm + 0.002);
  colony.alarmEver = true;
  if (A.health[j] <= 0) {
    const enemy = world.colonies[A.colony[j]];
    world.chronicleEvents.push({
      type: 'combatKill',
      killer: colony.id,
      victim: enemy.id,
      x: A.x[j],
      y: A.y[j],
      tick: world.tick,
    });
    killAnt(world, j, D_COMBAT);
    A.state[i] = A.caste[i] === SOLDIER ? S_GUARD : S_RETURN;
  }
}

export function stepFlee(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (--A.timer[i] <= 0) {
    A.state[i] = S_RETURN;
    return;
  }
  A.h[i] += (rand(world.rng) - 0.5) * 0.3;
  stepForward(world, i, p.antSpeed * colonyOf(world, i).species.speed * s.speed[c] * 1.2);
}

export function startFlee(world, i, fromX, fromY) {
  const A = world.ants;
  deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
  deposit(world.fields.danger, A.x[i], A.y[i], DANGER_DEPOSIT);
  releaseSpecial(world, i);
  A.h[i] = Math.atan2(A.y[i] - fromY, A.x[i] - fromX);
  A.state[i] = S_FLEE;
  A.timer[i] = FLEE_TICKS;
  A.wall[i] = 0;
}

/** Leaving a state that holds a resource or a bridge cell. */
function releaseSpecial(world, i) {
  const A = world.ants;
  if (A.state[i] === S_BRIDGE) releaseBridgeCell(world, i);
  if (A.state[i] === S_GROUP_CARRY) releaseCarrier(world, i);
}

/**
 * Touch and smell, every few ticks. Strange colony scent means trouble. Whether to stand or run
 * depends on the ant's caste, its job and its species' temperament.
 */
export function contactCheck(world, i) {
  const A = world.ants;
  const colonyId = A.colony[i];
  const state = A.state[i];
  if (state === S_FIGHT || state === S_FLEE) return;
  const species = world.colonies[colonyId].species;
  const fights = A.caste[i] === SOLDIER || A.task[i] === T_GUARD || state === S_RAID;
  const prob = fights ? 1 : species.aggression;
  anyNeighbour(world, i, FIGHT_RANGE, (j) => {
    if (A.colony[j] === colonyId) return false;
    if (world.hasKin && areKin(world, world.colonies[colonyId], world.colonies[A.colony[j]]))
      return false;
    if (A.caste[j] !== SOLDIER && A.state[j] === S_FLEE && !fights) return false;
    if (rand(world.rng) < prob) {
      releaseSpecial(world, i);
      A.target[i] = j;
      A.targetGen[i] = A.gen[j];
      A.state[i] = S_FIGHT;
      logHistory(world, i, 32 + S_FIGHT);
    } else {
      startFlee(world, i, A.x[j], A.y[j]);
    }
    return true;
  });
}

/** Grooming: an ant cleans a nestmate carrying an infection, and may catch it in doing so. */
export function groomCheck(world, i) {
  const A = world.ants;
  const colony = A.colony[i];
  const p = world.params;
  anyNeighbour(world, i, 1.6, (j) => {
    if (A.colony[j] !== colony) return false;
    if (A.infection[j] > 0.01) {
      A.contactTick[i] = world.tick;
      A.contactTick[j] = world.tick;
      A.infection[j] = Math.max(0, A.infection[j] - p.groomEffect);
      if (rand(world.rng) < p.diseaseTransmission * 4) {
        A.infection[i] = Math.min(1, A.infection[i] + 0.02);
      }
      if (world.stats) world.stats.groomingsToday++;
      return true;
    }
    return false;
  });
}

/** Hauling a big item with others. See `stepCarriedResources` for how the item moves. */
export function joinGroupCarry(world, i, r) {
  const A = world.ants;
  A.state[i] = S_GROUP_CARRY;
  A.target[i] = r.id;
  A.timer[i] = CARRY_PATIENCE;
  A.wall[i] = 0;
  r.carriers++;
  deposit(colonyOf(world, i).fields.recruit, r.x, r.y, RECRUIT_DEPOSIT);
}

export function stepGroupCarry(world, i) {
  const A = world.ants;
  const r = world.resources.find((x) => x.id === A.target[i]);
  if (!r || r.amount <= 0) {
    A.state[i] = S_SEARCH;
    return;
  }
  if ((world.tick + i) % 13 === 0)
    deposit(colonyOf(world, i).fields.recruit, r.x, r.y, RECRUIT_DEPOSIT);
  const a = (i * 2.399963) % (2 * Math.PI);
  const nx = r.x + cosOf(a) * (r.radius + 0.3);
  const ny = r.y + sinOf(a) * (r.radius + 0.3);
  if (!isBlocked(world.surface, nx, ny, BLOCK_SOLID | BLOCK_WATER)) {
    placeAnt(A, i, nx, ny);
    A.h[i] = a + Math.PI;
  }
  if (--A.timer[i] <= 0) {
    // Nobody came. Bite off what one ant can carry and go.
    r.carriers--;
    harvest(world, i, r);
    if (A.state[i] === S_GROUP_CARRY) A.state[i] = S_SEARCH;
  }
}

/**
 * Moves big items with enough ants on them towards the carriers' entrance. Once there it can be
 * cut up at the door. Slow, but it brings a whole carcass home in one piece.
 */
export function stepCarriedResources(world) {
  const s = world.surface;
  for (const r of world.resources) {
    if (r.carry !== 'group' || r.carriers < r.minCarriers) continue;
    const colony = world.colonies[r.discoveredBy - 1] ?? world.colonies[0];
    const home = colony.entrances[0];
    const dx = home.x - r.x;
    const dy = home.y - r.y;
    const d = Math.hypot(dx, dy);
    if (d < 4) {
      r.carry = 'cut';
      colony.stats.groupCarries = (colony.stats.groupCarries ?? 0) + 1;
      world.chronicleEvents.push({
        type: 'groupCarry',
        kind: r.kind,
        carriers: r.carriers,
        colony: colony.id,
        tick: world.tick,
      });
      continue;
    }
    const v = (0.25 * Math.min(2, r.carriers / r.minCarriers)) / 2;
    const nx = r.x + (dx / d) * v;
    const ny = r.y + (dy / d) * v;
    if (!isBlocked(s, nx, ny, BLOCK_SOLID | BLOCK_WATER)) {
      r.x = nx;
      r.y = ny;
    } else {
      // The way home is blocked. Slide along the obstacle, or failing that cut it up here.
      const sx = r.x + (-dy / d) * v * (r.id % 2 ? 1 : -1);
      const sy = r.y + (dx / d) * v * (r.id % 2 ? 1 : -1);
      if (!isBlocked(s, sx, sy, BLOCK_SOLID | BLOCK_WATER)) {
        r.x = sx;
        r.y = sy;
      } else {
        r.carry = 'cut';
      }
    }
    r.moved += v;
    if (world.tick % 8 === 0) world.cache.resDirty = true;
  }
}

/** A forager who knows a source may lead a nestmate there by touch. See Franks and Richardson 2006. */
export function tryStartTandem(world, i) {
  const A = world.ants;
  const colony = A.colony[i];
  return anyNeighbour(world, i, 5, (j) => {
    if (A.colony[j] !== colony || A.state[j] !== S_SEARCH || A.memQ[j] > 0) return false;
    A.state[i] = S_TANDEM_LEAD;
    A.target[i] = j;
    A.targetGen[i] = A.gen[j];
    A.timer[i] = TANDEM_TIMEOUT;
    A.state[j] = S_TANDEM_FOLLOW;
    A.target[j] = i;
    A.targetGen[j] = A.gen[i];
    A.timer[j] = TANDEM_TIMEOUT;
    const stats = world.colonies[colony].stats;
    stats.tandemRuns = (stats.tandemRuns ?? 0) + 1;
    if (stats.tandemRuns === 1)
      world.chronicleEvents.push({ type: 'firstTandem', colony, tick: world.tick });
    return true;
  });
}

export function stepTandemLead(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const j = A.target[i];
  const followerOk =
    j >= 0 && A.alive[j] && A.gen[j] === A.targetGen[i] && A.state[j] === S_TANDEM_FOLLOW;
  if (!followerOk || --A.timer[i] <= 0) {
    A.state[i] = S_SEARCH;
    return;
  }
  const dx = A.memX[i] - A.x[i];
  const dy = A.memY[i] - A.y[i];
  if (dx * dx + dy * dy < TANDEM_ARRIVE * TANDEM_ARRIVE) {
    A.memX[j] = A.memX[i];
    A.memY[j] = A.memY[i];
    A.memQ[j] = A.memQ[i];
    A.state[j] = S_SEARCH;
    A.state[i] = S_SEARCH;
    return;
  }
  const fx = A.x[j] - A.x[i];
  const fy = A.y[j] - A.y[i];
  if (fx * fx + fy * fy > TANDEM_LAG * TANDEM_LAG) return;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (A.wall[i] === 0) A.h[i] = Math.atan2(dy, dx);
  stepForward(world, i, p.antSpeed * TANDEM_SPEED * s.speed[c]);
}

export function stepTandemFollow(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const j = A.target[i];
  const leaderOk =
    j >= 0 && A.alive[j] && A.gen[j] === A.targetGen[i] && A.state[j] === S_TANDEM_LEAD;
  if (!leaderOk || --A.timer[i] <= 0) {
    A.state[i] = S_SEARCH;
    return;
  }
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (A.wall[i] === 0) A.h[i] = Math.atan2(A.y[j] - A.y[i], A.x[j] - A.x[i]);
  stepForward(world, i, p.antSpeed * s.speed[c]);
}

/**
 * Bridging, after Reid et al. 2015 on army ants. An ant stopped at the edge of water may step on
 * and hold on, which turns the water cell into ground. It lets go once traffic stops using it.
 */
export function tryBridge(world, i, chance) {
  const { ants: A, surface: s } = world;
  if (rand(world.rng) >= chance) return false;
  const nx = A.x[i] + cosOf(A.h[i]) * 1.2;
  const ny = A.y[i] + sinOf(A.h[i]) * 1.2;
  if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) return false;
  const c = (ny | 0) * s.w + (nx | 0);
  if (s.block[c] & BLOCK_SOLID || !(s.block[c] & BLOCK_WATER) || s.bridge[c] !== -1) return false;
  s.block[c] &= ~BLOCK_WATER;
  s.bridge[c] = i;
  A.x[i] = (nx | 0) + 0.5;
  A.y[i] = (ny | 0) + 0.5;
  A.state[i] = S_BRIDGE;
  A.timer[i] = BRIDGE_TIMEOUT;
  const colony = colonyOf(world, i);
  colony.stats.bridgeLinks = (colony.stats.bridgeLinks ?? 0) + 1;
  if (colony.stats.bridgeLinks === 1)
    world.chronicleEvents.push({
      type: 'firstBridge',
      colony: colony.id,
      x: nx,
      y: ny,
      tick: world.tick,
    });
  logHistory(world, i, 32 + S_BRIDGE);
  return true;
}

export function stepBridge(world, i) {
  const A = world.ants;
  const s = world.surface;
  const colony = A.colony[i];
  const used = anyNeighbour(
    world,
    i,
    BRIDGE_PASS_RADIUS,
    (j) => A.colony[j] === colony && A.state[j] !== S_BRIDGE && A.layer[j] === LAYER_SURFACE,
  );
  if (used) {
    A.timer[i] = BRIDGE_TIMEOUT;
    return;
  }
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (s.water[c] <= 0) {
    releaseBridgeCell(world, i);
    A.state[i] = S_RETURN;
    return;
  }
  if (--A.timer[i] <= 0) {
    releaseBridgeCell(world, i);
    A.state[i] = S_RAFT;
  }
}

/** Afloat. Ants paddle for the nearest dry ground and hold on to each other in floods. */
export function stepRaft(world, i) {
  const { ants: A, surface: s } = world;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  if (s.water[c] <= 0) {
    A.state[i] = S_RETURN;
    A.wall[i] = 0;
    return;
  }
  let best = A.h[i];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * 2 * Math.PI;
    const x = A.x[i] + cosOf(a) * RAFT_SCAN;
    const y = A.y[i] + sinOf(a) * RAFT_SCAN;
    if (
      x >= 0 &&
      y >= 0 &&
      x < s.w &&
      y < s.h &&
      !(s.block[(y | 0) * s.w + (x | 0)] & BLOCK_SOLID) &&
      s.water[(y | 0) * s.w + (x | 0)] <= 0
    ) {
      best = a;
      break;
    }
  }
  A.h[i] += angleDiff(best, A.h[i]) * 0.2;
  const colony = A.colony[i];
  const company = anyNeighbour(world, i, 1.8, (j) => A.colony[j] === colony);
  A.health[i] -= RAFT_HEALTH_LOSS * (company ? 1 : RAFT_ALONE_FACTOR);
  if (A.health[i] <= 0) {
    killAnt(world, i, D_DROWN);
    return;
  }
  const cs = colonyOf(world, i).stats;
  cs.raftTicks = (cs.raftTicks ?? 0) + 1;
  stepForward(world, i, RAFT_SPEED, BLOCK_SOLID);
}

/** Up and away. Most never come back. Those who survive may start a daughter colony. */
export function stepNuptial(world, i) {
  const A = world.ants;
  A.timer[i]++;
  const s = world.surface;
  // A flight would outrun the map, and every queen would end up on its edge. So a flyer that nears
  // the edge turns back, and comes down at some point along the way, as real queens do.
  let nx = A.x[i] + cosOf(A.h[i]) * NUPTIAL_SPEED;
  let ny = A.y[i] + sinOf(A.h[i]) * NUPTIAL_SPEED;
  if (nx < NUPTIAL_MARGIN || nx >= s.w - NUPTIAL_MARGIN) {
    A.h[i] = Math.PI - A.h[i];
    nx = Math.max(NUPTIAL_MARGIN, Math.min(s.w - NUPTIAL_MARGIN - 1, nx));
  }
  if (ny < NUPTIAL_MARGIN || ny >= s.h - NUPTIAL_MARGIN) {
    A.h[i] = -A.h[i];
    ny = Math.max(NUPTIAL_MARGIN, Math.min(s.h - NUPTIAL_MARGIN - 1, ny));
  }
  A.x[i] = nx;
  A.y[i] = ny;
  const landing = A.timer[i] > NUPTIAL_MIN_TICKS && rand(world.rng) < NUPTIAL_LAND_CHANCE;
  if (landing || A.timer[i] > NUPTIAL_TICKS) {
    if (A.caste[i] === GYNE && rand(world.rng) < GYNE_SURVIVAL)
      foundDaughterColony(world, colonyOf(world, i), A.x[i], A.y[i]);
    killAnt(world, i, D_FLIGHT);
  }
}

/** Raiders walk to the target's door. There they fight, and steal if nobody stops them. */
export function stepRaid(world, i) {
  const { ants: A, params: p, surface: s } = world;
  const colony = colonyOf(world, i);
  const target = world.colonies[colony.raid?.target ?? -1];
  if (!target || target.extinct || !colony.raid) {
    A.state[i] = S_RETURN;
    return;
  }
  const home = target.entrances[0];
  const dx = home.x - A.x[i];
  const dy = home.y - A.y[i];
  const d2 = dx * dx + dy * dy;
  if ((world.tick + i) % 5 === 0) deposit(colony.fields.identity, A.x[i], A.y[i], IDENTITY_DEPOSIT);
  if (d2 < RAID_REACH * RAID_REACH) {
    assaultHome(world, i, colony, target);
    A.h[i] += (rand(world.rng) - 0.5) * 2;
    stepForward(world, i, p.antSpeed * 0.2);
    return;
  }
  if (A.wall[i] === 0) A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * 0.3;
  A.h[i] += (rand(world.rng) - 0.5) * 0.2;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  stepForward(world, i, p.antSpeed * colony.species.speed * s.speed[c]);
}

function assaultHome(world, i, colony, target) {
  const A = world.ants;
  target.alarm = Math.min(1, target.alarm + 0.004);
  target.alarmEver = true;
  deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
  // A plugged door gives raiders nothing to take. They mill about, and in time they go home.
  if (target.nest && doorsShut(target.nest)) return;
  const steal = Math.min(RAID_STEAL_FOOD, target.stores.dry + target.stores.wet);
  if (steal > 0) {
    const fromWet = Math.min(steal, target.stores.wet);
    target.stores.wet -= fromWet;
    target.stores.dry -= steal - fromWet;
    target.ledger.lost += steal;
    colony.ledger.foraged += steal;
    colony.stores.dry += steal;
    colony.stats.foodStolen = (colony.stats.foodStolen ?? 0) + steal;
    target.stats.foodLostToRaids = (target.stats.foodLostToRaids ?? 0) + steal;
  }
  if (target.home) {
    target.home.health -= RAID_DAMAGE_HOME * colony.species.attack;
    if (colony.home && rand(world.rng) < RAID_BROOD_CHANCE * (colony.species.broodThief - 1))
      colony.home.stolen++;
  } else if (rand(world.rng) < RAID_BROOD_CHANCE * colony.species.broodThief) {
    if (stealBrood(world, target) && colony.home) colony.home.stolen++;
  }
}

function stealBrood(world, target) {
  const b = world.brood;
  for (let k = 0; k < 4; k++) {
    const j = Math.floor(rand(world.rng) * b.top);
    if (b.alive[j] && !b.carried[j]) {
      b.alive[j] = 0;
      b.count--;
      b.free[b.freeTop++] = j;
      while (b.top > 0 && !b.alive[b.top - 1]) b.top--;
      target.stats.broodLost++;
      return true;
    }
  }
  return false;
}
