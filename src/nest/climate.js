// The nest's physics: temperature, humidity, moisture, flooding and cave-ins.
import {
  CH_ENTRANCE,
  D_CAVE,
  QUEEN,
  D_ENTOMB,
  LAYER_NEST,
  SOIL_AIR,
  SOIL_STRENGTH,
  TICKS_PER_DAY,
} from '../data/constants.js';
import { killAnt } from '../ants/death.js';
import { freeBrood } from '../brood/brood.js';
import { deposit } from '../pheromone/field.js';
import { rand } from '../sim/rng.js';
import { yearFraction } from '../sim/time.js';
import { PEAK_FRACTION, seasonalMean } from '../surface/weather.js';
import { cancelSite } from './digging.js';
import { fillCell } from './nest.js';

const CLIMATE_PERIOD = 60;
const TRAFFIC_FADE = 0.97;
const PLUG_TICKS = 150;
const PLUG_FULL_HANDS = 12;
const CAVE_ALARM = 10;
const QUEEN_ROOF_WOUND = 0.3;
const THERMAL_DEPTH = 28;
/** Decomposition and the sun on the mound keep the ground a little warmer than the air's mean. */
const SOIL_WARMTH = 5;
const ANT_HEAT = 0.4;
const VENT_RADIUS = 10;
const VENT_COOL = 0.15;
const MOIST_DRY_RATE = 0.002;
const WATER_PERIOD = 6;
const WATER_FLOW = 0.5;
const WATER_DRAIN = 0.004;
const WATER_MIN = 0.02;
const ENTRANCE_FLOOD_RADIUS = 2;
const CAVE_SPAN_REFERENCE = 12;
const CAVE_FALL_FRACTION = 0.1;
/** Rooms narrower than this hold themselves up. */
const MIN_CAVE_SPAN = 6;

/** Damped, lagged seasonal wave with depth, the classic soil temperature profile. */
function soilTemperature(world, depth) {
  const frac = yearFraction(world.tick);
  const lag = depth / THERMAL_DEPTH;
  const mean = seasonalMean(world, frac - lag * (1 / (2 * Math.PI)));
  const annual =
    (seasonalMean(world, PEAK_FRACTION + 0.25) + seasonalMean(world, PEAK_FRACTION - 0.25)) * 0.5;
  return annual + SOIL_WARMTH + (mean - annual) * Math.exp(-lag);
}

export function stepClimate(world, colony) {
  const nest = colony.nest;
  if (world.tick % CLIMATE_PERIOD !== 0) return;
  const { w, h, temp, hum, moist, soil, traffic } = nest;
  const rain = world.weather.rain;
  // Traffic is a recent memory, not a lifetime count.
  for (let i = 0; i < traffic.length; i++) traffic[i] *= TRAFFIC_FADE;
  const profile = new Float32Array(h);
  for (let y = 0; y < h; y++) profile[y] = soilTemperature(world, y);
  const rainIn = (rain * world.params.moistureGain * CLIMATE_PERIOD) / TICKS_PER_DAY;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    const soak = rainIn * Math.exp(-y / 18);
    const t = profile[y];
    for (let x = 0; x < w; x++) {
      const i = row + x;
      temp[i] = t;
      const m = moist[i] + soak - MOIST_DRY_RATE * (moist[i] - 0.15 - (y / h) * 0.55);
      moist[i] = m < 0 ? 0 : m > 1 ? 1 : m;
      if (soil[i] === SOIL_AIR) hum[i] = hum[i] + (moist[i] * 0.9 + 0.1 - hum[i]) * 0.2;
    }
  }
  // Ventilation shafts pull air temperature towards the outside and dry the air.
  for (const v of nest.vents) {
    const surfaceTemp = world.weather.temp;
    for (let y = 0; y < Math.min(h, VENT_RADIUS * 3); y++) {
      for (let x = Math.max(0, v.x - VENT_RADIUS); x < Math.min(w, v.x + VENT_RADIUS); x++) {
        const i = y * w + x;
        temp[i] += (surfaceTemp - temp[i]) * VENT_COOL;
        hum[i] *= 0.92;
      }
    }
  }
  // Ants warm rooms. A crowded chamber runs a few degrees above the soil around it.
  let sum = 0;
  let cells = 0;
  const adults = colony.counts.workers + colony.counts.soldiers;
  for (const c of nest.chambers) {
    if (c.state !== 'ready' || !c.dug) continue;
    const occupancy = Math.min(1, adults / (nest.chambers.length * 40 + 1));
    const warmth = ANT_HEAT * occupancy * 8;
    for (const cell of c.cells) {
      if (soil[cell] === SOIL_AIR) {
        temp[cell] += warmth;
        sum += temp[cell];
        cells++;
      }
    }
    c.temp = temp[c.cells[0]];
    c.hum = hum[c.cells[0]];
  }
  colony.nestTemp = cells ? sum / cells : profile[Math.min(h - 1, 20)];
}

/** A door counts as shut only when the plug is finished. Until then, ants and water still get by. */
export const doorsShut = (nest) => nest.doorPlug >= 1;

/**
 * Plugging the doors, or digging them out again. Many ants block their nest entrances when army ants
 * raid (LaMon and Topoff, 1981). It takes workers and it takes time, so it has to be done ahead of
 * trouble, and a founding queen with no workers cannot do it at all.
 */
export function stepDoors(world, colony) {
  const nest = colony.nest;
  const target = nest.sealOrder ? 1 : 0;
  if (nest.doorPlug === target) return;
  const hands = Math.min(1, colony.counts.workers / PLUG_FULL_HANDS);
  const step = hands / PLUG_TICKS;
  nest.doorPlug =
    nest.doorPlug < target
      ? Math.min(target, nest.doorPlug + step)
      : Math.max(target, nest.doorPlug - step);
  if (nest.doorPlug === target) {
    world.chronicleEvents.push({
      type: target ? 'doorsSealed' : 'doorsOpened',
      colony: colony.id,
      tick: world.tick,
    });
  }
}

/** Water runs down through air, spreads sideways where it cannot, and seeps away. */
export function stepFlood(world, colony) {
  const nest = colony.nest;
  const s = world.surface;
  const { w, h, soil, water } = nest;
  const rate = world.params.floodRate;
  let inflow = false;
  // A founding queen is sealed in. Her door is not open until her first workers dig it out.
  const sealed = colony.stats.emerged === 0 && colony.counts.workers === 0;
  for (const e of nest.entrances) {
    if (!e.open || sealed || doorsShut(nest)) continue;
    const cx = Math.round(e.sx);
    const cy = Math.round(e.sy);
    let wet = 0;
    for (let y = cy - ENTRANCE_FLOOD_RADIUS; y <= cy + ENTRANCE_FLOOD_RADIUS; y++) {
      for (let x = cx - ENTRANCE_FLOOD_RADIUS; x <= cx + ENTRANCE_FLOOD_RADIUS; x++) {
        if (x >= 0 && y >= 0 && x < s.w && y < s.h && s.water[y * s.w + x] > 0) wet = 1;
      }
    }
    if (wet) {
      water[e.nx] = Math.min(1, water[e.nx] + rate);
      inflow = true;
    }
  }
  const active = inflow || nest.waterTotal > WATER_MIN;
  if (!active || world.tick % WATER_PERIOD !== 0) {
    return;
  }
  if (inflow && !nest.floodActive) {
    nest.floodActive = true;
    world.chronicleEvents.push({ type: 'floodStart', colony: colony.id, tick: world.tick });
    colony.alarm = 1;
    deposit(nest.fields.alarm, nest.entrances[0].nx % w, 1, CAVE_ALARM);
  }
  let total = 0;
  for (let y = h - 2; y >= 0; y--) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      const i = row + x;
      let v = water[i];
      if (v <= 0) continue;
      if (soil[i] !== SOIL_AIR) {
        water[i] = 0;
        continue;
      }
      const below = i + w;
      if (soil[below] === SOIL_AIR && water[below] < 1) {
        const move = Math.min(v, 1 - water[below]) * WATER_FLOW;
        water[below] += move;
        v -= move;
      }
      const spread = v * 0.12;
      if (x > 0 && soil[i - 1] === SOIL_AIR && water[i - 1] < v) {
        water[i - 1] += spread;
        v -= spread;
      }
      if (x < w - 1 && soil[i + 1] === SOIL_AIR && water[i + 1] < v) {
        water[i + 1] += spread;
        v -= spread;
      }
      v -= WATER_DRAIN;
      water[i] = v < WATER_MIN ? 0 : v;
      total += water[i];
    }
  }
  nest.waterTotal = total;
  if (total <= WATER_MIN && nest.floodActive) {
    nest.floodActive = false;
    world.chronicleEvents.push({ type: 'floodEnd', colony: colony.id, tick: world.tick });
  }
}

/**
 * A partial roof fall leaves most of the room standing. A queen is large, armoured and rarely under
 * the roof, and losing her to one unlucky fall would end a colony with nothing a player could have
 * done about it. So she is bruised and scrambles clear, if there is anywhere left to go.
 */
function queenScramblesClear(world, nest, i, chamber, filled) {
  const A = world.ants;
  const cx = A.x[i];
  const cy = A.y[i];
  let best = -1;
  let bestD = Infinity;
  for (const cell of chamber.cells) {
    if (nest.soil[cell] !== SOIL_AIR || filled.has(cell)) continue;
    const d = Math.hypot((cell % nest.w) + 0.5 - cx, Math.floor(cell / nest.w) + 0.5 - cy);
    if (d < bestD) {
      bestD = d;
      best = cell;
    }
  }
  if (best < 0) return false;
  A.x[i] = (best % nest.w) + 0.5;
  A.y[i] = Math.floor(best / nest.w) + 0.5;
  A.health[i] -= A.maxHealth[i] * QUEEN_ROOF_WOUND;
  return A.health[i] > 0;
}

/** Kills ants in a list of just-filled cells, and brood too. */
function crushContents(world, colony, filled, roofOf = null) {
  const nest = colony.nest;
  const A = world.ants;
  const set = new Set(filled);
  let deaths = 0;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.layer[i] !== LAYER_NEST || A.colony[i] !== colony.id) continue;
    if (set.has((A.y[i] | 0) * nest.w + (A.x[i] | 0))) {
      if (roofOf && A.caste[i] === QUEEN && queenScramblesClear(world, nest, i, roofOf, set)) {
        continue;
      }
      killAnt(world, i, D_CAVE);
      deaths++;
    }
  }
  const b = world.brood;
  for (let i = 0; i < b.top; i++) {
    if (!b.alive[i]) continue;
    if (set.has((b.y[i] | 0) * nest.w + (b.x[i] | 0))) {
      freeBrood(b, i);
      colony.stats.broodLost++;
      deaths++;
    }
  }
  return deaths;
}

/** The chance a chamber's roof comes down today. */
export function caveInChance(world, nest, chamber) {
  const roofCell = (chamber.cy - chamber.ry - 1) * nest.w + chamber.cx;
  const soilType = nest.soil[roofCell];
  const strength = SOIL_STRENGTH[soilType] || 0.5;
  const moisture = nest.moist[roofCell];
  const span = chamber.rx / CAVE_SPAN_REFERENCE;
  return world.params.caveInRisk * span * span * (1 + moisture * 2) * (1 / strength);
}

/**
 * A roof cell has soil above it, and does not touch a tunnel. Doorways are braced by traffic and
 * are the last thing to fall, which also keeps a roof fall from sealing a room by itself.
 */
function isRoofCell(nest, chamber, cell) {
  const w = nest.w;
  if (cell < w || nest.soil[cell - w] === SOIL_AIR) return false;
  for (const n of [cell - 1, cell + 1, cell + w]) {
    if (nest.soil[n] === SOIL_AIR && nest.chamberId[n] !== chamber.id) return false;
  }
  return true;
}

function checkCaveIns(world, colony) {
  const nest = colony.nest;
  for (const c of nest.chambers) {
    if (c.state !== 'ready' || c.type === CH_ENTRANCE || c.rx < MIN_CAVE_SPAN) continue;
    if (rand(world.rng) >= caveInChance(world, nest, c)) continue;
    // Top rows of the chamber fall in.
    const air = c.cells.filter((cell) => nest.soil[cell] === SOIL_AIR);
    const roof = air.filter((cell) => isRoofCell(nest, c, cell)).sort((a, b) => a - b);
    if (!roof.length) continue;
    const fall = Math.max(1, Math.floor(air.length * CAVE_FALL_FRACTION));
    const filled = roof.slice(0, fall);
    const deaths = crushContents(world, colony, filled, c);
    for (const cell of filled) fillCell(nest, cell);
    deposit(nest.fields.alarm, c.cx, c.cy, CAVE_ALARM);
    c.dug = Math.max(0, c.dug - filled.length);
    world.chronicleEvents.push({
      type: 'caveIn',
      colony: colony.id,
      chamberType: c.type,
      x: c.cx,
      y: c.cy,
      deaths,
      tick: world.tick,
    });
    planRepair(world, nest, c, filled);
    enforceConnectivity(world, colony);
  }
}

/** Fallen soil is loose and easy to shift. Diggers treat rubble as work to do, and rebuild. */
function planRepair(world, nest, c, filled) {
  let site = nest.sites.find((s) => s.chamberId === c.id);
  if (!site) {
    site = { chamberId: c.id, remaining: 0 };
    nest.sites.push(site);
  }
  for (const cell of filled) {
    if (nest.plan[cell] === 0) {
      nest.plan[cell] = c.id;
      site.remaining++;
    }
  }
  nest.dirty = true;
}

/** A chamber is gone: fill it, and kill anything left inside. */
function collapseChamber(world, colony, c) {
  const nest = colony.nest;
  c.state = 'collapsed';
  const air = c.cells.filter((cell) => nest.soil[cell] === SOIL_AIR);
  crushContents(world, colony, air);
  for (const cell of air) fillCell(nest, cell);
  c.dug = 0;
  cancelSite(nest, c.id);
  world.chronicleEvents.push({
    type: 'chamberLost',
    colony: colony.id,
    chamberType: c.type,
    tick: world.tick,
  });
}

/**
 * The invariant: every chamber is reachable from an entrance, or collapsed and empty. A flood fill
 * from the entrances finds what the cave-in cut off. Ants in the unreachable air are entombed.
 */
export function enforceConnectivity(world, colony) {
  const nest = colony.nest;
  const { w, h, soil } = nest;
  const reach = new Uint8Array(w * h);
  const stack = [];
  for (const e of nest.entrances) {
    if (e.open && soil[e.nx] === SOIL_AIR) {
      reach[e.nx] = 1;
      stack.push(e.nx);
    }
  }
  while (stack.length) {
    const c = stack.pop();
    const x = c % w;
    const y = Math.floor(c / w);
    if (x > 0 && soil[c - 1] === SOIL_AIR && !reach[c - 1]) ((reach[c - 1] = 1), stack.push(c - 1));
    if (x < w - 1 && soil[c + 1] === SOIL_AIR && !reach[c + 1])
      ((reach[c + 1] = 1), stack.push(c + 1));
    if (y > 0 && soil[c - w] === SOIL_AIR && !reach[c - w]) ((reach[c - w] = 1), stack.push(c - w));
    if (y < h - 1 && soil[c + w] === SOIL_AIR && !reach[c + w])
      ((reach[c + w] = 1), stack.push(c + w));
  }
  for (const c of nest.chambers) {
    if (c.state !== 'ready') continue;
    const air = c.cells.filter((cell) => soil[cell] === SOIL_AIR);
    if (air.length && !air.some((cell) => reach[cell])) collapseChamber(world, colony, c);
    else if (!air.length && c.type !== 9) c.state = 'collapsed';
  }
  // Any ant still in cut-off air is entombed. So is any brood.
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.layer[i] !== LAYER_NEST || A.colony[i] !== colony.id) continue;
    if (!reach[(A.y[i] | 0) * w + (A.x[i] | 0)]) killAnt(world, i, D_ENTOMB);
  }
  const b = world.brood;
  for (let i = 0; i < b.top; i++) {
    if (b.alive[i] && !reach[(b.y[i] | 0) * w + (b.x[i] | 0)]) {
      freeBrood(b, i);
      colony.stats.broodLost++;
    }
  }
  nest.dirty = true;
}

export function dailyNest(world, colony) {
  if (world.tick % TICKS_PER_DAY !== 7 || colony.ended) return;
  checkCaveIns(world, colony);
}
