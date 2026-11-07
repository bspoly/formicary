import test from 'node:test';
import assert from 'node:assert/strict';
import { createArena } from '../src/sim/arena.js';
import { runTicks } from '../src/sim/step.js';
import { chooseDeparture, reportSite } from '../src/ants/recruitment.js';
import { senseAlong } from '../src/ants/move.js';
import { addResource } from '../src/surface/resources.js';
import { deposit } from '../src/pheromone/field.js';
import { setTerrain } from '../src/surface/surface.js';
import { TR_STONE } from '../src/data/constants.js';

const arena = (over = {}) =>
  createArena({ seed: 3, w: 200, h: 120, nest: { x: 100, y: 60 }, antCount: 10, ...over });

test('scent does not pass through rock', () => {
  const world = arena();
  const s = world.surface;
  const f = world.colonies[0].fields.food;
  deposit(f, 105, 60, 20);
  assert.ok(senseAlong(f.a, s.block, s.w, s.h, 100, 60, 0, 5) > 0, 'readable in the open');
  for (let y = 50; y < 70; y++) setTerrain(s, y * s.w + 103, TR_STONE);
  assert.equal(senseAlong(f.a, s.block, s.w, s.h, 100, 60, 0, 5), 0, 'not through a wall');
});

test('an ant adopts a site it hears is better, and keeps one that is better than what it hears', () => {
  const world = arena();
  const colony = world.colonies[0];
  const A = world.ants;
  A.noise[0] = 0; // never explores
  A.memX[0] = 150;
  A.memY[0] = 60;
  A.memQ[0] = 1;
  A.memV[0] = 0.01;
  colony.reports = [{ x: 70, y: 60, q: 1, v: 0.05, t: world.tick }];
  for (let k = 0; k < 40 && A.memX[0] !== 70; k++) chooseDeparture(world, 0, colony);
  assert.equal(A.memX[0], 70, 'switched to the better site');
  assert.ok(Math.abs(A.memV[0] - 0.05) < 1e-6);

  colony.reports = [{ x: 150, y: 60, q: 1, v: 0.001, t: world.tick }];
  for (let k = 0; k < 40; k++) chooseDeparture(world, 0, colony);
  assert.equal(A.memX[0], 70, 'a worse report changes nothing');
});

test('stale news is ignored', () => {
  const world = arena();
  const colony = world.colonies[0];
  const A = world.ants;
  A.noise[0] = 0;
  A.memQ[0] = 0;
  colony.reports = [{ x: 70, y: 60, q: 1, v: 0.5, t: 0 }];
  world.tick = 100000;
  for (let k = 0; k < 40; k++) chooseDeparture(world, 0, colony);
  assert.equal(A.memQ[0], 0);
});

test('reports value a short trip over a long one, and richer food over poorer', () => {
  const world = arena();
  const colony = world.colonies[0];
  const A = world.ants;
  const value = (q, len) => {
    A.loadQ[0] = q;
    A.tripLen[0] = len;
    A.memQ[0] = q;
    reportSite(world, 0, colony);
    return A.memV[0];
  };
  assert.ok(value(1, 30) > value(1, 90), 'nearer is better');
  assert.ok(value(2, 50) > value(0.5, 50), 'richer is better');
  for (let k = 0; k < 60; k++) value(1, 50);
  assert.ok(colony.reports.length <= 16, 'the report list stays bounded');
});

test('a colony leaves a far source for a nearer one that appears later', () => {
  const world = createArena({
    seed: 3,
    w: 200,
    h: 120,
    nest: { x: 100, y: 60 },
    foods: [{ kind: 'seed', x: 180, y: 60, amount: 1e6 }],
    antCount: 100,
    params: { searchRadius: 200 },
  });
  runTicks(world, 2000);
  const near = addResource(world, 'seed', 70, 60, 1e6);
  runTicks(world, 5000);
  const late = world.tripLog.filter((t) => t.tick > 5500 && t.kind === 'home');
  const share = late.filter((t) => t.id === near.id).length / Math.max(1, late.length);
  assert.ok(share > 0.6, `near share ${share}`);
});

test('a colony prefers the richer of two sources at the same distance', () => {
  const world = createArena({
    seed: 2,
    w: 200,
    h: 120,
    nest: { x: 100, y: 60 },
    foods: [
      { kind: 'seed', x: 50, y: 60, amount: 1e6 },
      { kind: 'seed', x: 150, y: 60, amount: 1e6 },
    ],
    antCount: 100,
  });
  const [poor, rich] = world.resources;
  poor.quality = 0.4;
  rich.quality = 2;
  runTicks(world, 6000);
  const late = world.tripLog.filter((t) => t.tick > 4000 && t.kind === 'home');
  const share = late.filter((t) => t.id === rich.id).length / Math.max(1, late.length);
  assert.ok(share > 0.65, `rich share ${share}`);
});

test('explorers exist: a colony locked on one trail still finds something new', () => {
  const world = createArena({
    seed: 9,
    w: 200,
    h: 120,
    nest: { x: 100, y: 60 },
    foods: [{ kind: 'seed', x: 150, y: 60, amount: 1e6 }],
    antCount: 80,
  });
  runTicks(world, 2500);
  const other = addResource(world, 'seed', 60, 90, 1e6);
  runTicks(world, 7000);
  assert.ok(other.visits > 0, 'the new source was found');
});

test('lanes: outbound ants travel further from the centre of a busy trail than returning ants', () => {
  const world = createArena({
    seed: 6,
    w: 160,
    h: 80,
    nest: { x: 20, y: 40 },
    foods: [{ x: 140, y: 40, amount: 1e7 }],
    antCount: 260,
  });
  runTicks(world, 4000);
  const A = world.ants;
  let outSum = 0;
  let outN = 0;
  let inSum = 0;
  let inN = 0;
  for (let t = 0; t < 1500; t += 10) {
    runTicks(world, 10);
    let c = 0;
    let cn = 0;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === 0 && A.x[i] > 55 && A.x[i] < 105 && A.load[i] > 0) {
        c += A.y[i];
        cn++;
      }
    }
    if (!cn) continue;
    c /= cn;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== 0 || A.x[i] <= 55 || A.x[i] >= 105) continue;
      const d = Math.abs(A.y[i] - c);
      if (d > 14) continue;
      if (A.load[i] > 0) {
        inSum += d;
        inN++;
      } else {
        outSum += d;
        outN++;
      }
    }
  }
  assert.ok(outN > 0 && inN > 0);
  assert.ok(
    outSum / outN > (inSum / inN) * 1.1,
    `outbound ${outSum / outN}, returning ${inSum / inN}`,
  );
});
