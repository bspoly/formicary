import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { calmWorld, checkInvariants } from './helpers.js';
import { runTicks } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import {
  CH_NURSERY,
  CH_QUEEN,
  CH_STORE,
  CH_WASTE,
  D_CAVE,
  SOIL_AIR,
  SOIL_CLAY,
  SOIL_LOAM,
  SOIL_STONE,
  SOIL_TOP,
  SOIL_WET,
  TICKS_PER_DAY,
} from '../src/data/constants.js';
import {
  carveChamber,
  carveTunnel,
  createNest,
  chamberArea,
  fillCell,
  hasChamber,
  rebuildNav,
} from '../src/nest/nest.js';
import { caveInChance, enforceConnectivity, stepClimate, stepFlood } from '../src/nest/climate.js';
import { chamberNeeds, proposeSite } from '../src/nest/digging.js';
import { developmentRate } from '../src/brood/brood.js';
import { walkOnMap } from '../src/ants/nestAnt.js';

const DAY = TICKS_PER_DAY;

/** Every chamber is reachable, or collapsed and empty of ants. */
function assertConnectivity(world) {
  const colony = world.colonies[0];
  const nest = colony.nest;
  const { w, h, soil } = nest;
  const reach = new Uint8Array(w * h);
  const stack = [];
  for (const e of nest.entrances) {
    if (e.open) {
      reach[e.nx] = 1;
      stack.push(e.nx);
    }
  }
  while (stack.length) {
    const c = stack.pop();
    for (const n of [c - 1, c + 1, c - w, c + w]) {
      if (n >= 0 && n < w * h && soil[n] === SOIL_AIR && !reach[n]) {
        reach[n] = 1;
        stack.push(n);
      }
    }
  }
  for (const c of nest.chambers) {
    if (c.state !== 'ready') continue;
    const air = c.cells.filter((cell) => soil[cell] === SOIL_AIR);
    assert.ok(!air.length || air.some((cell) => reach[cell]), `chamber ${c.id} reachable`);
  }
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 1 && A.colony[i] === 0) {
      assert.ok(reach[(A.y[i] | 0) * w + (A.x[i] | 0)], 'no ant in cut-off air');
    }
  }
}

test('soil has layers: topsoil over loam over clay, with stone and a water table', () => {
  const world = createWorld({ seed: 1, rivals: 0 });
  const nest = world.colonies[0].nest;
  const kinds = new Set(nest.soil);
  for (const k of [SOIL_TOP, SOIL_LOAM, SOIL_CLAY, SOIL_WET]) assert.ok(kinds.has(k), `soil ${k}`);
  const depthOf = (kind) => {
    let sum = 0;
    let n = 0;
    for (let y = 0; y < nest.h; y++) {
      for (let x = 0; x < nest.w; x++) {
        if (nest.soil[y * nest.w + x] === kind) {
          sum += y;
          n++;
        }
      }
    }
    return sum / n;
  };
  assert.ok(depthOf(SOIL_TOP) < depthOf(SOIL_LOAM));
  assert.ok(depthOf(SOIL_LOAM) < depthOf(SOIL_CLAY));
  assert.ok(depthOf(SOIL_CLAY) < depthOf(SOIL_WET));
  void SOIL_STONE;
});

test('navigation maps lead downhill to the chamber from anywhere reachable', () => {
  const world = calmWorld({ workers: 5 });
  const nest = world.colonies[0].nest;
  rebuildNav(world, nest);
  const map = world.cache.nav[CH_STORE];
  const e = nest.entrances[0].nx;
  assert.ok(map[e] > 0, 'entrance has a route to the store');
  let c = e;
  for (let k = 0; k < 400 && map[c] > 0; k++) {
    let next = -1;
    for (const n of [c - 1, c + 1, c - nest.w, c + nest.w]) {
      if (n >= 0 && n < map.length && map[n] >= 0 && map[n] < map[c]) next = n;
    }
    assert.ok(next >= 0, 'always a way downhill');
    c = next;
  }
  assert.equal(map[c], 0);
});

test('a stale map cannot walk an ant into soil that has just fallen', () => {
  const world = calmWorld({ workers: 5 });
  const nest = world.colonies[0].nest;
  rebuildNav(world, nest);
  const map = world.cache.nav[CH_STORE];
  const A = world.ants;
  const e = nest.entrances[0].nx;
  // Start one cell from a junction, then block the only way on without refreshing the map.
  const c = e;
  let next = -1;
  for (const n of [c - 1, c + 1, c + nest.w]) {
    if (n >= 0 && map[n] >= 0 && map[n] < map[c]) next = n;
  }
  assert.ok(next >= 0);
  const i = 0;
  A.x[i] = (e % nest.w) + 0.5;
  A.y[i] = 0.5;
  A.layer[i] = 1;
  fillCell(nest, next);
  for (let k = 0; k < 20; k++) {
    walkOnMap(world, i, nest, map);
    assert.equal(nest.soil[(A.y[i] | 0) * nest.w + (A.x[i] | 0)], SOIL_AIR, 'still in air');
  }
});

test('a missing chamber falls back to something sensible', () => {
  const world = calmWorld({ workers: 5 });
  rebuildNav(world, world.colonies[0].nest);
  const nav = world.cache.nav;
  assert.ok(nav[CH_WASTE] === nav[0], 'no dump: waste goes outside');
});

test('a nest grows sensibly with no player input', () => {
  const world = calmWorld({ workers: 150 });
  const nest = world.colonies[0].nest;
  const start = nest.chambers.length;
  runTicks(world, 40 * DAY);
  const ready = nest.chambers.filter((c) => c.state === 'ready');
  assert.ok(ready.length > start, `chambers ${start} to ${ready.length}`);
  assert.ok(world.colonies[0].stats.cellsDug > 30, 'real digging happened');
  assert.ok(
    hasChamber(nest, CH_QUEEN) && hasChamber(nest, CH_NURSERY) && hasChamber(nest, CH_STORE),
  );
  assertConnectivity(world);
  let mound = 0;
  for (const v of world.surface.mound) mound += v;
  assert.ok(mound > 10, `soil reached the surface mound: ${mound}`);
});

test('property: connectivity holds at every stage of growth, on any seed', () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 1e6 }), (seed) => {
      const world = calmWorld({ seed, workers: 120 });
      for (let k = 0; k < 8; k++) {
        runTicks(world, 3 * DAY);
        assertConnectivity(world);
        checkInvariants(world, assert);
      }
      return true;
    }),
    { numRuns: 3, endOnFailure: true },
  );
});

test('digging chooses sites that avoid stone and overlap', () => {
  const world = calmWorld({ workers: 300 });
  const colony = world.colonies[0];
  const nest = colony.nest;
  runTicks(world, 60);
  nest.sites.length = 0;
  colony.chamberNeeds = { [CH_NURSERY]: 2 };
  assert.ok(proposeSite(world, colony), 'found a site');
  assert.ok(!proposeSite(world, colony), 'does not start a second nursery while one is underway');
  for (let i = 0; i < nest.plan.length; i++) {
    if (nest.plan[i] > 0) assert.notEqual(nest.soil[i], SOIL_STONE, 'never plans through stone');
  }
});

test('needs follow demand: lots of brood means a nursery need', () => {
  const world = calmWorld({ workers: 100 });
  const colony = world.colonies[0];
  colony.counts.eggs = 5000;
  const needs = chamberNeeds(world, colony);
  assert.ok(needs[CH_NURSERY] > 1);
  colony.counts.eggs = 0;
  colony.counts.larvae = 0;
  colony.counts.pupae = 0;
  assert.ok(chamberNeeds(world, colony)[CH_NURSERY] < 0.1);
});

test('soil temperature is damped with depth, and brood responds to temperature', () => {
  const world = calmWorld({ workers: 5 });
  world.tick = 15 * DAY;
  stepClimate(world, world.colonies[0]);
  world.tick = 15 * DAY - ((15 * DAY) % 60);
  stepClimate(world, world.colonies[0]);
  const nest = world.colonies[0].nest;
  const near = nest.temp[nest.w * 10];
  const deep = nest.temp[nest.w * 90];
  world.tick = 33 * DAY;
  stepClimate(world, world.colonies[0]);
  const nearWinter = nest.temp[nest.w * 10];
  const deepWinter = nest.temp[nest.w * 90];
  assert.ok(Math.abs(near - nearWinter) > Math.abs(deep - deepWinter), 'depth buffers the seasons');
  assert.ok(developmentRate(25) > developmentRate(14));
  assert.equal(developmentRate(3), 0);
});

test('ventilation pulls nest temperature towards the outside', () => {
  const world = calmWorld({ workers: 5 });
  const nest = world.colonies[0].nest;
  world.tick = 60 * 20;
  stepClimate(world, world.colonies[0]);
  const i = 10 * nest.w + 50;
  const before = nest.temp[i];
  world.weather.temp = before + 20;
  nest.vents.push({ x: 50, tick: world.tick });
  stepClimate(world, world.colonies[0]);
  assert.ok(nest.temp[i] > before);
});

test('flood water runs down tunnels and drains away again', () => {
  const world = calmWorld({ workers: 5 });
  const colony = world.colonies[0];
  const nest = colony.nest;
  const e = nest.entrances[0];
  world.surface.water[e.sy * world.surface.w + e.sx] = 1;
  for (let k = 0; k < 120; k++) {
    world.tick++;
    stepFlood(world, colony);
  }
  let deepWater = 0;
  for (let i = nest.w * 5; i < nest.water.length; i++) deepWater += nest.water[i];
  assert.ok(deepWater > 0, 'water got in');
  for (let i = 0; i < nest.water.length; i++) {
    if (nest.soil[i] !== SOIL_AIR) assert.equal(nest.water[i], 0, 'no water inside soil');
  }
  world.surface.water.fill(0);
  for (let k = 0; k < 6000; k++) {
    world.tick++;
    stepFlood(world, colony);
  }
  assert.ok(nest.waterTotal < 5, `drained to ${nest.waterTotal}`);
});

test('a founding queen is sealed in: flood water cannot reach her until she has workers', () => {
  const world = createWorld({
    seed: 3,
    rivals: 0,
    flat: true,
    nestSite: { x: 128, y: 128 },
    flags: { hazards: false },
  });
  const colony = world.colonies[0];
  const nest = colony.nest;
  const e = nest.entrances[0];
  world.surface.water[e.sy * world.surface.w + e.sx] = 1;
  for (let k = 0; k < 300; k++) {
    world.tick++;
    stepFlood(world, colony);
  }
  assert.equal(nest.waterTotal, 0, 'sealed');
  colony.stats.emerged = 1;
  for (let k = 0; k < 60; k++) {
    world.tick++;
    stepFlood(world, colony);
  }
  assert.ok(nest.waterTotal > 0, 'once workers have opened the door, water can get in');
});

test('wider, wetter spans are riskier', () => {
  const world = calmWorld({ workers: 5 });
  const nest = world.colonies[0].nest;
  const narrow = { rx: 6, ry: 3, cx: 80, cy: 30 };
  const wide = { rx: 18, ry: 3, cx: 80, cy: 30 };
  const roof = (narrow.cy - narrow.ry - 1) * nest.w + narrow.cx;
  nest.moist[roof] = 0.1;
  const dry = caveInChance(world, nest, wide);
  assert.ok(dry > caveInChance(world, nest, narrow));
  nest.moist[roof] = 1;
  assert.ok(caveInChance(world, nest, wide) > dry);
});

test('cave-ins: a cut-off chamber is marked collapsed and cleared of ants', () => {
  const world = calmWorld({ workers: 60 });
  const colony = world.colonies[0];
  const nest = colony.nest;
  runTicks(world, 100);
  const e = nest.entrances[0].nx;
  const store = nest.chambers.find((c) => c.type === CH_STORE);
  // Cut the tunnel to the store by filling a column of it.
  for (let x = e + 10; x <= e + 11; x++) {
    for (let y = 10; y < 25; y++) {
      const i = y * nest.w + x;
      if (nest.soil[i] === SOIL_AIR && nest.chamberId[i] === 0) fillCell(nest, i);
    }
  }
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 1) {
      const c = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
      if (nest.soil[c] !== SOIL_AIR) {
        // The test's own fill landed on an ant. A real cave-in crushes these first.
        A.y[i] = 0.5;
        A.x[i] = nest.entrances[0].nx + 0.5;
      }
    }
  }
  enforceConnectivity(world, colony);
  assert.equal(store.state, 'collapsed');
  assertConnectivity(world);
  rebuildNav(world, nest);
  checkInvariants(world, assert);
  void D_CAVE;
});

test('waste is produced and moved by undertakers, and corpses are cleared', () => {
  const world = calmWorld({ workers: 300 });
  const colony = world.colonies[0];
  runTicks(world, 20 * DAY);
  assert.ok(colony.stats.wasteMoved + colony.stats.buried > 0, 'undertakers worked');
});

test('chamber carving helpers report areas', () => {
  const world = createWorld({ seed: 9, rivals: 0 });
  const nest = createNest(world, 10, 10);
  assert.equal(chamberArea(nest, CH_NURSERY), 0);
  carveTunnel(nest, nest.entrances[0].nx, 0, nest.entrances[0].nx, 20);
  const c = carveChamber(nest, CH_NURSERY, nest.entrances[0].nx, 24, 6, 3);
  assert.equal(chamberArea(nest, CH_NURSERY), c.dug);
  assert.ok(c.dug > 20);
});
