import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {
  createField,
  deposit,
  sample,
  stepField,
  totalOf,
  washArea,
  clearField,
} from '../src/pheromone/field.js';

const SPEC = { max: 50, interval: 4 };

const depositsArb = fc.array(
  fc.record({
    x: fc.integer({ min: 0, max: 63 }),
    y: fc.integer({ min: 0, max: 63 }),
    amount: fc.double({ min: 0.01, max: 200, noNaN: true }),
  }),
  { maxLength: 40 },
);
const optsArb = fc.record({
  diff: fc.double({ min: 0, max: 0.8, noNaN: true }),
  evap: fc.double({ min: 0, max: 0.5, noNaN: true }),
  wx: fc.double({ min: -1, max: 1, noNaN: true }),
  wy: fc.double({ min: -1, max: 1, noNaN: true }),
});

test('diffusion without evaporation conserves chemical exactly when the sleep threshold is off', () => {
  const f = createField(64, 64, SPEC);
  deposit(f, 30, 30, 40);
  deposit(f, 8, 50, 30);
  const before = totalOf(f);
  for (let k = 0; k < 20; k++) stepField(f, { diff: 0.2, evap: 0, sleepEps: 0 });
  const after = totalOf(f);
  assert.ok(Math.abs(before - after) < 1e-2, `before ${before} after ${after}`);
});

test('property: stepping never creates chemical', () => {
  fc.assert(
    fc.property(depositsArb, optsArb, fc.integer({ min: 1, max: 8 }), (deps, opts, steps) => {
      const f = createField(64, 64, SPEC);
      for (const d of deps) deposit(f, d.x, d.y, d.amount);
      let prev = totalOf(f);
      for (let k = 0; k < steps; k++) {
        stepField(f, opts);
        const t = totalOf(f);
        if (t > prev + 1e-2) return false;
        prev = t;
      }
      return true;
    }),
    { numRuns: 80 },
  );
});

test('property: all values stay finite and within range, whatever the deposits', () => {
  fc.assert(
    fc.property(depositsArb, optsArb, (deps, opts) => {
      const f = createField(64, 64, SPEC);
      for (const d of deps) deposit(f, d.x, d.y, d.amount);
      for (let k = 0; k < 6; k++) stepField(f, opts);
      for (const v of f.a) {
        if (!Number.isFinite(v) || v < 0 || v > SPEC.max + 1e-3) return false;
      }
      return true;
    }),
    { numRuns: 80 },
  );
});

test('property: buffer b is all zero between steps and chemical sits only in active chunks', () => {
  fc.assert(
    fc.property(depositsArb, optsArb, (deps, opts) => {
      const f = createField(64, 64, SPEC);
      for (const d of deps) deposit(f, d.x, d.y, d.amount);
      stepField(f, opts);
      if (f.b.some((v) => v !== 0)) return false;
      for (let y = 0; y < 64; y++) {
        for (let x = 0; x < 64; x++) {
          if (f.a[y * 64 + x] > 0 && !f.active[(y >> 4) * f.cw + (x >> 4)]) return false;
        }
      }
      return true;
    }),
    { numRuns: 60 },
  );
});

test('bad deposits are ignored rather than poisoning the grid', () => {
  const f = createField(16, 16, SPEC);
  for (const bad of [NaN, Infinity, -Infinity, -5, 0]) deposit(f, 3, 3, bad);
  deposit(f, -1, 3, 5);
  deposit(f, 3, 400, 5);
  assert.equal(totalOf(f), 0);
});

test('solid cells receive nothing, and the blocked share stays at the source', () => {
  const block = new Uint8Array(64 * 64);
  for (let y = 0; y < 64; y++) block[y * 64 + 31] = 1;
  const f = createField(64, 64, SPEC);
  deposit(f, 28, 30, 40);
  const before = totalOf(f);
  for (let k = 0; k < 200; k++)
    stepField(f, { diff: 0.3, evap: 0, block, blockMask: 1, sleepEps: 0 });
  for (let y = 0; y < 64; y++) {
    assert.equal(f.a[y * 64 + 31], 0, 'wall holds no chemical');
    for (let x = 32; x < 64; x++) assert.equal(f.a[y * 64 + x], 0, 'nothing passes the wall');
  }
  assert.ok(Math.abs(totalOf(f) - before) < 1, 'nothing lost against the wall');
});

test('evaporation reaches zero and chunks go to sleep', () => {
  const f = createField(64, 64, SPEC);
  deposit(f, 10, 10, 10);
  for (let k = 0; k < 400; k++) stepField(f, { diff: 0.1, evap: 0.05 });
  assert.equal(totalOf(f), 0);
  assert.equal(
    f.active.reduce((a, b) => a + b, 0),
    0,
  );
});

test('persistence and water change evaporation in the intended directions', () => {
  const persist = new Float32Array(64 * 64).fill(1);
  const wet = new Float32Array(64 * 64);
  persist[5 * 64 + 5] = 4;
  wet[5 * 64 + 20] = 1;
  const f = createField(64, 64, SPEC);
  deposit(f, 5, 5, 10);
  deposit(f, 40, 5, 10);
  deposit(f, 20, 5, 10);
  for (let k = 0; k < 10; k++) stepField(f, { diff: 0, evap: 0.05, persist, wet });
  assert.ok(sample(f, 5, 5) > sample(f, 40, 5), 'persistent ground holds scent longer');
  assert.ok(sample(f, 40, 5) > sample(f, 20, 5), 'wet ground loses it faster');
});

test('wind moves the plume downwind', () => {
  const f = createField(64, 64, SPEC);
  deposit(f, 30, 30, 40);
  for (let k = 0; k < 30; k++) stepField(f, { diff: 0.4, evap: 0, wx: 1 });
  assert.ok(sample(f, 36, 30) > sample(f, 24, 30));
});

test('washArea only reduces chemical, and clearField empties everything', () => {
  const f = createField(32, 32, SPEC);
  deposit(f, 10, 10, 10);
  washArea(f, 10, 10, 3, 0.5);
  assert.equal(sample(f, 10, 10), 5);
  washArea(f, 10, 10, 3, 7);
  assert.ok(sample(f, 10, 10) <= 5);
  clearField(f);
  assert.equal(totalOf(f), 0);
});
