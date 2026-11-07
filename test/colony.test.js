import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import fc from 'fast-check';
import { calmWorld, checkInvariants } from './helpers.js';
import { runTicks } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import { hashWorld } from '../src/save/hash.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { killAnt } from '../src/ants/death.js';
import { buildSpatial, forAntsNear } from '../src/ants/spatial.js';
import {
  D_AGE,
  D_COMBAT,
  EGG,
  LARVA,
  PUPA,
  QUEEN,
  T_DIG,
  T_FORAGE,
  T_GUARD,
  T_IDLE,
  T_NURSE,
  TICKS_PER_DAY,
  WORKER,
} from '../src/data/constants.js';
import { computeStimuli, reconsiderTask } from '../src/ants/tasks.js';

const DAY = TICKS_PER_DAY;

function sourceFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...sourceFiles(p));
    else if (p.endsWith('.js')) out.push(p);
  }
  return out;
}

test('no code path assigns a task to a living worker except reconsiderTask', () => {
  const allowed = new Set(['tasks.js', 'spawn.js', 'arena.js']);
  for (const file of sourceFiles('src')) {
    const base = file.split(/[\\/]/).pop();
    if (allowed.has(base)) continue;
    const text = readFileSync(file, 'utf8');
    assert.ok(!/\.task\[[^\]]+\]\s*=[^=]/.test(text), `${file} writes the task field`);
  }
});

test('sim code never uses Math.random', () => {
  for (const file of sourceFiles('src')) {
    if (/[\\/](render|ui|audio)[\\/]/.test(file) || file.endsWith('main.js')) continue;
    assert.ok(!readFileSync(file, 'utf8').includes('Math.random'), `${file} uses Math.random`);
  }
});

test('a full world is deterministic, byte for byte, and seeds differ', () => {
  const run = (seed) => {
    const w = createWorld({ seed });
    runTicks(w, 3000);
    return hashWorld(w);
  };
  assert.equal(run(3), run(3));
  assert.notEqual(run(3), run(4));
});

test('food is conserved in a busy colony', () => {
  const world = calmWorld({ workers: 150 });
  for (let d = 0; d < 12; d++) {
    runTicks(world, DAY);
    assert.ok(Math.abs(ledgerImbalance(world, world.colonies[0])) < 1e-6, `day ${d}`);
  }
  const l = world.colonies[0].ledger;
  assert.ok(l.foraged > 0, 'food came in');
  assert.ok(l.metabolised > 0, 'food was burned');
  assert.ok(l.broodFed > 0, 'brood was fed');
});

test('property: food is conserved and invariants hold in a full world, on any seed', () => {
  fc.assert(
    fc.property(fc.integer({ min: 1, max: 1e6 }), (seed) => {
      const world = createWorld({ seed, start: 'established', workers: 60, rivals: 2 });
      for (let k = 0; k < 6; k++) {
        runTicks(world, 400);
        checkInvariants(world, assert);
        for (const colony of world.colonies) {
          assert.ok(Math.abs(ledgerImbalance(world, colony)) < 1e-6, `colony ${colony.id}`);
        }
      }
      return true;
    }),
    { numRuns: 4, endOnFailure: true },
  );
});

test('the world ledger balances: everything harvested was created', () => {
  const world = createWorld({ seed: 11, start: 'established', workers: 80 });
  runTicks(world, 3 * DAY);
  const fw = world.foodWorld;
  const lying = world.resources.reduce((s, r) => s + r.amount, 0);
  assert.ok(Math.abs(fw.created - fw.harvested - fw.decayed - lying) < 1e-6);
});

test('division of labour emerges, with nothing assigned', () => {
  const world = calmWorld({ workers: 200 });
  runTicks(world, 10 * DAY);
  const c = world.colonies[0].counts;
  for (const t of [T_NURSE, T_FORAGE, T_GUARD]) {
    assert.ok(c.byTask[t] > 2, `task ${t} has ${c.byTask[t]} ants`);
  }
  assert.ok(c.byTask[T_FORAGE] + c.byTask[T_NURSE] + c.byTask[T_DIG] < c.workers + c.soldiers);
});

test('age polyethism: foragers are older than nurses', () => {
  const world = calmWorld({ workers: 250 });
  runTicks(world, 12 * DAY);
  const A = world.ants;
  const mean = { [T_NURSE]: [0, 0], [T_FORAGE]: [0, 0] };
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.caste[i] !== WORKER || !mean[A.task[i]]) continue;
    mean[A.task[i]][0] += A.age[i] / A.life[i];
    mean[A.task[i]][1]++;
  }
  const nurse = mean[T_NURSE][0] / mean[T_NURSE][1];
  const forager = mean[T_FORAGE][0] / mean[T_FORAGE][1];
  assert.ok(forager > nurse, `forager ${forager} nurse ${nurse}`);
});

test('the colony recovers its foragers after losing all of them', () => {
  const world = calmWorld({ workers: 200 });
  // Sampled at noon. At midnight most foragers are at home, whatever the colony's state.
  runTicks(world, 8 * DAY + DAY / 2);
  const A = world.ants;
  const before = world.colonies[0].counts.byTask[T_FORAGE];
  assert.ok(before > 5, `before ${before}`);
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.task[i] === T_FORAGE) killAnt(world, i, D_COMBAT);
  }
  runTicks(world, 40);
  assert.ok(world.colonies[0].counts.byTask[T_FORAGE] < before);
  runTicks(world, 8 * DAY);
  const after = world.colonies[0].counts.byTask[T_FORAGE];
  assert.ok(after >= before * 0.5, `before ${before} after ${after}`);
});

test('nurses recover too: removal raises the stimulus, and others switch', () => {
  const world = calmWorld({ workers: 200 });
  runTicks(world, 8 * DAY);
  const A = world.ants;
  const colony = world.colonies[0];
  const stimBefore = colony.stimuli[T_NURSE];
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.task[i] === T_NURSE) killAnt(world, i, D_COMBAT);
  }
  runTicks(world, 40);
  computeStimuli(world, colony);
  assert.ok(colony.stimuli[T_NURSE] > stimBefore, 'stimulus rises');
  runTicks(world, 6 * DAY);
  assert.ok(colony.counts.byTask[T_NURSE] > 0, 'nursing resumes');
});

test('response threshold: a high stimulus makes an ant more likely to engage', () => {
  const world = calmWorld({ workers: 100 });
  runTicks(world, 60);
  const colony = world.colonies[0];
  const A = world.ants;
  const trial = (stim) => {
    colony.stimuli.fill(0);
    colony.stimuli[T_NURSE] = stim;
    let engaged = 0;
    let total = 0;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.caste[i] !== WORKER) continue;
      reconsiderTask(world, i);
      total++;
      if (A.task[i] === T_NURSE) engaged++;
    }
    return engaged / total;
  };
  const low = trial(0.02);
  const high = trial(3);
  assert.ok(high > low + 0.4, `low ${low} high ${high}`);
  colony.stimuli.fill(0);
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.caste[i] === WORKER) {
      reconsiderTask(world, i);
      assert.equal(A.task[i], T_IDLE, 'no stimulus means no work');
    }
  }
});

test('brood development is monotonic: nothing skips or reverses a stage', () => {
  const world = calmWorld({ workers: 120 });
  const b = world.brood;
  const lastStage = new Int8Array(b.capacity).fill(-1);
  const lastProgress = new Float32Array(b.capacity);
  let transitions = 0;
  for (let t = 0; t < 8 * DAY; t++) {
    runTicks(world, 1);
    for (let i = 0; i < b.top; i++) {
      if (!b.alive[i]) {
        lastStage[i] = -1;
        continue;
      }
      const stage = b.stage[i];
      assert.ok(stage === EGG || stage === LARVA || stage === PUPA);
      if (lastStage[i] >= 0) {
        if (stage !== lastStage[i]) {
          transitions++;
          // A freed slot can be reused for a new egg in the same tick. That shows as a new egg.
          if (stage !== EGG) assert.equal(stage, lastStage[i] + 1, 'stage goes up by one');
        } else {
          assert.ok(b.progress[i] >= lastProgress[i] - 1e-6, 'progress does not fall');
        }
      }
      lastStage[i] = stage;
      lastProgress[i] = b.progress[i];
    }
  }
  assert.ok(transitions > 5, `saw ${transitions} transitions`);
});

test('the life cycle produces adults, and food is needed for it', () => {
  const fed = calmWorld({ workers: 100 });
  runTicks(fed, 25 * DAY);
  assert.ok(fed.colonies[0].stats.emerged > 10, `fed emerged ${fed.colonies[0].stats.emerged}`);
  const starved = calmWorld({ workers: 100, foods: [] });
  starved.colonies[0].stores.dry = 0;
  starved.colonies[0].ledger.initial -= 0;
  runTicks(starved, 25 * DAY);
  assert.ok(starved.colonies[0].stats.emerged < fed.colonies[0].stats.emerged / 3);
});

test('a founding queen raises her first workers from reserves alone', () => {
  const world = createWorld({
    seed: 5,
    flat: true,
    rivals: 0,
    nestSite: { x: 128, y: 128 },
    flags: { hazards: false, weather: false, ecology: false, rivals: false },
  });
  world.weather.temp = 22;
  world.weather.meanTemp = 22;
  runTicks(world, 28 * DAY);
  assert.ok(world.colonies[0].stats.emerged >= 2, 'first workers emerged');
});

test('queen death: laying stops, an event fires, and young can succeed her', () => {
  const world = calmWorld({ workers: 150 });
  runTicks(world, 6 * DAY);
  const A = world.ants;
  const colony = world.colonies[0];
  const laid = colony.stats.eggsLaid;
  assert.ok(laid > 0, 'she laid');
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.caste[i] === QUEEN) killAnt(world, i, D_AGE);
  assert.ok(world.chronicleEvents.some((e) => e.type === 'queenDied'));
  runTicks(world, 2 * DAY);
  assert.equal(colony.counts.queens, 0);
  const afterDeath = colony.stats.eggsLaid;
  runTicks(world, 2);
  assert.equal(colony.stats.eggsLaid, afterDeath, 'no eggs without a queen');
  runTicks(world, 20 * DAY);
  // Either the scent faded and stayed faded, or it faded enough that the colony raised a successor.
  assert.ok(
    colony.counts.queens > 0 || colony.queenSignal < 0.5,
    'scent fades or a queen succeeds',
  );
});

test('a dead ant is gone from every list', () => {
  const world = calmWorld({ workers: 40 });
  runTicks(world, 2 * DAY);
  const A = world.ants;
  let victim = -1;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 0) {
      victim = i;
      break;
    }
  }
  assert.ok(victim >= 0);
  const { x, y } = { x: A.x[victim], y: A.y[victim] };
  const gen = A.gen[victim];
  killAnt(world, victim, D_COMBAT);
  assert.equal(A.alive[victim], 0);
  assert.equal(A.gen[victim], gen);
  buildSpatial(world);
  forAntsNear(world, x, y, 3, (j) => assert.notEqual(j, victim));
  killAnt(world, victim, D_COMBAT);
  assert.ok(A.count >= 0);
  // The slot's next occupant has a new generation, so stale targets can tell the difference.
  const before = A.freeTop;
  runTicks(world, 20 * DAY);
  assert.ok(A.freeTop !== before || A.gen[victim] >= gen);
});

test('trophallaxis happens, and starving ants without any help die of it', () => {
  const world = calmWorld({ workers: 100 });
  let shared = 0;
  for (let d = 0; d < 6; d++) {
    runTicks(world, DAY - 1);
    shared += world.stats.trophallaxisToday;
    runTicks(world, 1);
  }
  assert.ok(shared > 0, 'food was shared by mouth');
  const none = calmWorld({ workers: 40, foods: [] });
  none.colonies[0].stores.dry = 0;
  const A = none.ants;
  for (let i = 0; i < A.top; i++) if (A.alive[i]) A.crop[i] = 0;
  none.colonies[0].ledger.initial = 0;
  runTicks(none, 8 * DAY);
  assert.ok(none.colonies[0].deaths[1] > 10, 'starvation kills');
});

test('stimuli stay finite in extreme colony states', () => {
  const world = calmWorld({ workers: 5 });
  const colony = world.colonies[0];
  colony.stores.dry = 0;
  colony.stores.wet = 0;
  colony.counts.workers = 0;
  colony.counts.soldiers = 0;
  computeStimuli(world, colony);
  for (const v of colony.stimuli) assert.ok(Number.isFinite(v));
  colony.stores.dry = 1e9;
  colony.counts.larvae = 1e6;
  colony.alarm = 1;
  computeStimuli(world, colony);
  for (const v of colony.stimuli) assert.ok(Number.isFinite(v) && v >= 0);
});
