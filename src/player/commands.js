// Player tools. Each is a command applied at the start of a tick, with every value validated.
// A tool can change the chemical landscape, the population policy, or the nest plan. It can never
// move an ant, assign a job, or create stored food. Bad input is ignored, never fatal.
import {
  BLOCK_WATER,
  CH_NURSERY,
  GYNE,
  LAYER_NEST,
  MALE,
  NUM_CHAMBER_TYPES,
  NUM_TASKS,
  S_NUPTIAL,
  TICKS_PER_DAY,
  TR_BARRIER,
  TR_DIRT,
} from '../data/constants.js';
import { FOOD_TYPES } from '../data/food.js';
import { HAZARD_TYPES } from '../data/hazards.js';
import { exitNest } from '../ants/nestAnt.js';
import { planTunnel } from '../nest/digging.js';
import { deposit } from '../pheromone/field.js';
import { addResource } from '../surface/resources.js';
import { nearestCell, setTerrain } from '../surface/surface.js';
import { rand } from '../sim/rng.js';

export const POLICY_MIN = 0.1;
export const POLICY_MAX = 4;
const MAX_BRUSH_RADIUS = 24;
const MAX_BRUSH_AMOUNT = 12;
const MAX_MARKS = 16;
const MAX_PLACED_FOOD = 200;
const MAX_LINE = 80;
const EXPEDITION_PAINT = 3;
const EXPEDITION_SPACING = 2;
const EXPEDITION_SCOUT_BIAS = 2.5;
const EXPEDITION_DAYS = 3;
const WAR_PARTY_SHARE = 0.25;
const WAR_PARTY_MIN = 10;
const WAR_DAYS = 4;
const EVACUATE_DAYS = 2;
const COUNTER_REACH = 18;
const COUNTER_DAMAGE = 0.5;
const ALATE_BOOST_DAYS = 12;

const num = (v, lo, hi) =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
const inMap = (world, x, y) => {
  const s = world.surface;
  return typeof x === 'number' && typeof y === 'number' && x >= 0 && y >= 0 && x < s.w && y < s.h;
};

function paint(world, c) {
  const field = world.fields[c.field === 'repel' || c.field === 'nogo' ? 'repel' : 'attract'];
  if (!inMap(world, c.x, c.y)) return false;
  const r = num(c.r ?? 3, 0.5, MAX_BRUSH_RADIUS);
  const amount = num(c.amount ?? 3, 0, MAX_BRUSH_AMOUNT) * (c.field === 'nogo' ? 3 : 1);
  if (r === null || !amount) return false;
  const s = world.surface;
  for (let y = Math.floor(c.y - r); y <= Math.ceil(c.y + r); y++) {
    for (let x = Math.floor(c.x - r); x <= Math.ceil(c.x + r); x++) {
      if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
      const d = Math.hypot(x - c.x, y - c.y);
      if (d > r || s.block[y * s.w + x] & 1) continue;
      deposit(field, x, y, amount * (1 - d / (r + 1)));
    }
  }
  world.stats.brushStrokes = (world.stats.brushStrokes ?? 0) + 1;
  return true;
}

function setPolicy(world, c) {
  const policy = world.colonies[0].policy;
  if (Number.isInteger(c.task) && c.task > 0 && c.task < NUM_TASKS) {
    const v = num(c.value, POLICY_MIN, POLICY_MAX);
    if (v === null) return false;
    policy.taskBias[c.task] = v;
    return true;
  }
  if (c.soldierBias !== undefined) {
    const v = num(c.soldierBias, 0, POLICY_MAX);
    if (v === null) return false;
    policy.soldierBias = v;
    return true;
  }
  return false;
}

function mark(world, c) {
  const nest = world.colonies[0].nest;
  if (!nest || nest.marks.length >= MAX_MARKS) return false;
  const x = num(c.x, 4, nest.w - 5);
  const y = num(c.y, 2, nest.h - 5);
  if (x === null || y === null) return false;
  if (c.kind === 'chamber') {
    if (
      !Number.isInteger(c.chamberType) ||
      c.chamberType < 1 ||
      c.chamberType >= NUM_CHAMBER_TYPES - 1
    )
      return false;
    nest.marks.push({ kind: 'chamber', type: c.chamberType, x: Math.round(x), y: Math.round(y) });
    return true;
  }
  if (c.kind === 'tunnel') {
    const x1 = num(c.x1, 2, nest.w - 3);
    const y1 = num(c.y1, 1, nest.h - 3);
    if (x1 === null || y1 === null) return false;
    nest.marks.push({
      kind: 'tunnel',
      x: Math.round(x),
      y: Math.round(y),
      x1: Math.round(x1),
      y1: Math.round(y1),
    });
    return true;
  }
  if (c.kind === 'vent') {
    nest.marks.push({ kind: 'vent', x: Math.round(x), y: Math.round(y) });
    return true;
  }
  return false;
}

function placeFood(world, c) {
  if (world.rules && world.rules.interventions === false) return false;
  if (!FOOD_TYPES[c.kind] || !inMap(world, c.x, c.y)) return false;
  const amount = num(c.amount ?? 30, 1, MAX_PLACED_FOOD);
  if (amount === null) return false;
  const s = world.surface;
  const spot = nearestCell(s, c.x, c.y, (i) => s.block[i] === 0);
  if (!spot) return false;
  addResource(world, c.kind, spot.x + 0.5, spot.y + 0.5, amount, { placed: true });
  world.stats.foodPlaced = (world.stats.foodPlaced ?? 0) + amount;
  return true;
}

function cellsOnLine(x0, y0, x1, y1) {
  const cells = [];
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
  if (n > MAX_LINE) return cells;
  for (let k = 0; k <= n; k++) {
    const t = n ? k / n : 0;
    cells.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t)]);
  }
  return cells;
}

function occupiedCells(world) {
  const s = world.surface;
  const A = world.ants;
  const set = new Set();
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 0) set.add((A.y[i] | 0) * s.w + (A.x[i] | 0));
  }
  return set;
}

/** Barriers refuse to land on an ant or a doorway. A tool can never put an ant in a wall. */
function barrier(world, c) {
  if (world.rules && world.rules.interventions === false) return false;
  if (!inMap(world, c.x0, c.y0) || !inMap(world, c.x1, c.y1)) return false;
  const s = world.surface;
  const occupied = occupiedCells(world);
  const remove = c.remove === true;
  let changed = 0;
  for (const [x, y] of cellsOnLine(c.x0, c.y0, c.x1, c.y1)) {
    const i = y * s.w + x;
    if (remove) {
      if (s.terrain[i] === TR_BARRIER) {
        setTerrain(s, i, TR_DIRT);
        changed++;
      }
      continue;
    }
    if (occupied.has(i) || s.block[i] & 1 || nearDoor(world, x, y)) continue;
    setTerrain(s, i, TR_BARRIER);
    changed++;
  }
  world.cache.barrierChanged = true;
  return changed > 0;
}

function nearDoor(world, x, y) {
  const DOOR_CLEARANCE = 3;
  for (const col of world.colonies) {
    for (const e of col.entrances) {
      if (Math.hypot(e.x - x, e.y - y) < DOOR_CLEARANCE) return true;
    }
  }
  return false;
}

/** A plank across water. It marks the cells so that the water map leaves them passable. */
function plank(world, c) {
  if (world.rules && world.rules.interventions === false) return false;
  if (!inMap(world, c.x0, c.y0) || !inMap(world, c.x1, c.y1)) return false;
  const s = world.surface;
  let changed = 0;
  for (const [x, y] of cellsOnLine(c.x0, c.y0, c.x1, c.y1)) {
    const i = y * s.w + x;
    if (s.block[i] & 1) continue;
    if (s.bridge[i] === -1) {
      s.bridge[i] = -2;
      s.block[i] &= ~BLOCK_WATER;
      changed++;
    }
  }
  if (changed) world.stats.planks = (world.stats.planks ?? 0) + changed;
  return changed > 0;
}

/** Marks a new way out. Diggers must dig it, and only then does the old door close. */
function moveEntrance(world, c) {
  const colony = world.colonies[0];
  const nest = colony.nest;
  const s = world.surface;
  if (!nest || !inMap(world, c.x, c.y)) return false;
  const spot = nearestCell(s, c.x, c.y, (i) => s.block[i] === 0, 12);
  if (!spot) return false;
  const old = nest.entrances[0];
  const nx = Math.round(Math.max(4, Math.min(nest.w - 5, old.nx + (spot.x - old.sx) * 0.5)));
  if (nest.entrances.some((e) => e.nx === nx)) return false;
  const start = nest.chambers.find((ch) => ch.state === 'ready');
  const tunnel = planTunnel(
    world,
    colony,
    start ? start.cx : nx,
    start ? start.cy : 5,
    nx,
    0,
    false,
  );
  if (!tunnel) return false;
  tunnel.newEntrance = { sx: spot.x, sy: spot.y, nx, keepOld: c.keepOld === true };
  return true;
}

/** Called when a dug tunnel carrying a new-entrance plan reaches the surface. */
export function openPlannedEntrance(world, colony, chamber) {
  const plan = chamber.newEntrance;
  const nest = colony.nest;
  if (!plan || chamber.opened) return;
  chamber.opened = true;
  const entrance = { nx: plan.nx, sx: plan.sx, sy: plan.sy, open: true, id: nest.entrances.length };
  if (!plan.keepOld) for (const e of nest.entrances) e.open = false;
  nest.entrances.push(entrance);
  colony.entrances.unshift({ x: plan.sx, y: plan.sy, nx: plan.nx, open: true });
  nest.dirty = true;
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === colony.id) {
      A.homeX[i] = plan.sx;
      A.homeY[i] = plan.sy;
    }
  }
  world.chronicleEvents.push({ type: 'entranceMoved', x: plan.sx, y: plan.sy, tick: world.tick });
}

/** Asks nurses to carry brood to another room, by making that room the favoured nursery. */
function relocateBrood(world, c) {
  const nest = world.colonies[0].nest;
  if (!nest || !Number.isInteger(c.chamberId)) return false;
  const room = nest.chambers.find((ch) => ch.id === c.chamberId && ch.state === 'ready');
  if (!room || room.type === 9) return false;
  room.type = CH_NURSERY;
  nest.preferredNursery = room.id;
  nest.dirty = true;
  return true;
}

/**
 * Sends the colony's virgin queens and males out to fly, if any are ready. If none are, it instead
 * encourages the colony to rear some. A flight cannot be ordered into existence.
 */
function triggerNuptial(world) {
  const A = world.ants;
  const colony = world.colonies[0];
  colony.alateBoostUntil = world.tick + ALATE_BOOST_DAYS * TICKS_PER_DAY;
  if (world.weather.temp < 12) return false;
  let flew = 0;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.colony[i] !== colony.id) continue;
    if (A.caste[i] !== GYNE && A.caste[i] !== MALE) continue;
    if (A.layer[i] === LAYER_NEST) exitNest(world, i, S_NUPTIAL);
    else A.state[i] = S_NUPTIAL;
    A.h[i] = rand(world.rng) * 2 * Math.PI;
    A.timer[i] = 0;
    flew++;
  }
  if (flew)
    world.chronicleEvents.push({
      type: 'nuptialFlight',
      colony: colony.id,
      flew,
      tick: world.tick,
    });
  return flew > 0;
}

/** An expedition is a painted road, and a colony encouraged to scout. It is not an order. */
function expedition(world, c) {
  if (!inMap(world, c.x, c.y)) return false;
  const colony = world.colonies[0];
  const e = colony.entrances[0];
  const n = Math.ceil(Math.hypot(c.x - e.x, c.y - e.y) / EXPEDITION_SPACING);
  for (let k = 0; k <= n; k++) {
    const t = n ? k / n : 0;
    const x = e.x + (c.x - e.x) * t;
    const y = e.y + (c.y - e.y) * t;
    if (!(world.surface.block[(y | 0) * world.surface.w + (x | 0)] & 1))
      deposit(world.fields.attract, x, y, EXPEDITION_PAINT);
  }
  colony.scoutBoostUntil = world.tick + EXPEDITION_DAYS * TICKS_PER_DAY;
  colony.scoutBoost = EXPEDITION_SCOUT_BIAS;
  return true;
}

function declareWar(world, c) {
  const colony = world.colonies[0];
  if (c.target === null || c.target === -1) {
    colony.policy.warTarget = -1;
    colony.raid = null;
    return true;
  }
  const target = world.colonies[c.target];
  if (!target || target === colony || target.extinct) return false;
  const adults = colony.counts.workers + colony.counts.soldiers;
  colony.policy.warTarget = target.id;
  colony.raid = {
    target: target.id,
    until: world.tick + WAR_DAYS * TICKS_PER_DAY,
    slots: Math.max(WAR_PARTY_MIN, adults * WAR_PARTY_SHARE),
  };
  colony.policy.taskBias[4] = Math.max(colony.policy.taskBias[4], 1.5);
  world.chronicleEvents.push({ type: 'warDeclared', target: target.id, tick: world.tick });
  return true;
}

function evacuate(world) {
  const colony = world.colonies[0];
  if (!colony.nest) return false;
  colony.nest.evacuateUntil = world.tick + EVACUATE_DAYS * TICKS_PER_DAY;
  colony.alarm = 1;
  world.chronicleEvents.push({ type: 'evacuation', tick: world.tick });
  return true;
}

/** Counter-measures work on small pests outright and only weaken large ones. */
function counterPest(world, c) {
  if (!inMap(world, c.x, c.y)) return false;
  let hit = 0;
  for (const h of world.hazards) {
    if (Math.hypot(h.x - c.x, h.y - c.y) > COUNTER_REACH) continue;
    const b = HAZARD_TYPES[h.key].behaviour;
    if (b === 'infest' || b === 'patch' || b === 'poison') {
      h.until = world.tick;
      hit++;
    } else if (b === 'hunter' || b === 'trap') {
      h.health -= h.maxHealth * COUNTER_DAMAGE;
      hit++;
    }
  }
  return hit > 0;
}

const HANDLERS = {
  paint,
  policy: setPolicy,
  mark,
  clearMarks: (world) => {
    const nest = world.colonies[0].nest;
    if (nest) nest.marks.length = 0;
    return !!nest;
  },
  placeFood,
  barrier,
  plank,
  moveEntrance,
  relocateBrood,
  triggerNuptial,
  expedition,
  declareWar,
  evacuate,
  counterPest,
};

export function applyCommands(world) {
  if (!world.commands.length) return;
  const list = world.commands;
  world.commands = [];
  for (const c of list) {
    const handler = c && Object.hasOwn(HANDLERS, c.type) ? HANDLERS[c.type] : null;
    const ok = handler ? handler(world, c) : false;
    world.commandLog = world.commandLog ?? [];
    world.commandLog.push({ tick: world.tick, type: c?.type, ok });
    if (world.commandLog.length > 200) world.commandLog.shift();
  }
}

/** The public way to issue a command. */
export function issue(world, command) {
  world.commands.push(command);
}
