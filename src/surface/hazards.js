// Hazard agents. A few behaviour rules, parameterised by the table in data/hazards.js.
import {
  BLOCK_SOLID,
  D_HUMAN,
  D_PESTICIDE,
  D_PREDATOR,
  S_FIGHT,
  SOLDIER,
  T_GUARD,
  TICKS_PER_DAY,
} from '../data/constants.js';
import { HAZARD_KEYS, HAZARD_TYPES } from '../data/hazards.js';
import { killAnt } from '../ants/death.js';
import { cosOf, isBlocked, sinOf } from '../ants/move.js';
import { forAntsNear } from '../ants/spatial.js';
import { startFlee } from '../ants/surfaceAnt.js';
import { deposit, washArea } from '../pheromone/field.js';
import { rand, range } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { addResource } from './resources.js';

/** Quiet time at the start of the game, so a foundress has a chance to get going. */
const GRACE_DAYS = 8;
const GARDENER_DAILY_CHANCE = 0.3;
const GARDENER_JOBS = ['pesticide', 'foot', 'hose', 'mower'];
const NEAR_HOME_MAX = 0.7;
const NOTICED_AT = 250;
const ALARM_ON_KILL = 6;
const DANGER_ON_KILL = 8;
const ALARM_FOR_COLONY = 0.08;
const HUNT_RANGE = 22;
const ATTACK_DAMAGE = 0.025;
const SOLDIER_DAMAGE = 3;
const RETREAT_BELOW = 0.3;
const RETREAT_SPEED_BONUS = 1.5;
const POISON_KILL_CHANCE = 0.006;
const MOWER_DAMAGE_RADIUS = 7;
const FOOT_WASH = 0.1;
const CORPSE_FOOD_PER_SIZE = 2;

export function spawnHazard(world, key, x, y, extra = {}) {
  const t = HAZARD_TYPES[key];
  const p = world.params;
  const isCreature = t.behaviour === 'hunter' || t.behaviour === 'trap';
  const h = {
    id: world.nextHazardId++,
    key,
    x,
    y,
    h: rand(world.rng) * 2 * Math.PI,
    health: t.health * (isCreature ? p.predatorStrength : 1),
    maxHealth: t.health * (isCreature ? p.predatorStrength : 1),
    born: world.tick,
    until: world.tick + t.life * TICKS_PER_DAY,
    kills: 0,
    infected: 0,
    fought: 0,
    retreating: false,
    targetX: x,
    targetY: y,
    ...extra,
  };
  if (t.behaviour === 'mower') {
    const horizontal = rand(world.rng) < 0.5;
    const s = world.surface;
    h.h = horizontal ? 0 : Math.PI / 2;
    if (horizontal) {
      h.x = 0;
      h.y = extra.y ?? range(world.rng, 10, s.h - 10);
    } else {
      h.x = extra.x ?? range(world.rng, 10, s.w - 10);
      h.y = 0;
    }
  }
  world.hazards.push(h);
  world.chronicleEvents.push({
    type: 'hazardArrived',
    key,
    x: h.x,
    y: h.y,
    id: h.id,
    tick: world.tick,
  });
  if (t.behaviour === 'stomp') applyStomp(world, h, t);
  if (t.behaviour === 'hose') {
    world.surface.hose.push({ x, y, r: t.reach, until: h.until });
  }
  return h;
}

/** Large colonies attract more attention. A foundress is easy to overlook. */
function attention(world) {
  const c = world.colonies[0]?.counts;
  return c ? Math.min(1, (c.workers + c.soldiers) / NOTICED_AT) : 1;
}

function hazardSpot(world) {
  const s = world.surface;
  // Most hazards find ants, not the other way round, so they turn up near the action.
  const home = world.colonies[0]?.entrances[0];
  for (let k = 0; k < 40; k++) {
    const nearby = home && rand(world.rng) < NEAR_HOME_MAX * attention(world);
    const x = nearby ? home.x + range(world.rng, -55, 55) : range(world.rng, 6, s.w - 6);
    const y = nearby ? home.y + range(world.rng, -55, 55) : range(world.rng, 6, s.h - 6);
    if (x < 4 || y < 4 || x >= s.w - 4 || y >= s.h - 4) continue;
    if (home && Math.hypot(x - home.x, y - home.y) < 14) continue;
    if (!isBlocked(s, x, y, BLOCK_SOLID)) return { x, y };
  }
  return null;
}

/** A gardener with opinions about ants, for scenarios set in a tended garden. */
function gardenerRoutine(world) {
  if (!world.humanGarden || rand(world.rng) >= GARDENER_DAILY_CHANCE) return;
  const spot = hazardSpot(world);
  if (!spot) return;
  const job = GARDENER_JOBS[Math.floor(rand(world.rng) * GARDENER_JOBS.length)];
  spawnHazard(world, job, spot.x, spot.y);
}

function dailySpawn(world) {
  if (world.tick < GRACE_DAYS * TICKS_PER_DAY) return;
  gardenerRoutine(world);
  const season = seasonOf(world.tick);
  const rate = world.params.hazardRate;
  for (const key of HAZARD_KEYS) {
    if (
      rand(world.rng) <
      HAZARD_TYPES[key].chance[season] * rate * (0.3 + 0.7 * attention(world))
    ) {
      const spot = hazardSpot(world);
      if (spot) spawnHazard(world, key, spot.x, spot.y);
    }
  }
}

function applyStomp(world, h, t) {
  forAntsNear(world, h.x, h.y, t.reach, (j) => {
    killAnt(world, j, D_HUMAN);
    h.kills++;
  });
  for (const c of world.colonies) {
    if (!c.fields) continue;
    washArea(c.fields.food, h.x, h.y, t.reach, FOOT_WASH);
    washArea(c.fields.home, h.x, h.y, t.reach, FOOT_WASH);
  }
  deposit(world.fields.alarm, h.x, h.y, ALARM_ON_KILL * 3);
}

function alarmColonyOf(world, ant) {
  const colony = world.colonies[world.ants.colony[ant]];
  colony.alarm = Math.min(1, colony.alarm + ALARM_FOR_COLONY);
  colony.alarmEver = true;
}

/** Biters and fighters. Workers near a predator stand or run, according to their job and nature. */
function resolveContact(world, h, t) {
  const A = world.ants;
  let nearest = -1;
  let nearestD = Infinity;
  let damage = 0;
  forAntsNear(world, h.x, h.y, t.reach, (j) => {
    const dx = A.x[j] - h.x;
    const dy = A.y[j] - h.y;
    const d2 = dx * dx + dy * dy;
    if (d2 < nearestD) {
      nearestD = d2;
      nearest = j;
    }
    const colony = world.colonies[A.colony[j]];
    const brave = A.caste[j] === SOLDIER || A.task[j] === T_GUARD || A.state[j] === S_FIGHT;
    if (brave || rand(world.rng) < colony.species.aggression * 0.5) {
      damage +=
        world.params.antAttack *
          colony.species.attack *
          (A.caste[j] === SOLDIER ? SOLDIER_DAMAGE : 1) +
        ATTACK_DAMAGE;
      h.lastAttacker = A.colony[j];
      A.h[j] = Math.atan2(h.y - A.y[j], h.x - A.x[j]);
    } else if (rand(world.rng) < 0.3) {
      startFlee(world, j, h.x, h.y);
    }
  });
  h.health -= damage;
  if (damage > 0) h.fought += damage;
  return nearest;
}

function stepHunter(world, h, t) {
  const A = world.ants;
  const s = world.surface;
  if (world.tick % 25 === h.id % 25) {
    let bestD = Infinity;
    let found = false;
    forAntsNear(world, h.x, h.y, HUNT_RANGE, (j) => {
      const d = (A.x[j] - h.x) ** 2 + (A.y[j] - h.y) ** 2;
      if (d < bestD) {
        bestD = d;
        h.targetX = A.x[j];
        h.targetY = A.y[j];
        found = true;
      }
    });
    if (!found) {
      h.targetX = h.x + range(world.rng, -30, 30);
      h.targetY = h.y + range(world.rng, -30, 30);
    }
  }
  const speed = t.speed * (h.retreating ? RETREAT_SPEED_BONUS : 1);
  const a = h.retreating ? h.h : Math.atan2(h.targetY - h.y, h.targetX - h.x);
  const nx = h.x + Math.cos(a) * speed;
  const ny = h.y + Math.sin(a) * speed;
  if (!isBlocked(s, nx, ny, BLOCK_SOLID)) {
    h.x = nx;
    h.y = ny;
    h.h = a;
  } else {
    h.h = a + (rand(world.rng) - 0.5) * 3;
    h.targetX = h.x + Math.cos(h.h) * 15;
    h.targetY = h.y + Math.sin(h.h) * 15;
  }
  if (h.retreating) return;
  const nearest = resolveContact(world, h, t);
  if (h.health < h.maxHealth * RETREAT_BELOW) {
    h.retreating = true;
    h.h = rand(world.rng) * 2 * Math.PI;
    h.until = Math.min(h.until, world.tick + 80);
    h.drivenOff = true;
    return;
  }
  if (nearest >= 0 && world.tick % Math.ceil(t.killPeriod / world.params.predatorStrength) === 0) {
    deposit(world.fields.alarm, A.x[nearest], A.y[nearest], ALARM_ON_KILL);
    deposit(world.fields.danger, A.x[nearest], A.y[nearest], DANGER_ON_KILL);
    alarmColonyOf(world, nearest);
    killAnt(world, nearest, D_PREDATOR);
    h.kills++;
  }
}

function stepTrap(world, h, t) {
  const A = world.ants;
  const nearest = resolveContact(world, h, t);
  if (h.health <= 0) return;
  if (nearest >= 0 && world.tick % t.killPeriod === 0) {
    deposit(world.fields.danger, A.x[nearest], A.y[nearest], DANGER_ON_KILL);
    killAnt(world, nearest, D_PREDATOR);
    h.kills++;
  }
}

function stepSwoop(world, h, t) {
  const A = world.ants;
  if (world.tick % t.killPeriod !== 0) return;
  let target = -1;
  forAntsNear(world, h.x, h.y, t.reach, (j) => {
    if (target < 0) target = j;
  });
  if (target >= 0) {
    deposit(world.fields.alarm, A.x[target], A.y[target], ALARM_ON_KILL);
    alarmColonyOf(world, target);
    killAnt(world, target, D_PREDATOR);
    h.kills++;
  }
}

function stepInfest(world, h, t) {
  const A = world.ants;
  if (t.speed) {
    h.h += (rand(world.rng) - 0.5) * 0.8;
    const nx = h.x + cosOf(h.h) * t.speed;
    const ny = h.y + sinOf(h.h) * t.speed;
    if (!isBlocked(world.surface, nx, ny, BLOCK_SOLID)) {
      h.x = nx;
      h.y = ny;
    } else {
      h.h += Math.PI;
    }
  }
  if (world.tick % 10 !== 0) return;
  forAntsNear(world, h.x, h.y, t.reach, (j) => {
    const colony = world.colonies[A.colony[j]];
    const resist = colony.genome ? colony.genome.resistance : 1;
    if (rand(world.rng) < 0.25) {
      A.infection[j] = Math.min(0.98, A.infection[j] + t.infect / resist);
      h.infected++;
      world.diseasePresent = true;
    }
  });
}

function stepPoison(world, h, t) {
  forAntsNear(world, h.x, h.y, t.reach, (j) => {
    if (rand(world.rng) < POISON_KILL_CHANCE) {
      killAnt(world, j, D_PESTICIDE);
      h.kills++;
    }
  });
  if (world.tick % 40 === 0) deposit(world.fields.danger, h.x, h.y, DANGER_ON_KILL);
}

function stepMower(world, h, t) {
  const s = world.surface;
  h.x += Math.cos(h.h) * t.speed;
  h.y += Math.sin(h.h) * t.speed;
  forAntsNear(world, h.x, h.y, MOWER_DAMAGE_RADIUS, (j) => {
    killAnt(world, j, D_HUMAN);
    h.kills++;
  });
  if (world.tick % 4 === 0) {
    for (const c of world.colonies) {
      if (!c.fields) continue;
      washArea(c.fields.food, h.x, h.y, MOWER_DAMAGE_RADIUS, 0.2);
      washArea(c.fields.home, h.x, h.y, MOWER_DAMAGE_RADIUS, 0.2);
    }
  }
  if (h.x < -5 || h.y < -5 || h.x > s.w + 5 || h.y > s.h + 5) h.until = world.tick;
}

function endHazard(world, h, t, k) {
  const killed = h.health <= 0;
  world.chronicleEvents.push({
    type: 'hazardEnded',
    key: h.key,
    x: h.x,
    y: h.y,
    kills: h.kills,
    infected: h.infected,
    killed,
    drivenOff: !!h.drivenOff,
    id: h.id,
    colony: h.lastAttacker,
    tick: world.tick,
  });
  if (killed && (t.behaviour === 'hunter' || t.behaviour === 'trap')) {
    const food = t.size * CORPSE_FOOD_PER_SIZE;
    if (!isBlocked(world.surface, h.x, h.y, BLOCK_SOLID))
      addResource(world, 'insect', h.x, h.y, food);
  }
  world.hazards.splice(k, 1);
}

export function stepHazards(world) {
  if (world.tick % TICKS_PER_DAY === 3) dailySpawn(world);
  for (let k = world.hazards.length - 1; k >= 0; k--) {
    const h = world.hazards[k];
    const t = HAZARD_TYPES[h.key];
    switch (t.behaviour) {
      case 'hunter':
        stepHunter(world, h, t);
        break;
      case 'trap':
        stepTrap(world, h, t);
        break;
      case 'swoop':
        stepSwoop(world, h, t);
        break;
      case 'infest':
      case 'patch':
        stepInfest(world, h, t);
        break;
      case 'poison':
        stepPoison(world, h, t);
        break;
      case 'mower':
        stepMower(world, h, t);
        break;
      default:
        break;
    }
    if (h.health <= 0 || world.tick >= h.until) endHazard(world, h, t, k);
  }
}
