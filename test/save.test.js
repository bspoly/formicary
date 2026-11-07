import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { cloneWorld, deserialiseWorld, serialiseWorld, upgradeWorld } from '../src/save/save.js';
import { hashWorld } from '../src/save/hash.js';
import { createWorld } from '../src/sim/world.js';
import { runTicks } from '../src/sim/step.js';
import { createScenarioWorld, stepCampaign } from '../src/player/campaign.js';
import { ACHIEVEMENTS, SCENARIOS, scenarioOutcome } from '../src/data/campaign.js';
import { TICKS_PER_DAY } from '../src/data/constants.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { issue } from '../src/player/commands.js';
import { checkInvariants } from './helpers.js';

const busy = () => {
  const w = createWorld({ seed: 21, start: 'established', workers: 70, rivals: 2 });
  runTicks(w, 900);
  return w;
};

test('a round trip restores the world, byte for byte', () => {
  const a = busy();
  const b = deserialiseWorld(serialiseWorld(a));
  assert.equal(hashWorld(stripSpecies(b)), hashWorld(stripSpecies(a)));
});

function stripSpecies(w) {
  // Species tables are rebuilt on load, from the id. They are static data rather than state.
  const copy = { ...w, colonies: w.colonies.map((c) => ({ ...c, species: null })) };
  return copy;
}

test('a loaded world continues exactly as the original would have', () => {
  const a = busy();
  const b = deserialiseWorld(serialiseWorld(a));
  runTicks(a, 700);
  runTicks(b, 700);
  assert.equal(hashWorld(stripSpecies(b)), hashWorld(stripSpecies(a)));
});

test('a loaded world continues exactly, wherever the save happens to fall', () => {
  // Regression: a group carry or a stale nest map at the moment of saving made the copy drift at once.
  for (const [seed, at] of [
    [21, 900],
    [5, 1711],
    [9, 2400],
    [33, 3107],
  ]) {
    const a = createWorld({ seed, start: 'established', workers: 70, rivals: 2 });
    runTicks(a, at);
    const b = deserialiseWorld(serialiseWorld(a));
    runTicks(a, 300);
    runTicks(b, 300);
    assert.equal(hashWorld(stripSpecies(b)), hashWorld(stripSpecies(a)), `seed ${seed} at ${at}`);
  }
});

test('a save taken while ants follow paint continues exactly', () => {
  const a = busy();
  const door = a.colonies[0].entrances[0];
  for (let k = 1; k <= 20; k++) {
    issue(a, { type: 'paint', field: 'attract', x: door.x + k * 3, y: door.y, r: 2, amount: 3 });
  }
  runTicks(a, 400);
  assert.ok(
    a.ants.brush.some((v) => v > 0),
    'some ants have made up their minds about the paint',
  );
  const b = deserialiseWorld(serialiseWorld(a));
  runTicks(a, 400);
  runTicks(b, 400);
  assert.equal(hashWorld(stripSpecies(b)), hashWorld(stripSpecies(a)));
});

test('a save from before an ant array existed loads with that array in its starting state', () => {
  const w = deserialiseWorld(serialiseWorld(busy()));
  delete w.ants.brush;
  upgradeWorld(w);
  assert.ok(w.ants.brush instanceof Uint8Array);
  assert.equal(w.ants.brush.length, w.ants.capacity);
  assert.ok(w.ants.brush.every((v) => v === 0));
  runTicks(w, 200);
});

test('saves are compact, because empty chemistry is mostly zeros', () => {
  const text = serialiseWorld(busy());
  assert.ok(text.length < 8e6, `${(text.length / 1e6).toFixed(1)} MB`);
});

test('a branch shares nothing with its parent, and the two can diverge', () => {
  const a = busy();
  const b = cloneWorld(a);
  issue(b, { type: 'placeFood', kind: 'seed', x: 100, y: 100, amount: 100 });
  runTicks(a, 300);
  runTicks(b, 300);
  assert.notEqual(hashWorld(stripSpecies(a)), hashWorld(stripSpecies(b)));
  a.ants.x[0] = 1;
  b.ants.x[0] = 2;
  assert.notEqual(a.ants.x[0], b.ants.x[0]);
  a.colonies[0].stores.dry = 12345;
  assert.notEqual(b.colonies[0].stores.dry, 12345);
});

test('repeated branching does not grow the save without limit', () => {
  let w = busy();
  const first = serialiseWorld(w).length;
  for (let k = 0; k < 4; k++) w = cloneWorld(w);
  assert.ok(serialiseWorld(w).length < first * 1.05);
});

const refuse = (text, why) => assert.throws(() => deserialiseWorld(text), undefined, why);

test('garbage and truncated saves are refused with an error', () => {
  const good = serialiseWorld(busy());
  for (const bad of [
    '',
    'hello',
    '{}',
    'null',
    '[]',
    '{"magic":"FORMICARY"}',
    good.slice(0, 2000),
    good.slice(0, -5),
  ]) {
    refuse(bad, bad.slice(0, 20));
  }
  const outer = JSON.parse(good);
  refuse(JSON.stringify({ ...outer, version: 999 }), 'future version');
  refuse(JSON.stringify({ ...outer, magic: 'NOPE' }), 'wrong magic');
  refuse(JSON.stringify({ ...outer, checksum: 1 }), 'bad checksum');
});

/** Rebuilds a save with a valid checksum around a tampered body, as a hand-edited file would be. */
function tamper(good, edit) {
  const outer = JSON.parse(good);
  const body = JSON.parse(outer.body);
  edit(body);
  const text = JSON.stringify(body);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return JSON.stringify({ ...outer, body: text, checksum: h >>> 0 });
}

test('a tampered save with a valid checksum is still refused', () => {
  const good = serialiseWorld(busy());
  const edits = [
    (b) => delete b.surface,
    (b) => delete b.ants,
    (b) => (b.tick = -5),
    (b) => (b.colonies = []),
    (b) => (b.surface.w = 3),
    (b) => (b.colonies[0].speciesId = 'dragon'),
    (b) => (b.colonies[0].stores = { dry: 'lots', wet: null }),
    (b) => (b.ants.x = { $t: 'Float32Array', n: 3, d: 'AAAA' }),
    (b) => (b.ants.x = { $t: 'Evil', n: 3, d: 'AAAA' }),
    (b) => (b.params.antSpeed = 'fast'),
    (b) => (b.rng = null),
    (b) => (b.resources = 'none'),
    (b) => b.resources.push({ x: NaN, y: 2, amount: 1 }),
  ];
  for (const e of edits) refuse(tamper(good, e), String(e));
});

test('a save cannot poison the object prototype', () => {
  const good = serialiseWorld(busy());
  const text = tamper(good, (b) => {
    b.params.__proto__x = 1;
  });
  const outer = JSON.parse(text);
  outer.body = outer.body.replace('"__proto__x":1', '"__proto__":{"polluted":true}');
  let h = 0x811c9dc5;
  for (let i = 0; i < outer.body.length; i++) h = Math.imul(h ^ outer.body.charCodeAt(i), 16777619);
  outer.checksum = h >>> 0;
  try {
    deserialiseWorld(JSON.stringify(outer));
  } catch (e) {
    assert.ok(e instanceof Error);
  }
  assert.equal({}.polluted, undefined);
});

test('fuzz: random corruption of a save is either refused or loads into a world that runs', () => {
  const good = serialiseWorld(
    createWorld({ seed: 3, rivals: 1, start: 'established', workers: 20 }),
  );
  const outer = JSON.parse(good);
  fc.assert(
    fc.property(
      fc.array(
        fc.tuple(
          fc.integer({ min: 0, max: outer.body.length - 1 }),
          fc.integer({ min: 32, max: 126 }),
        ),
        { minLength: 1, maxLength: 8 },
      ),
      (mutations) => {
        const chars = outer.body.split('');
        for (const [pos, code] of mutations) chars[pos] = String.fromCharCode(code);
        const body = chars.join('');
        let h = 0x811c9dc5;
        for (let i = 0; i < body.length; i++) h = Math.imul(h ^ body.charCodeAt(i), 16777619);
        let world;
        try {
          world = deserialiseWorld(JSON.stringify({ ...outer, body, checksum: h >>> 0 }));
        } catch (e) {
          assert.ok(e instanceof Error);
          return true;
        }
        runTicks(world, 40);
        return true;
      },
    ),
    { numRuns: 12, endOnFailure: true },
  );
});

for (const sc of SCENARIOS) {
  test(`scenario '${sc.id}' sets up, runs, and has sensible goals`, () => {
    const w = createScenarioWorld(sc.id, 5);
    assert.equal(w.scenario.id, sc.id);
    assert.equal(sc.win(w), false, 'not already won');
    assert.equal(sc.lose(w), false, 'not already lost');
    runTicks(w, 700);
    checkInvariants(w, assert);
    assert.ok(['playing', 'won', 'lost'].includes(w.scenario.status));
  });
}

test('winning and losing are detected', () => {
  const w = createScenarioWorld('foundress', 2);
  w.colonies[0].counts.workers = 90;
  w.tick = 120 * 3;
  stepCampaign(w);
  assert.equal(w.scenario.status, 'won');
  const l = createScenarioWorld('foundress', 2);
  l.colonies[0].counts.queens = 0;
  l.colonies[0].counts.workers = 0;
  l.colonies[0].counts.soldiers = 0;
  l.tick = 120 * 3;
  stepCampaign(l);
  assert.equal(l.scenario.status, 'lost');
});

test('every scenario has a deadline, live progress and a hint', () => {
  for (const sc of SCENARIOS) {
    const w = createScenarioWorld(sc.id, 3);
    assert.ok(Number.isInteger(sc.deadline) && sc.deadline > 0, sc.id);
    assert.ok(sc.progress(w).length > 0, sc.id);
    assert.ok(sc.hint.length > 20, sc.id);
    assert.ok(!/—/.test(sc.hint + sc.goal + sc.blurb), 'no em dashes in game text');
  }
});

test('a scenario is lost when time runs out, and not a moment before', () => {
  const sc = SCENARIOS.find((s) => s.id === 'foundress');
  const w = createScenarioWorld('foundress', 2);
  w.tick = sc.deadline * TICKS_PER_DAY;
  w.colonies[0].counts.workers = 90;
  assert.equal(scenarioOutcome(sc, w), 'won', 'on the last day still counts');
  w.colonies[0].counts.workers = 10;
  assert.equal(scenarioOutcome(sc, w), null, 'and is not over until it is over');
  w.tick = (sc.deadline + 1) * TICKS_PER_DAY;
  assert.equal(scenarioOutcome(sc, w), 'lost');
  w.colonies[0].counts.workers = 90;
  assert.equal(scenarioOutcome(sc, w), 'lost', 'and meeting the goal late does not count');
});

test('a game carries on after its scenario ends', () => {
  const w = createScenarioWorld('foundress', 2);
  w.tick = 61 * TICKS_PER_DAY;
  stepCampaign(w);
  assert.equal(w.scenario.status, 'lost');
  assert.ok(w.scenario.endTick > 0);
  runTicks(w, 240);
  assert.equal(w.scenario.status, 'lost', 'a loss stays a loss');
  checkInvariants(w, assert);
});

test('free food is for the sandbox, not for scenarios', () => {
  const w = createScenarioWorld('winter', 2);
  const before = w.resources.length;
  issue(w, { type: 'placeFood', kind: 'seed', x: 100, y: 100, amount: 200 });
  runTicks(w, 1);
  assert.ok(w.resources.length <= before, 'nothing was placed');
  const sandbox = createWorld({ seed: 2, rivals: 0 });
  const had = sandbox.resources.length;
  issue(sandbox, { type: 'placeFood', kind: 'seed', x: 100, y: 100, amount: 200 });
  runTicks(sandbox, 1);
  assert.ok(sandbox.resources.length > had, 'and is still there in the sandbox');
});

test('a thin larder is recorded, so the food ledger still balances', () => {
  const w = createScenarioWorld('winter', 4);
  const c = w.colonies[0];
  assert.ok(c.stores.dry <= 40, `the larder holds ${c.stores.dry}`);
  assert.ok(Math.abs(ledgerImbalance(w, c)) < 1e-3);
});

test('achievements unlock from behaviour, only once, and all have text', () => {
  const w = createWorld({ seed: 2, start: 'established', workers: 120, rivals: 0 });
  w.colonies[0].counts.workers = 150;
  w.tick = 120;
  stepCampaign(w);
  assert.ok(w.achievements.hundred, 'a hundred workers');
  const first = w.achievements.hundred;
  w.tick = 240;
  stepCampaign(w);
  assert.equal(w.achievements.hundred, first);
  assert.ok(!w.achievements.twentyK);
  const ids = new Set();
  for (const a of ACHIEVEMENTS) {
    assert.ok(a.title && a.text && !ids.has(a.id));
    ids.add(a.id);
  }
});
