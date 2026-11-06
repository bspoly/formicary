import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createWorld } from '../src/sim/world.js';
import { runTicks } from '../src/sim/step.js';
import { hashWorld } from '../src/save/hash.js';
import { calmWorld } from './helpers.js';
import { TEMPLATE_KEYS, describe } from '../src/chronicle/prose.js';
import { scoreEntries } from '../tools/lib/varietyscore.js';
import { D_AGE, QUEEN, TICKS_PER_DAY } from '../src/data/constants.js';
import { killAnt } from '../src/ants/death.js';
import { spawnHazard } from '../src/surface/hazards.js';
import { buildSpatial } from '../src/ants/spatial.js';

const DAY = TICKS_PER_DAY;

test('every template fills without leaving a placeholder or an undefined', () => {
  const world = createWorld({ seed: 1, rivals: 0 });
  const data = {
    kind: 'seeds',
    dir: 'east',
    dist: 40,
    loads: 12,
    days: 3,
    pop: 200,
    food: 50,
    name: 'spider',
    kills: 4,
    infected: 9,
    cause: 'old age',
    generation: 2,
    depth: 22,
    deaths: 3,
    how: 'raid',
    lost: 5,
    flew: 11,
    carriers: 6,
    herd: 14,
    title: 'First light',
    n: 100,
    season: 'Spring',
    from: 100,
    to: 60,
    income: 50,
  };
  for (const key of TEMPLATE_KEYS) {
    for (let k = 0; k < 12; k++) {
      const text = describe(world, key, { ...data });
      assert.ok(text.length > 0, key);
      assert.ok(!/[{}]|undefined|NaN|null/.test(text), `${key}: ${text}`);
    }
  }
});

test('no em dashes anywhere in the prose, as the style rules require', () => {
  for (const file of [
    'src/chronicle/prose.js',
    'src/data/campaign.js',
    'src/data/hazards.js',
    'src/data/species.js',
    'src/ui/onboarding.js',
  ]) {
    assert.ok(!readFileSync(file, 'utf8').includes('—'), file);
  }
});

test('the chronicle uses its own RNG: reading it can never change the colony', () => {
  const run = (chronicle) => {
    const w = createWorld({ seed: 6, flags: { chronicle } });
    runTicks(w, 2500);
    return { hash: w.rng.s.join(), pop: w.colonies[0].counts.workers, tick: w.tick };
  };
  const a = run(true);
  const b = run(false);
  assert.deepEqual(a, b, 'same sim with or without a diary');
});

test('it notices things, and tells them in sentences with the right facts', () => {
  const world = calmWorld({ workers: 120, flags: { hazards: true } });
  runTicks(world, 2 * DAY);
  buildSpatial(world);
  const A = world.ants;
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.caste[i] === QUEEN) killAnt(world, i, D_AGE);
  runTicks(world, 1);
  const hit = world.chronicle.entries.find((e) => e.key === 'queenDied');
  assert.ok(hit && hit.text.includes('old age'), 'queen death with cause');
  const spider = spawnHazard(world, 'spider', 146, 128);
  spider.kills = 11;
  spider.until = world.tick + 1;
  runTicks(world, 3);
  const told = world.chronicle.entries.find((e) => e.key.startsWith('hazard'));
  assert.ok(told, 'predator story');
  assert.match(told.text, /spider/);
  assert.ok(/\b(1[1-9]|[2-9]\d)\b/.test(told.text), `kills are reported: ${told.text}`);
  assert.ok(world.chronicle.seen['hazard-spider'], 'it went into the encyclopedia');
});

test('a full run has a varied diary', () => {
  const world = createWorld({ seed: 12 });
  runTicks(world, 45 * DAY);
  const entries = world.chronicle.entries.map((e) => e.text);
  assert.ok(entries.length > 15, `${entries.length} entries`);
  const score = scoreEntries(entries);
  assert.ok(score.uniqueShare > 0.8, `unique ${score.uniqueShare}`);
  assert.ok(score.topOpenerShare < 0.25, `opener share ${score.topOpenerShare}`);
});

test('the chronicle is deterministic as well', () => {
  const run = () => {
    const w = createWorld({ seed: 5 });
    runTicks(w, 4000);
    return { text: w.chronicle.entries.map((e) => e.text).join('|'), hash: hashWorld(w) };
  };
  assert.deepEqual(run(), run());
});
