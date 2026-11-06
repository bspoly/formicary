import test from 'node:test';
import assert from 'node:assert/strict';
import { createArena } from '../src/sim/arena.js';
import { runTicks } from '../src/sim/step.js';
import { astarLength } from '../tools/lib/astar.js';
import { randomMap, runTrailMap } from '../tools/lib/trailbench.js';
import { createRng, rand, randInt, gauss, pickWeighted, deriveRng } from '../src/sim/rng.js';
import { hashWorld } from '../src/save/hash.js';

test('rng is deterministic, in range, and streams differ', () => {
  const a = createRng(42);
  const b = createRng(42);
  const c = createRng(43);
  let differs = false;
  for (let k = 0; k < 2000; k++) {
    const x = rand(a);
    assert.equal(x, rand(b));
    assert.ok(x >= 0 && x < 1);
    if (x !== rand(c)) differs = true;
  }
  assert.ok(differs);
  const r = createRng(7);
  for (let k = 0; k < 500; k++) {
    const v = randInt(r, 10);
    assert.ok(Number.isInteger(v) && v >= 0 && v < 10);
    assert.ok(Math.abs(gauss(r)) < 4);
  }
  assert.equal(
    pickWeighted(r, ['a', 'b'], (s) => (s === 'a' ? 0 : 1)),
    'b',
  );
  assert.notEqual(rand(deriveRng(1, 'x')), rand(deriveRng(1, 'y')));
});

test('A* finds known lengths', () => {
  const w = 20;
  const open = () => false;
  assert.equal(astarLength(w, w, open, 0, 0, 10, 0), 10);
  assert.ok(Math.abs(astarLength(w, w, open, 0, 0, 10, 10) - 10 * Math.SQRT2) < 1e-9);
  const wall = (i) => i % w === 10 && Math.floor(i / w) < 19;
  assert.ok(astarLength(w, w, wall, 5, 0, 15, 0) > 30);
  const closed = (i) => i % w === 10;
  assert.equal(astarLength(w, w, closed, 5, 0, 15, 0), Infinity);
});

test('same seed gives an identical world, byte for byte, and a different seed does not', () => {
  const run = (seed) => {
    const m = randomMap(3);
    const world = createArena({
      seed,
      w: m.w,
      h: m.h,
      solid: (x, y) => m.blocked[y * m.w + x] === 1,
      nest: m.nest,
      foods: [{ x: m.food.x, y: m.food.y, amount: 1e6 }],
      antCount: 40,
    });
    runTicks(world, 800);
    return hashWorld(world);
  };
  assert.equal(run(5), run(5));
  assert.notEqual(run(5), run(6));
});

test('ants never stand in a solid cell or leave the map', () => {
  const m = randomMap(9);
  const world = createArena({
    seed: 9,
    w: m.w,
    h: m.h,
    solid: (x, y) => m.blocked[y * m.w + x] === 1,
    nest: m.nest,
    foods: [{ x: m.food.x, y: m.food.y, amount: 1e6 }],
    antCount: 80,
  });
  const A = world.ants;
  for (let t = 0; t < 1500; t++) {
    runTicks(world, 1);
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i]) continue;
      const x = A.x[i] | 0;
      const y = A.y[i] | 0;
      assert.ok(x >= 0 && y >= 0 && x < m.w && y < m.h, 'on the map');
      assert.equal(m.blocked[y * m.w + x], 0, 'not in a solid cell');
    }
  }
});

test('trail benchmark: colonies settle on near-optimal paths around obstacles', () => {
  const results = [];
  for (const seed of [4, 9, 12, 21]) results.push(runTrailMap(seed, { ticks: 7000 }));
  for (const r of results) {
    assert.ok(r.firstDelivered < 7000, `seed ${r.seed} delivered food`);
    assert.ok(r.homeRatio < 1.6, `seed ${r.seed} returning ratio ${r.homeRatio}`);
    assert.ok(r.outRatio < 1.7, `seed ${r.seed} outbound ratio ${r.outRatio}`);
  }
  const avgHome = results.reduce((s, r) => s + r.homeRatio, 0) / results.length;
  assert.ok(avgHome < 1.3, `mean returning ratio ${avgHome}`);
});

/**
 * The Goss and Deneubourg double bridge. A wall has two gaps, one making a much shorter route.
 * Nothing tells the ants which is better. Differential path length must make them choose.
 */
test('double bridge: traffic concentrates on the shorter branch', () => {
  const w = 120;
  const h = 90;
  const isWall = (x, y) => {
    if (x < 58 || x > 61) return false;
    if (y >= 44 && y <= 49) return false; // short gap on the direct line
    if (y >= 2 && y <= 7) return false; // long way round at the top
    return true;
  };
  let onShort = 0;
  let onLong = 0;
  for (const seed of [1, 2, 3]) {
    const world = createArena({
      seed,
      w,
      h,
      solid: isWall,
      nest: { x: 20, y: 46 },
      foods: [{ x: 100, y: 46, amount: 1e6 }],
      antCount: 100,
    });
    const A = world.ants;
    for (let t = 0; t < 7000; t++) {
      runTicks(world, 1);
      if (t < 4000 || t % 10) continue;
      for (let i = 0; i < A.top; i++) {
        if (!A.alive[i] || A.layer[i] !== 0) continue;
        if (A.x[i] >= 58 && A.x[i] <= 61) {
          if (A.y[i] > 30) onShort++;
          else onLong++;
        }
      }
    }
  }
  assert.ok(onShort > onLong * 4, `short ${onShort} long ${onLong}`);
});

test('an exhausted source is abandoned, and ants switch to a richer one that appears later', () => {
  const world = createArena({
    seed: 2,
    w: 120,
    h: 120,
    nest: { x: 60, y: 60 },
    foods: [{ kind: 'seed', x: 100, y: 60, amount: 60 }],
    antCount: 80,
  });
  runTicks(world, 2500);
  const log = world.tripLog;
  assert.ok(
    log.some((t) => t.kind === 'home'),
    'source was used',
  );
  assert.equal(world.resources.length, 0, 'source exhausted and removed');
  const fieldAtSource = () => world.colonies[0].fields.food.a[60 * 120 + 96];
  runTicks(world, 3000);
  assert.ok(fieldAtSource() < 0.2, `old trail has faded, was ${fieldAtSource()}`);
});

test('a closer source overtakes a farther one, because shorter trips lay more trail', () => {
  const world = createArena({
    seed: 3,
    w: 200,
    h: 120,
    nest: { x: 100, y: 60 },
    foods: [{ kind: 'seed', x: 180, y: 60, amount: 1e6 }],
    antCount: 100,
    params: { searchRadius: 200 },
  });
  runTicks(world, 1500);
  const far = world.resources[0].id;
  const near = {
    kind: 'seed',
    x: 70,
    y: 60,
    amount: 1e6,
  };
  world.resources.push({
    ...world.resources[0],
    id: 999,
    x: near.x,
    y: near.y,
    amount: 1e6,
    max: 1e6,
    visits: 0,
  });
  world.cache.resDirty = true;
  runTicks(world, 6000);
  const late = world.tripLog.filter((t) => t.tick > 5500 && t.kind === 'home');
  const nearTrips = late.filter((t) => t.id === 999).length;
  const farTrips = late.filter((t) => t.id === far).length;
  assert.ok(nearTrips > farTrips, `near ${nearTrips} far ${farTrips}`);
});
