// The nest: a side-on soil grid with chambers, tunnels and navigation maps.
//
// Ants find their way using one distance map per destination type. A chamber's scent spreading
// through tunnels would settle to a field with the same downhill directions, so the map is that
// steady state, computed directly (see DECISIONS.md 8).
import {
  CH_ENTRANCE,
  CH_NURSERY,
  CH_QUEEN,
  CH_STORE,
  CH_TUNNEL,
  DX4,
  DY4,
  NAV_CORPSE,
  NAV_FRONTIER,
  NEST_H,
  NEST_W,
  NUM_CHAMBER_TYPES,
  NUM_NAV,
  SOIL_AIR,
  SOIL_CLAY,
  SOIL_LOAM,
  SOIL_STONE,
  SOIL_TOP,
  SOIL_WET,
} from '../data/constants.js';
import { valueNoise } from '../surface/noise.js';
import { rand, range } from '../sim/rng.js';
import { createNestFields } from '../pheromone/fields.js';

const TOPSOIL_DEPTH = 12;
const LOAM_DEPTH = 42;
const WATER_TABLE_DEPTH = 86;
const STONE_LEVEL = 0.72;
const STONE_NOISE_SCALE = 14;

/** Which chamber stands in for a type the colony has not built yet. */
const FALLBACK = [
  CH_ENTRANCE,
  CH_ENTRANCE,
  CH_QUEEN,
  CH_QUEEN,
  CH_STORE,
  CH_ENTRANCE,
  CH_ENTRANCE,
  CH_ENTRANCE,
  CH_QUEEN,
  CH_ENTRANCE,
];

export function createNest(world, sx, sy, w = NEST_W, h = NEST_H) {
  const n = w * h;
  const r = world.rng;
  const seedOffset = rand(r) * 1000;
  const nest = {
    w,
    h,
    soil: new Uint8Array(n),
    work: new Float32Array(n),
    moist: new Float32Array(n),
    temp: new Float32Array(n).fill(16),
    hum: new Float32Array(n).fill(0.5),
    water: new Float32Array(n),
    chamberId: new Int16Array(n),
    plan: new Int16Array(n),
    traffic: new Float32Array(n),
    chambers: [],
    nextChamberId: 1,
    sites: [],
    entrances: [],
    vents: [],
    marks: [],
    dirty: true,
    fields: createNestFields(w, h),
    surfaceBlock: new Uint8Array(n).fill(1),
    waterTotal: 0,
    cavedIn: 0,
  };
  for (let y = 0; y < h; y++) {
    const wobble = valueNoise(seedOffset, y * 0.05, 3) * 6 - 3;
    for (let x = 0; x < w; x++) {
      const d = y + wobble + valueNoise(x * 0.04 + seedOffset, 11.5, 3) * 8 - 4;
      let soil = SOIL_LOAM;
      if (d < TOPSOIL_DEPTH) soil = SOIL_TOP;
      else if (d >= WATER_TABLE_DEPTH) soil = SOIL_WET;
      else if (d >= LOAM_DEPTH) soil = SOIL_CLAY;
      if (y > 8) {
        const stone = valueNoise(x / STONE_NOISE_SCALE + seedOffset, y / STONE_NOISE_SCALE, 3);
        if (stone > STONE_LEVEL) soil = SOIL_STONE;
      }
      nest.soil[y * w + x] = soil;
      nest.moist[y * w + x] = Math.min(1, 0.15 + (y / h) * 0.55);
    }
  }
  const nx = Math.round(w / 2 + range(r, -20, 20));
  nest.entrances.push({ nx, sx, sy, open: true, id: 0 });
  carveAir(nest, nx, 0, CH_ENTRANCE, -1);
  return nest;
}

function carveAir(nest, x, y, _type, chamberId) {
  const i = y * nest.w + x;
  nest.soil[i] = SOIL_AIR;
  if (chamberId > 0) nest.chamberId[i] = chamberId;
  nest.surfaceBlock[i] = 0;
  nest.dirty = true;
}

/** Opens a soil cell. This is the only way air appears after world creation. */
export function openCell(nest, i) {
  nest.soil[i] = SOIL_AIR;
  nest.work[i] = 0;
  nest.surfaceBlock[i] = 0;
  nest.dirty = true;
}

/** Fills an air cell with loose soil. Used by cave-ins. */
export function fillCell(nest, i) {
  nest.soil[i] = SOIL_TOP;
  nest.chamberId[i] = 0;
  nest.water[i] = 0;
  nest.surfaceBlock[i] = 1;
  nest.dirty = true;
}

export function addChamber(nest, type, cx, cy, rx, ry) {
  const chamber = {
    id: nest.nextChamberId++,
    type,
    cx,
    cy,
    rx,
    ry,
    state: 'digging',
    cells: [],
    dug: 0,
    createdAt: 0,
    readyAt: -1,
    fromMark: false,
  };
  nest.chambers.push(chamber);
  return chamber;
}

/** Instantly carves a straight tunnel. World creation only. Stone is carved through. */
export function carveTunnel(nest, x0, y0, x1, y1) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const tx = Math.round(x1);
  const ty = Math.round(y1);
  while (x !== tx || y !== ty) {
    if (Math.abs(ty - y) >= Math.abs(tx - x)) y += Math.sign(ty - y);
    else x += Math.sign(tx - x);
    carveAir(nest, x, y, CH_TUNNEL, -1);
  }
}

/** Instantly carves a ready chamber. World creation only. */
export function carveChamber(nest, type, cx, cy, rx, ry) {
  const chamber = addChamber(nest, type, cx, cy, rx, ry);
  chamber.state = 'ready';
  chamber.readyAt = 0;
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      if (x < 0 || y < 1 || x >= nest.w || y >= nest.h) continue;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      carveAir(nest, x, y, type, chamber.id);
      chamber.cells.push(y * nest.w + x);
    }
  }
  chamber.dug = chamber.cells.length;
  return chamber;
}

export const chamberArea = (nest, type) => {
  let area = 0;
  for (const c of nest.chambers) if (c.type === type && c.state === 'ready') area += c.dug;
  return area;
};

export const hasChamber = (nest, type) =>
  nest.chambers.some((c) => c.type === type && c.state === 'ready');

/** Breadth-first flood from a list of source cells across air. -1 marks soil and unreachable air. */
function flood(nest, sources, out, queue) {
  out.fill(-1);
  let head = 0;
  let tail = 0;
  for (const s of sources) {
    if (nest.soil[s] === SOIL_AIR && out[s] === -1) {
      out[s] = 0;
      queue[tail++] = s;
    }
  }
  const w = nest.w;
  const h = nest.h;
  while (head < tail) {
    const c = queue[head++];
    const d = out[c] + 1;
    const cx = c % w;
    const cy = (c / w) | 0;
    for (let k = 0; k < 4; k++) {
      const nx = cx + DX4[k];
      const ny = cy + DY4[k];
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const n = ny * w + nx;
      if (nest.soil[n] !== SOIL_AIR || out[n] !== -1) continue;
      out[n] = d;
      queue[tail++] = n;
    }
  }
}

function ensureNav(world, nest) {
  const cache = world.cache;
  if (cache.nav) return;
  const n = nest.w * nest.h;
  cache.nav = [];
  cache.navStore = [];
  for (let k = 0; k < NUM_NAV; k++) {
    const a = new Int16Array(n).fill(-1);
    cache.navStore.push(a);
    cache.nav.push(a);
  }
  cache.navQueue = new Int32Array(n);
}

/** Recomputes the destination maps. Called when the nest has changed. */
export function rebuildNav(world, nest) {
  ensureNav(world, nest);
  const { navStore, navQueue } = world.cache;
  const byType = [];
  for (let t = 0; t < NUM_CHAMBER_TYPES; t++) byType.push([]);
  for (const e of nest.entrances) if (e.open) byType[CH_ENTRANCE].push(e.nx);
  for (const c of nest.chambers) {
    if (c.state === 'collapsed') continue;
    const list = byType[c.type];
    for (const cell of c.cells) if (nest.soil[cell] === SOIL_AIR) list.push(cell);
  }
  for (let t = 0; t < NUM_CHAMBER_TYPES; t++) {
    if (byType[t].length) {
      flood(nest, byType[t], navStore[t], navQueue);
      world.cache.nav[t] = navStore[t];
    }
  }
  for (let t = 0; t < NUM_CHAMBER_TYPES; t++) {
    if (byType[t].length) continue;
    let f = FALLBACK[t];
    while (!byType[f].length && f !== CH_ENTRANCE) f = FALLBACK[f];
    world.cache.nav[t] = navStore[f];
  }
  flood(nest, frontierSources(nest), navStore[NAV_FRONTIER], navQueue);
  const corpses = [];
  for (const b of world.corpses) if (b.layer === 1) corpses.push((b.y | 0) * nest.w + (b.x | 0));
  flood(nest, corpses, navStore[NAV_CORPSE], navQueue);
  nest.dirty = false;
  world.cache.frontierOpen = navStore[NAV_FRONTIER].some((v) => v === 0);
  world.cache.corpseOpen = corpses.length > 0;
}

/** Air cells next to a planned soil cell: places where a digger can stand and work. */
function frontierSources(nest) {
  const out = [];
  const { w, h, plan, soil } = nest;
  const open = (n) => plan[n] > 0 && soil[n] !== SOIL_AIR;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (soil[i] !== SOIL_AIR) continue;
      if (
        (x < w - 1 && open(i + 1)) ||
        (x > 0 && open(i - 1)) ||
        (y < h - 1 && open(i + w)) ||
        (y > 0 && open(i - w))
      ) {
        out.push(i);
      }
    }
  }
  return out;
}

/** Whether a cell is air. Off-grid is not air. */
export function isAir(nest, x, y) {
  const cx = x | 0;
  const cy = y | 0;
  if (x < 0 || y < 0 || cx >= nest.w || cy >= nest.h) return false;
  return nest.soil[cy * nest.w + cx] === SOIL_AIR;
}

/** A random open cell in a chamber, or null. */
export function randomChamberCell(world, nest, chamber) {
  if (!chamber || !chamber.cells.length) return null;
  for (let k = 0; k < 12; k++) {
    const c = chamber.cells[Math.floor(rand(world.rng) * chamber.cells.length)];
    if (nest.soil[c] === SOIL_AIR) return c;
  }
  for (const c of chamber.cells) if (nest.soil[c] === SOIL_AIR) return c;
  return null;
}

/** The first ready chamber of a type. Prefers the one with the fewest dug cells used. */
export function firstChamber(nest, type) {
  if (type === CH_NURSERY && nest.preferredNursery) {
    const chosen = nest.chambers.find((c) => c.id === nest.preferredNursery && c.state === 'ready');
    if (chosen) return chosen;
  }
  for (const c of nest.chambers) if (c.type === type && c.state === 'ready') return c;
  return null;
}

/** A starter nest used by the established-colony mode and tests. */
export function carveEstablishedNest(nest) {
  const e = nest.entrances[0].nx;
  carveTunnel(nest, e, 0, e, 22);
  const queen = carveChamber(nest, CH_QUEEN, e, 26, 7, 4);
  carveTunnel(nest, e, 20, e - 18, 20);
  carveChamber(nest, CH_NURSERY, e - 22, 20, 8, 4);
  carveTunnel(nest, e, 16, e + 18, 16);
  carveChamber(nest, CH_STORE, e + 22, 16, 8, 4);
  return queen;
}

/** The founding chamber: a lone queen's first small room at the bottom of a short shaft. */
export function carveFoundingChamber(nest) {
  const e = nest.entrances[0].nx;
  carveTunnel(nest, e, 0, e, 14);
  return carveChamber(nest, CH_QUEEN, e, 17, 4, 3);
}
