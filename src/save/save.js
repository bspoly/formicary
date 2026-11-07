// Saves, branches and their validation. A save is a JSON tree with typed arrays encoded by type.
// Everything is validated before it replaces the running game: a corrupt file gives a clear error.
import { createAntPool } from '../ants/pool.js';
import { SAVE_MAGIC, SAVE_VERSION } from '../data/constants.js';
import { SPECIES } from '../data/species.js';
import { rebuildNav } from '../nest/nest.js';
import { refreshResourceGrid } from '../surface/resources.js';

const SKIP_KEYS = new Set(['cache', 'tripLog', 'species']);
const TYPED = {
  Float32Array,
  Float64Array,
  Int32Array,
  Uint32Array,
  Int16Array,
  Uint16Array,
  Int8Array,
  Uint8Array,
};

function bytesToBase64(bytes) {
  const CHUNK = 0x8000;
  let s = '';
  for (let i = 0; i < bytes.length; i += CHUNK) {
    s += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK));
  }
  return btoa(s);
}

function base64ToBytes(text) {
  const s = atob(text);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

/** Zero runs are most of a pheromone grid. A simple run-length pass shrinks saves enormously. */
function packZeros(bytes) {
  const out = [];
  let i = 0;
  while (i < bytes.length) {
    if (bytes[i] === 0) {
      let run = 1;
      while (i + run < bytes.length && bytes[i + run] === 0 && run < 65535) run++;
      out.push(0, run & 255, run >> 8);
      i += run;
    } else {
      out.push(bytes[i]);
      i++;
    }
  }
  return Uint8Array.from(out);
}

function unpackZeros(packed, expected) {
  const out = new Uint8Array(expected);
  let o = 0;
  for (let i = 0; i < packed.length; i++) {
    if (packed[i] === 0) {
      if (i + 2 >= packed.length) throw new Error('truncated zero run');
      o += packed[i + 1] | (packed[i + 2] << 8);
      i += 2;
    } else {
      if (o >= expected) throw new Error('array overrun');
      out[o++] = packed[i];
    }
  }
  if (o !== expected) throw new Error('array length mismatch');
  return out;
}

function encode(value) {
  if (value === null || typeof value !== 'object') {
    // JSON has no Infinity and turns -0 into 0, and a saved world must hash the same as the original.
    if (typeof value === 'number' && !Number.isFinite(value)) return { $n: String(value) };
    if (Object.is(value, -0)) return { $n: '-0' };
    return value;
  }
  if (ArrayBuffer.isView(value)) {
    const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    return { $t: value.constructor.name, n: value.length, d: bytesToBase64(packZeros(bytes)) };
  }
  if (Array.isArray(value)) return value.map(encode);
  const out = {};
  for (const k of Object.keys(value)) {
    if (SKIP_KEYS.has(k) || typeof value[k] === 'function') continue;
    out[k] = encode(value[k]);
  }
  return out;
}

function decode(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(decode);
  if (typeof value.$n === 'string') return Number(value.$n);
  if (value.$t !== undefined) {
    const Type = Object.hasOwn(TYPED, value.$t) ? TYPED[value.$t] : null;
    if (!Type || !Number.isInteger(value.n) || value.n < 0 || typeof value.d !== 'string') {
      throw new Error(`bad array of type ${value.$t}`);
    }
    const bytes = unpackZeros(base64ToBytes(value.d), value.n * Type.BYTES_PER_ELEMENT);
    return new Type(bytes.buffer);
  }
  const out = {};
  for (const k of Object.keys(value)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    out[k] = decode(value[k]);
  }
  return out;
}

function checksum(text) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A world as a save string. */
/**
 * Navigation maps and the food lookup are not saved, and are allowed to lag the world by a few ticks
 * for speed. A loaded copy rebuilds them fresh, so without this the two worlds would disagree straight
 * away. Bringing the original up to date as well means both continue from the same state.
 */
function refreshDerivedData(world) {
  refreshResourceGrid(world);
  const nest = world.colonies[0]?.nest;
  if (nest) rebuildNav(world, nest);
}

export function serialiseWorld(world, meta = {}) {
  refreshDerivedData(world);
  const body = JSON.stringify(encode(world));
  return JSON.stringify({
    magic: SAVE_MAGIC,
    version: SAVE_VERSION,
    checksum: checksum(body),
    meta: {
      tick: world.tick,
      seed: world.seed,
      savedPop: world.colonies[0]?.counts.workers ?? 0,
      ...meta,
    },
    body,
  });
}

const REQUIRED_ARRAYS = [
  'x',
  'y',
  'h',
  'alive',
  'crop',
  'load',
  'state',
  'task',
  'colony',
  'layer',
];

/** Shape checks. Everything the sim indexes without checking must be proved safe here. */
function validateWorld(w) {
  const fail = (why) => {
    throw new Error(`Save is damaged: ${why}`);
  };
  if (!w || typeof w !== 'object') fail('no world');
  if (!Number.isInteger(w.tick) || w.tick < 0) fail('bad tick');
  if (!w.rng || !Array.isArray(w.rng.s) || w.rng.s.length !== 4) fail('bad rng');
  if (!w.params || typeof w.params !== 'object') fail('no params');
  for (const k in w.params) if (!Number.isFinite(w.params[k])) fail(`param ${k} is not a number`);
  const s = w.surface;
  if (!s || !Number.isInteger(s.w) || !Number.isInteger(s.h) || s.w < 8 || s.h < 8)
    fail('bad surface');
  const n = s.w * s.h;
  for (const k of [
    'terrain',
    'elevation',
    'block',
    'speed',
    'persist',
    'water',
    'mound',
    'bridge',
  ]) {
    if (!s[k] || s[k].length !== n) fail(`surface.${k} has the wrong size`);
  }
  const A = w.ants;
  if (!A || !Number.isInteger(A.capacity) || A.capacity < 1) fail('no ants');
  for (const k of REQUIRED_ARRAYS)
    if (!A[k] || A[k].length !== A.capacity) fail(`ants.${k} has the wrong size`);
  if (!Number.isInteger(A.top) || A.top < 0 || A.top > A.capacity) fail('bad ant top');
  if (!Array.isArray(w.colonies) || !w.colonies.length) fail('no colonies');
  for (const c of w.colonies) {
    if (!SPECIES[c.speciesId]) fail(`unknown species ${c.speciesId}`);
    if (!c.stores || !Number.isFinite(c.stores.dry) || !Number.isFinite(c.stores.wet))
      fail('bad stores');
    // A dead colony gives up its chemistry, and only a dead one may.
    if (!c.ledger || !c.counts || (!c.fields && !c.extinct)) fail('colony missing parts');
    if (!Array.isArray(c.entrances) || !c.entrances.length) fail('colony has no entrance');
  }
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    if (A.colony[i] >= w.colonies.length) fail(`ant ${i} belongs to no colony`);
    if (!Number.isFinite(A.x[i]) || !Number.isFinite(A.y[i]) || !Number.isFinite(A.crop[i]))
      fail(`ant ${i} is corrupt`);
    if (A.layer[i] === 0) {
      if (A.x[i] < 0 || A.y[i] < 0 || A.x[i] >= s.w || A.y[i] >= s.h)
        fail(`ant ${i} is off the map`);
      if (s.block[(A.y[i] | 0) * s.w + (A.x[i] | 0)] & 1)
        fail(`ant ${i} is inside something solid`);
    } else if (A.layer[i] === 1) {
      const nest = w.colonies[A.colony[i]].nest;
      if (!nest) fail(`ant ${i} is underground with no nest`);
      if (A.x[i] < 0 || A.y[i] < 0 || A.x[i] >= nest.w || A.y[i] >= nest.h)
        fail(`ant ${i} left the nest grid`);
      if (nest.soil[(A.y[i] | 0) * nest.w + (A.x[i] | 0)] !== 0) fail(`ant ${i} is buried`);
    }
  }
  const b = w.brood;
  if (!b || !b.alive || !b.x || !Number.isInteger(b.top)) fail('no brood');
  if (!Array.isArray(w.resources) || !Array.isArray(w.hazards) || !Array.isArray(w.corpses))
    fail('missing lists');
  for (const r of w.resources) {
    if (!Number.isFinite(r.x) || !Number.isFinite(r.y) || !Number.isFinite(r.amount))
      fail('bad resource');
  }
  const nest = w.colonies[0].nest;
  if (nest) {
    for (const k of ['soil', 'temp', 'hum', 'moist', 'water', 'chamberId', 'plan', 'work']) {
      if (!nest[k] || nest[k].length !== nest.w * nest.h) fail(`nest.${k} has the wrong size`);
    }
    if (!Array.isArray(nest.chambers) || !Array.isArray(nest.entrances)) fail('nest lists missing');
  }
}

/**
 * A save made before a per-ant array existed has no such array. Rather than refuse the save, each
 * missing one is added in its starting state, which is what every ant had before the array was used.
 */
export function upgradeWorld(world) {
  const A = world.ants;
  const blank = createAntPool(A.capacity);
  for (const k of Object.keys(blank)) {
    if (A[k] === undefined) A[k] = blank[k];
  }
}

/** Parses and validates a save string. Throws with a readable message if anything is wrong. */
export function deserialiseWorld(text) {
  let outer;
  try {
    outer = JSON.parse(text);
  } catch (e) {
    throw new Error('This is not a Formicary save: it is not valid JSON.');
  }
  if (!outer || outer.magic !== SAVE_MAGIC) throw new Error('This is not a Formicary save.');
  if (outer.version !== SAVE_VERSION) {
    throw new Error(
      `This save is from version ${outer.version}, and this game reads version ${SAVE_VERSION}.`,
    );
  }
  if (typeof outer.body !== 'string' || checksum(outer.body) !== outer.checksum) {
    throw new Error('Save is damaged: the checksum does not match.');
  }
  let world;
  try {
    world = decode(JSON.parse(outer.body));
  } catch (e) {
    throw new Error(`Save is damaged: ${e.message}`);
  }
  validateWorld(world);
  upgradeWorld(world);
  for (const c of world.colonies)
    c.species = { ...SPECIES[c.speciesId], ...(c.speciesOverrides ?? {}) };
  world.cache = { resDirty: true };
  if (world.colonies[0].nest) world.colonies[0].nest.dirty = true;
  return world;
}

/** A branch is a full deep copy, sharing nothing with its parent. */
export function cloneWorld(world) {
  return deserialiseWorld(serialiseWorld(world));
}

// Browser storage, IndexedDB because saves are larger than localStorage allows.
const DB_NAME = 'formicary';
const STORE = 'saves';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'name' });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function storeSave(name, world, extra = {}) {
  const db = await openDb();
  const record = {
    name,
    text: serialiseWorld(world),
    at: Date.now(),
    tick: world.tick,
    history: world.stats.history.map((r) => ({
      day: r.day,
      pop: r.pop,
      stores: r.stores,
      income: r.income,
    })),
    ...extra,
  };
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).put(record);
    tx.oncomplete = () => resolve(record);
    tx.onerror = () => reject(tx.error);
  });
}

export async function listSaves() {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () =>
      resolve(
        req.result.map((r) => ({
          name: r.name,
          at: r.at,
          tick: r.tick,
          history: r.history,
          parent: r.parent,
        })),
      );
    req.onerror = () => reject(req.error);
  });
}

export async function loadSaveText(name) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const req = tx.objectStore(STORE).get(name);
    req.onsuccess = () =>
      req.result ? resolve(req.result.text) : reject(new Error('No such save.'));
    req.onerror = () => reject(req.error);
  });
}

export async function deleteSave(name) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(name);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
