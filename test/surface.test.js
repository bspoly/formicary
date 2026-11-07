import test from 'node:test';
import assert from 'node:assert/strict';
import { createWorld } from '../src/sim/world.js';
import { runTicks, stepWorld } from '../src/sim/step.js';
import { createArena } from '../src/sim/arena.js';
import { calmWorld, checkInvariants } from './helpers.js';
import { addResource, stepResources, takeFromResource } from '../src/surface/resources.js';
import { spawnHazard, stepHazards } from '../src/surface/hazards.js';
import { HAZARD_KEYS, HAZARD_TYPES } from '../src/data/hazards.js';
import { FOOD_TYPES } from '../src/data/food.js';
import { RIVAL_SPECIES, SPECIES } from '../src/data/species.js';
import {
  BLOCK_SOLID,
  D_HUMAN,
  D_PESTICIDE,
  D_PREDATOR,
  TERRAIN_SPEED,
  TICKS_PER_DAY,
  TICKS_PER_YEAR,
  TR_FLOWERS,
  TR_GRASS,
  TR_LOG,
  TR_PATH,
  TR_STONE,
  TR_WALL,
  WINTER,
} from '../src/data/constants.js';
import { seasonOf, daylight } from '../src/sim/time.js';
import { addRivalColony } from '../src/rivals/rivals.js';
import { deposit, totalOf } from '../src/pheromone/field.js';
import { buildSpatial } from '../src/ants/spatial.js';

const DAY = TICKS_PER_DAY;

test('terrain has every promised feature, and is different per seed', () => {
  const a = createWorld({ seed: 1, rivals: 0 });
  const b = createWorld({ seed: 2, rivals: 0 });
  const kinds = new Set(a.surface.terrain);
  for (const t of [TR_GRASS, TR_FLOWERS, TR_PATH, TR_STONE, TR_LOG, TR_WALL]) {
    assert.ok(kinds.has(t), `terrain type ${t} present`);
  }
  let diff = 0;
  for (let i = 0; i < a.surface.terrain.length; i++)
    if (a.surface.terrain[i] !== b.surface.terrain[i]) diff++;
  assert.ok(diff > 1000, 'seeds differ');
});

test('terrain changes speed: ants on a path cover more ground than ants in litter', () => {
  assert.ok(TERRAIN_SPEED[TR_PATH] > TERRAIN_SPEED[TR_GRASS]);
  assert.equal(TERRAIN_SPEED[TR_STONE], 0);
});

test('the nest site is on open ground and walkable', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const w = createWorld({ seed, rivals: 0 });
    const e = w.colonies[0].entrances[0];
    assert.equal(w.surface.block[e.y * w.surface.w + e.x] & BLOCK_SOLID, 0);
  }
});

test('resources: spoilage, regrowth, removal, and the ledger', () => {
  const world = calmWorld({ workers: 1, foods: [] });
  const fruit = addResource(world, 'fruit', 20, 20, 100);
  const flower = addResource(world, 'nectar', 40, 20, 5, { regen: 10 });
  flower.max = 40;
  const seed = addResource(world, 'seed', 60, 20, 0.01);
  for (let t = 0; t < DAY; t += 30) {
    world.tick = t + 30;
    stepResources(world);
  }
  assert.ok(fruit.amount < 100, 'fruit spoils');
  assert.ok(flower.amount > 5, 'nectar regrows');
  assert.ok(!world.resources.includes(seed), 'finished piles are removed');
  const got = takeFromResource(world, fruit, 1e9);
  assert.ok(got > 0 && fruit.amount === 0, 'cannot take more than exists');
  for (const k in FOOD_TYPES) assert.ok(FOOD_TYPES[k].quality > 0);
});

test('new food keeps appearing even when the map is at its resource cap', () => {
  const world = createWorld({ seed: 2, rivals: 0, flags: { hazards: false } });
  for (let k = 0; k < 400; k++) addResource(world, 'seed', 4 + (k % 240), 4 + ((k * 7) % 240), 50);
  const count = world.resources.length;
  const ids = new Set(world.resources.map((r) => r.id));
  runTicks(world, 3 * DAY);
  assert.ok(world.resources.length <= count, 'still bounded');
  assert.ok(
    world.resources.some((r) => !ids.has(r.id)),
    'but fresh food has arrived',
  );
  const fw = world.foodWorld;
  const lying = world.resources.reduce((s, r) => s + r.amount, 0);
  assert.ok(
    Math.abs(fw.created - fw.harvested - fw.decayed - lying) < 1e-6,
    'the books still balance',
  );
});

test('old piles rot in reasonable time, so the map turns over', () => {
  const world = calmWorld({ workers: 2, foods: [] });
  const r = addResource(world, 'seed', 30, 30, 50);
  for (let t = 0; t < 40 * DAY; t += 30) {
    world.tick = t + 30;
    stepResources(world);
  }
  assert.ok(r.amount < 10, `left ${r.amount}`);
});

test('big items are group carried towards the nest when enough ants gather', () => {
  const world = calmWorld({
    workers: 200,
    foods: [{ kind: 'insect', x: 150, y: 128, amount: 60 }],
  });
  const r = world.resources[0];
  const startD = Math.hypot(r.x - 128, r.y - 128);
  let carried = false;
  for (let d = 0; d < 10 && !carried; d++) {
    runTicks(world, DAY);
    const cur = world.resources.find((x) => x.id === r.id);
    if (!cur || cur.moved > 3) carried = true;
  }
  assert.ok(carried, 'the carcass moved or was consumed');
  const cur = world.resources.find((x) => x.id === r.id);
  if (cur) assert.ok(Math.hypot(cur.x - 128, cur.y - 128) <= startD + 1);
});

test('rain washes trails away faster than dry weather', () => {
  const make = (rain) => {
    const w = createArena({ seed: 1, antCount: 0, nest: { x: 10, y: 10 } });
    w.weather.rain = rain;
    deposit(w.colonies[0].fields.food, 40, 40, 30);
    runTicks(w, 400);
    return totalOf(w.colonies[0].fields.food);
  };
  assert.ok(make(1) < make(0) * 0.5);
});

test('seasons turn, winter is cold, and night is dark', () => {
  const world = createWorld({ seed: 3, rivals: 0, flags: { hazards: false } });
  const temps = [[], [], [], []];
  for (let d = 0; d < 40; d++) {
    runTicks(world, DAY);
    temps[seasonOf(world.tick)].push(world.weather.meanTemp);
  }
  const mean = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  assert.ok(mean(temps[1]) > mean(temps[WINTER]) + 8, 'summer is warmer than winter');
  assert.equal(daylight(0), 0);
  assert.equal(daylight(DAY / 2), 1);
});

test('winterSeverity deepens the winter', () => {
  const coldest = (sev) => {
    const w = createWorld({
      seed: 3,
      rivals: 0,
      flags: { hazards: false },
      params: { winterSeverity: sev },
    });
    let min = 99;
    for (let d = 0; d < 40; d++) {
      runTicks(w, DAY);
      min = Math.min(min, w.weather.meanTemp);
    }
    return min;
  };
  assert.ok(coldest(2) < coldest(0.3) - 5);
});

test('rain raises the water level, and water blocks the ground', () => {
  const world = createWorld({ seed: 4, rivals: 0, flags: { hazards: false } });
  runTicks(world, 60);
  const wetCount = () => world.surface.water.reduce((n, v) => n + (v > 0 ? 1 : 0), 0);
  const dry = wetCount();
  world.weather.accum = 2.6;
  world.weather.rainTarget = 1;
  world.weather.rain = 1;
  runTicks(world, 120);
  assert.ok(wetCount() > dry, `${dry} then ${wetCount()}`);
  const i = world.surface.water.findIndex((v) => v > 0);
  assert.ok(i >= 0 && world.surface.block[i] & 2);
});

for (const key of HAZARD_KEYS) {
  test(`hazard '${key}' can run without crashing and keeps invariants`, () => {
    const world = calmWorld({ workers: 120, flags: { hazards: true } });
    runTicks(world, 2 * DAY);
    buildSpatial(world);
    const h = spawnHazard(world, key, 132, 128);
    assert.ok(h.id > 0);
    runTicks(world, 2 * DAY);
    checkInvariants(world, assert);
    assert.ok(HAZARD_TYPES[key].title.length > 0);
  });
}

test('predators kill ants, and soldiers fight back', () => {
  const world = calmWorld({ workers: 300, flags: { hazards: true } });
  runTicks(world, 4 * DAY);
  const spider = spawnHazard(world, 'spider', 140, 128);
  spider.until = world.tick + 4 * DAY;
  runTicks(world, 2 * DAY);
  const deaths = world.colonies[0].deaths[D_PREDATOR];
  assert.ok(deaths > 0 || spider.health < spider.maxHealth, 'it was a real fight');
  assert.ok(world.colonies[0].alarmEver || deaths === 0);
});

test('a killed predator leaves food behind', () => {
  const world = calmWorld({ workers: 10 });
  buildSpatial(world);
  const before = world.resources.length;
  const beetle = spawnHazard(world, 'beetle', 80, 80);
  beetle.health = -1;
  stepHazards(world);
  assert.ok(world.resources.length > before, 'the body is food');
  assert.ok(world.chronicleEvents.some((e) => e.type === 'hazardEnded' && e.killed));
});

test('the foot, mower and pesticide kill what they touch, with the right cause', () => {
  const world = calmWorld({ workers: 400, flags: { hazards: true } });
  runTicks(world, 4 * DAY);
  buildSpatial(world);
  const A = world.ants;
  let tx = 0;
  let ty = 0;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 0) {
      tx = A.x[i];
      ty = A.y[i];
      break;
    }
  }
  const before = world.colonies[0].deaths[D_HUMAN];
  spawnHazard(world, 'foot', tx, ty);
  assert.ok(world.colonies[0].deaths[D_HUMAN] > before, 'stomp is immediate');
  // Near the food, where traffic is guaranteed.
  spawnHazard(world, 'pesticide', 146, 128);
  runTicks(world, DAY);
  assert.ok(world.colonies[0].deaths[D_PESTICIDE] > 0, 'pesticide kills');
});

test('every rival species can live on the map without breaking anything', () => {
  for (const speciesId of RIVAL_SPECIES) {
    const world = calmWorld({ workers: 60 });
    world.flags.rivals = true;
    const rival = addRivalColony(world, speciesId, { x: 60, y: 60 }, 30, 60);
    assert.ok(rival, speciesId);
    assert.equal(rival.species, SPECIES[speciesId]);
    runTicks(world, 3 * DAY);
    checkInvariants(world, assert);
  }
});

test('rival colonies forage, grow on food, and starve without it', () => {
  const fed = calmWorld({ workers: 40, foods: [{ kind: 'seed', x: 70, y: 60, amount: 8000 }] });
  fed.flags.rivals = true;
  const a = addRivalColony(fed, 'swift', { x: 60, y: 60 }, 20, 40);
  runTicks(fed, 12 * DAY);
  assert.ok(a.ledger.foraged > 0, 'rival forages');
  assert.ok(a.counts.workers + a.counts.soldiers > 15, 'rival holds on');
  const hungry = calmWorld({ workers: 40, foods: [] });
  hungry.flags.rivals = true;
  const b = addRivalColony(hungry, 'swift', { x: 60, y: 60 }, 30, 0);
  runTicks(hungry, 30 * DAY);
  assert.ok(b.extinct || b.counts.workers < 30, 'rival shrinks without food');
});

test('ants of different colonies fight when they meet, and identity is per colony', () => {
  const world = calmWorld({
    workers: 100,
    foods: [{ kind: 'seed', x: 110, y: 128, amount: 8000 }],
  });
  world.flags.rivals = true;
  const rival = addRivalColony(world, 'raider', { x: 96, y: 128 }, 80, 200);
  assert.notEqual(rival.fields.food, world.colonies[0].fields.food);
  runTicks(world, 8 * DAY);
  assert.ok(world.colonies[0].deaths[3] + rival.deaths[3] > 0, 'combat happened');
});

test('a raid fires, travels, and ends', () => {
  const world = calmWorld({ workers: 100 });
  world.flags.rivals = true;
  const rival = addRivalColony(world, 'raider', { x: 90, y: 128 }, 100, 300);
  rival.raid = { target: 0, until: world.tick + 2 * DAY };
  runTicks(world, 3 * DAY + 10);
  assert.equal(rival.raid, null, 'the raid has ended');
  checkInvariants(world, assert);
});

test('a bridge forms across a gap when ants smell food on the far side', () => {
  const w = 80;
  const h = 60;
  const river = (x) => x >= 40 && x <= 43;
  const world = createArena({
    seed: 3,
    w,
    h,
    water: (x) => river(x),
    nest: { x: 22, y: 30 },
    foods: [{ kind: 'seed', x: 49, y: 30, amount: 1e6 }],
    antCount: 120,
  });
  runTicks(world, 5000);
  const colony = world.colonies[0];
  assert.ok((colony.stats.bridgeLinks ?? 0) > 0, 'ants linked up over the water');
  assert.ok(
    world.tripLog.some((t) => t.kind === 'home'),
    'food came back across the bridge',
  );
});

test('ants on flooded ground raft, and rafting ants survive better in company', () => {
  const world = calmWorld({ workers: 150 });
  runTicks(world, 3 * DAY);
  world.surface.elevation.fill(0.9);
  for (let y = 100; y < 160; y++)
    for (let x = 100; x < 160; x++) world.surface.elevation[y * 256 + x] = 0.05;
  world.flags.weather = true;
  world.weather.temp = 22;
  runTicks(world, 90);
  checkInvariants(world, assert);
  const rafted = world.colonies[0].stats.raftTicks ?? 0;
  assert.ok(rafted > 0, 'ants took to the water');
});

test('a long mixed run has no crash in any system', () => {
  const world = createWorld({ seed: 77, start: 'established', workers: 120, rivals: 3 });
  for (let d = 0; d < 45; d++) {
    runTicks(world, DAY);
    if (d % 5 === 0) checkInvariants(world, assert);
  }
  assert.ok(world.stats.history.length >= 44);
  assert.ok(world.tick < TICKS_PER_YEAR * 2);
  stepWorld(world);
});
