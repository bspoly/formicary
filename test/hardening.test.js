// Extreme settings, odd combinations, and things that should never be able to break the world.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { TUNABLES, defaultParams } from '../src/data/tunables.js';
import { createWorld } from '../src/sim/world.js';
import { runTicks } from '../src/sim/step.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { cloneWorld, serialiseWorld } from '../src/save/save.js';
import { checkInvariants } from './helpers.js';

const settings = (pick) => Object.fromEntries(TUNABLES.map((t) => [t.key, pick(t)]));

function run(params, seed = 3, ticks = 700, start = 'established') {
  const world = createWorld({ seed, start, workers: 50, rivals: 2, params });
  for (let k = 0; k < 4; k++) {
    runTicks(world, ticks / 4);
    checkInvariants(world, assert);
    for (const c of world.colonies) {
      assert.ok(Math.abs(ledgerImbalance(world, c)) < 1e-5, `ledger of colony ${c.id}`);
    }
  }
  return world;
}

test('every tunable at its minimum at once', () => {
  run(settings((t) => t.min));
});

test('every tunable at its maximum at once', () => {
  run(settings((t) => t.max));
});

test('each tunable alone at each extreme keeps the invariants', () => {
  for (const t of TUNABLES) {
    run({ [t.key]: t.min }, 5, 160);
    run({ [t.key]: t.max }, 5, 160);
  }
});

test('property: any mix of tunables keeps the invariants', () => {
  const arb = fc.record(
    Object.fromEntries(
      TUNABLES.map((t) => [t.key, fc.double({ min: t.min, max: t.max, noNaN: true })]),
    ),
  );
  fc.assert(
    fc.property(arb, fc.integer({ min: 1, max: 1e6 }), (params, seed) => {
      run(params, seed, 240);
      return true;
    }),
    { numRuns: 10, endOnFailure: true },
  );
});

test('bad parameter values fall back to the default rather than reaching the sim', () => {
  const p = defaultParams({
    antSpeed: NaN,
    metabolism: Infinity,
    eggRate: 'lots',
    turnNoise: 1e9,
    digRate: -5,
  });
  const t = Object.fromEntries(TUNABLES.map((x) => [x.key, x]));
  assert.equal(p.antSpeed, t.antSpeed.def);
  assert.equal(p.metabolism, t.metabolism.def);
  assert.equal(p.eggRate, t.eggRate.def);
  assert.equal(p.turnNoise, t.turnNoise.max);
  assert.equal(p.digRate, t.digRate.min);
});

test('a world with no food, no queen and no ants just stays quiet', () => {
  const world = createWorld({ seed: 2, rivals: 0, flat: true, nestSite: { x: 128, y: 128 } });
  const A = world.ants;
  for (let i = 0; i < A.top; i++) A.alive[i] && (A.health[i] = 0.0001);
  world.colonies[0].stores.dry = 0;
  world.colonies[0].ledger.initial = world.colonies[0].ledger.initial - 18;
  runTicks(world, 12000);
  checkInvariants(world, assert);
  assert.equal(world.colonies[0].counts.queens, 0);
});

test('the ant pool can fill completely without anything breaking', () => {
  const world = createWorld({
    seed: 4,
    start: 'established',
    workers: 200,
    rivals: 1,
    capacity: 260,
    params: { eggRate: 60, resourceAbundance: 4, workerLifespan: 300 },
    flags: { hazards: false },
  });
  runTicks(world, 30 * 600);
  checkInvariants(world, assert);
  assert.ok(world.ants.count <= 260);
});

test('repeated branching stays bounded in size and sharing nothing', () => {
  let world = createWorld({ seed: 8, start: 'established', workers: 40 });
  runTicks(world, 500);
  const size = serialiseWorld(world).length;
  for (let k = 0; k < 6; k++) {
    world = cloneWorld(world);
    runTicks(world, 20);
  }
  checkInvariants(world, assert);
  assert.ok(serialiseWorld(world).length < size * 1.3);
});

test('heavy weather does not break the water map or anyone standing in it', () => {
  const world = createWorld({
    seed: 6,
    start: 'established',
    workers: 120,
    params: { rainFrequency: 4, floodRate: 1.5 },
  });
  world.weather.accum = 2.6;
  for (let k = 0; k < 6; k++) {
    world.weather.rainTarget = 1;
    world.weather.rain = 1;
    world.weather.accum = 2.6;
    runTicks(world, 300);
    checkInvariants(world, assert);
  }
  const nest = world.colonies[0].nest;
  for (let i = 0; i < nest.water.length; i++) {
    assert.ok(Number.isFinite(nest.water[i]) && nest.water[i] >= 0 && nest.water[i] <= 1.001);
  }
});
