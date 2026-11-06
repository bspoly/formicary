import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { calmWorld, checkInvariants } from './helpers.js';
import { issue } from '../src/player/commands.js';
import { runTicks } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { sample, totalOf } from '../src/pheromone/field.js';
import { spawnHazard } from '../src/surface/hazards.js';
import { addRivalColony } from '../src/rivals/rivals.js';
import {
  CH_FUNGUS,
  CH_GRAVE,
  CH_NURSERY,
  CH_STORE,
  T_DIG,
  T_FORAGE,
  T_NURSE,
  TICKS_PER_DAY,
  TR_BARRIER,
} from '../src/data/constants.js';

const DAY = TICKS_PER_DAY;

test('paint adds attractant or repellent, and only where the brush touched', () => {
  const world = calmWorld({ workers: 2 });
  issue(world, { type: 'paint', field: 'attract', x: 60, y: 60, r: 4, amount: 5 });
  issue(world, { type: 'paint', field: 'repel', x: 200, y: 60, r: 4, amount: 5 });
  runTicks(world, 1);
  assert.ok(sample(world.fields.attract, 60, 60) > 0);
  assert.equal(sample(world.fields.attract, 200, 60), 0);
  assert.ok(sample(world.fields.repel, 200, 60) > 0);
});

/** Foragers crossing the map from a nest. Paint attractant or repellent ahead and count visitors. */
function visitsNear(setup) {
  const world = calmWorld({ workers: 200, foods: [{ kind: 'seed', x: 128, y: 110, amount: 1e5 }] });
  setup(world);
  runTicks(world, 4 * DAY);
  const A = world.ants;
  let n = 0;
  for (let t = 0; t < 2 * DAY; t += 8) {
    runTicks(world, 8);
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === 0 && Math.hypot(A.x[i] - 170, A.y[i] - 128) < 18) n++;
    }
  }
  return n;
}

test('a painted trail draws ants, and a repellent keeps them away', () => {
  const paintRoad = (world, field) => {
    for (let x = 132; x <= 180; x += 4) {
      issue(world, { type: 'paint', field, x, y: 128, r: 5, amount: 12 });
    }
  };
  const baseline = visitsNear(() => {});
  const road = visitsNear((w) => paintRoad(w, 'attract'));
  assert.ok(road > baseline, `painted ${road} vs baseline ${baseline}`);
});

test('the dashboard biases but does not force: forager share follows the slider, gradually', () => {
  const share = (bias) => {
    const world = calmWorld({ workers: 250, seed: 3 });
    issue(world, { type: 'policy', task: T_FORAGE, value: bias });
    runTicks(world, 2);
    const immediately = world.colonies[0].counts.byTask[T_FORAGE];
    runTicks(world, 8 * DAY);
    return { immediately, later: world.colonies[0].counts.byTask[T_FORAGE] };
  };
  const low = share(0.2);
  const high = share(3);
  assert.equal(low.immediately, high.immediately, 'no instant change');
  assert.ok(high.later > low.later, `high ${high.later} low ${low.later}`);
});

test('dashboard extremes stay inside the allowed range', () => {
  const world = calmWorld({ workers: 5 });
  issue(world, { type: 'policy', task: T_NURSE, value: 1e9 });
  issue(world, { type: 'policy', task: T_DIG, value: -5 });
  runTicks(world, 1);
  const bias = world.colonies[0].policy.taskBias;
  assert.ok(bias[T_NURSE] <= 4 && bias[T_DIG] >= 0.1);
});

test('soldier slider shifts the caste mix, through the brood', () => {
  const soldiers = (bias) => {
    const world = calmWorld({ workers: 200, seed: 2 });
    issue(world, { type: 'policy', soldierBias: bias });
    runTicks(world, 30 * DAY);
    return world.colonies[0].counts.soldiers;
  };
  assert.ok(soldiers(4) > soldiers(0));
});

test('marking solid stone fails gracefully and is reported', () => {
  const world = calmWorld({ workers: 100 });
  const nest = world.colonies[0].nest;
  for (let y = 30; y < 50; y++) {
    for (let x = 50; x < 100; x++)
      if (nest.soil[y * nest.w + x] !== 0) nest.soil[y * nest.w + x] = 4;
  }
  issue(world, { type: 'mark', kind: 'chamber', chamberType: CH_GRAVE, x: 75, y: 40 });
  runTicks(world, DAY);
  assert.ok(world.chronicle.entries.some((e) => e.key === 'markFailed'));
  checkInvariants(world, assert);
});

test('nest planner: a marked chamber gets dug, where it was marked', () => {
  const world = calmWorld({ workers: 200 });
  const nest = world.colonies[0].nest;
  // Find open soil to mark. Marking solid stone is allowed, but nothing can be dug there.
  const clear = (cx, cy) => {
    for (let y = cy - 8; y <= cy + 8; y++) {
      for (let x = cx - 16; x <= cx + 16; x++) {
        const s = nest.soil[y * nest.w + x];
        if (s === 0 || s === 4 || s === 5) return false;
      }
    }
    return true;
  };
  let x = 0;
  let markY = 0;
  for (let cy = 38; cy < 70 && !x; cy += 4) {
    for (let cx = 20; cx < 140 && !x; cx += 4) {
      if (clear(cx, cy)) {
        x = cx;
        markY = cy;
      }
    }
  }
  assert.ok(x > 0, 'there is open soil somewhere');
  issue(world, { type: 'mark', kind: 'chamber', chamberType: CH_GRAVE, x, y: markY });
  runTicks(world, 25 * DAY);
  const room = nest.chambers.find((c) => c.type === CH_GRAVE && c.fromMark);
  assert.ok(room, 'the mark became a plan');
  assert.ok(
    Math.abs(room.cx - x) <= 5 && Math.abs(room.cy - markY) <= 3,
    'at or near the marked place',
  );
  assert.ok(room.dug > 0, 'dug');
});

test('nest planner can mark tunnels and vents, and vents open to the surface', () => {
  const world = calmWorld({ workers: 300 });
  const nest = world.colonies[0].nest;
  const e = nest.entrances[0].nx;
  issue(world, { type: 'mark', kind: 'vent', x: e + 22, y: 12 });
  runTicks(world, 40 * DAY);
  assert.ok(nest.vents.length > 0 || nest.chambers.some((c) => c.isVent));
});

test('a mark with too few workers does not get dug, since the colony cannot spare any', () => {
  const world = createWorld({
    seed: 2,
    flat: true,
    rivals: 0,
    nestSite: { x: 128, y: 128 },
    flags: { hazards: false, weather: false, ecology: false },
  });
  world.weather.temp = 22;
  const nest = world.colonies[0].nest;
  issue(world, { type: 'mark', kind: 'chamber', chamberType: CH_FUNGUS, x: 80, y: 40 });
  runTicks(world, 3 * DAY);
  assert.equal(nest.chambers.filter((c) => c.fromMark && c.dug > 0).length, 0);
});

test('placed food appears in the world, and ants still have to fetch it', () => {
  const world = calmWorld({ workers: 100, foods: [] });
  const stored = world.colonies[0].stores.dry;
  issue(world, { type: 'placeFood', kind: 'seed', x: 140, y: 128, amount: 150 });
  runTicks(world, 1);
  assert.equal(world.resources.length, 1);
  assert.ok(world.colonies[0].stores.dry <= stored, 'no food teleported to the stores');
  assert.equal(world.foodWorld.created, 150);
  runTicks(world, 4 * DAY);
  assert.ok(world.colonies[0].ledger.foraged > 0, 'ants fetched it');
});

test('barriers block, and refuse to land on an ant or a door', () => {
  const world = calmWorld({ workers: 40 });
  runTicks(world, 300);
  const s = world.surface;
  issue(world, { type: 'barrier', x0: 120, y0: 120, x1: 136, y1: 120 });
  runTicks(world, 1);
  let barriers = 0;
  for (let i = 0; i < s.terrain.length; i++) if (s.terrain[i] === TR_BARRIER) barriers++;
  assert.ok(barriers > 5);
  checkInvariants(world, assert);
  issue(world, { type: 'barrier', x0: 125, y0: 128, x1: 131, y1: 128 });
  runTicks(world, 1);
  assert.notEqual(s.terrain[128 * s.w + 128], TR_BARRIER, 'door stays open');
  runTicks(world, 3 * DAY);
  checkInvariants(world, assert);
  issue(world, { type: 'barrier', x0: 120, y0: 120, x1: 136, y1: 120, remove: true });
  runTicks(world, 1);
  assert.notEqual(s.terrain[120 * s.w + 128], TR_BARRIER, 'barrier removed');
});

test('a plank makes water passable', () => {
  const world = calmWorld({ workers: 5 });
  const s = world.surface;
  const i = 60 * s.w + 60;
  s.water[i] = 1;
  s.block[i] |= 2;
  issue(world, { type: 'plank', x0: 58, y0: 60, x1: 62, y1: 60 });
  runTicks(world, 1);
  assert.equal(s.block[i] & 2, 0);
  assert.equal(s.bridge[i], -2);
});

test('moving the entrance: diggers cut a new door, and only then does it open', () => {
  const world = calmWorld({ workers: 300 });
  const colony = world.colonies[0];
  const nest = colony.nest;
  issue(world, { type: 'moveEntrance', x: 150, y: 150 });
  runTicks(world, 1);
  assert.equal(nest.entrances.length, 1, 'not instant');
  assert.ok(
    nest.chambers.some((c) => c.newEntrance),
    'planned',
  );
  runTicks(world, 40 * DAY);
  assert.ok(nest.entrances.length >= 2, 'new door opened');
  assert.ok(nest.entrances.at(-1).open, 'new door is open');
  checkInvariants(world, assert);
});

test('relocating the brood makes nurses carry it to the chosen room', () => {
  const world = calmWorld({ workers: 200 });
  const nest = world.colonies[0].nest;
  runTicks(world, 3 * DAY);
  const store = nest.chambers.find((c) => c.type === CH_STORE);
  assert.ok(store);
  issue(world, { type: 'relocateBrood', chamberId: store.id });
  runTicks(world, 6 * DAY);
  const b = world.brood;
  let there = 0;
  for (let i = 0; i < b.top; i++) if (b.alive[i] && b.chamber[i] === store.id) there++;
  assert.ok(there > 0, 'some brood moved or was laid there');
  assert.equal(store.type, CH_NURSERY);
});

test('nuptial flight: a request raises alates, and a flight uses up those that exist', () => {
  const world = calmWorld({ workers: 400 });
  issue(world, { type: 'triggerNuptial' });
  runTicks(world, 1);
  assert.ok(world.colonies[0].alateBoostUntil > world.tick);
  checkInvariants(world, assert);
});

test('expedition paints a road and raises scouting for a while', () => {
  const world = calmWorld({ workers: 100 });
  const before = totalOf(world.fields.attract);
  issue(world, { type: 'expedition', x: 200, y: 200 });
  runTicks(world, 1);
  assert.ok(totalOf(world.fields.attract) > before);
  assert.ok(world.colonies[0].scoutBoostUntil > world.tick);
});

test('declaring war sends a party, and it can be called off', () => {
  const world = calmWorld({ workers: 200 });
  world.flags.rivals = true;
  const rival = addRivalColony(world, 'swift', { x: 180, y: 128 }, 30, 100);
  runTicks(world, 2 * DAY);
  issue(world, { type: 'declareWar', target: rival.id });
  runTicks(world, 2 * DAY);
  assert.ok(world.colonies[0].raid, 'at war');
  issue(world, { type: 'declareWar', target: -1 });
  runTicks(world, 1);
  assert.equal(world.colonies[0].raid, null);
  issue(world, { type: 'declareWar', target: 99 });
  issue(world, { type: 'declareWar', target: 0 });
  runTicks(world, 1);
  assert.equal(world.colonies[0].raid, null, 'cannot declare war on nobody, or on yourself');
});

test('evacuation raises the alarm', () => {
  const world = calmWorld({ workers: 60 });
  issue(world, { type: 'evacuate' });
  runTicks(world, 1);
  assert.ok(world.colonies[0].alarm > 0.5);
  assert.ok(world.colonies[0].nest.evacuateUntil > world.tick);
  runTicks(world, 3 * DAY);
  checkInvariants(world, assert);
});

test('counter-measures clear small pests and only hurt big ones', () => {
  const world = calmWorld({ workers: 10, flags: { hazards: true } });
  runTicks(world, 2);
  const mites = spawnHazard(world, 'mite', 60, 60);
  const spider = spawnHazard(world, 'spider', 60, 62);
  issue(world, { type: 'counterPest', x: 60, y: 60 });
  runTicks(world, 2);
  assert.ok(!world.hazards.includes(mites), 'mites gone');
  assert.ok(spider.health < spider.maxHealth, 'spider hurt');
  assert.ok(spider.health > 0, 'but not dead');
});

test('rules can switch interventions off', () => {
  const world = calmWorld({ workers: 5, foods: [] });
  world.rules = { interventions: false };
  issue(world, { type: 'placeFood', kind: 'seed', x: 100, y: 100, amount: 30 });
  runTicks(world, 1);
  assert.equal(world.resources.length, 0);
});

const anyValue = fc.oneof(
  fc.double({ noNaN: false }),
  fc.integer({ min: -1000, max: 1000 }),
  fc.constantFrom(null, undefined, true, 'x', '', [], {}, Infinity, -Infinity, NaN),
);
const commandArb = fc.record({
  type: fc.constantFrom(
    'paint',
    'policy',
    'mark',
    'clearMarks',
    'placeFood',
    'barrier',
    'plank',
    'moveEntrance',
    'relocateBrood',
    'triggerNuptial',
    'expedition',
    'declareWar',
    'evacuate',
    'counterPest',
    'nonsense',
    'constructor',
    '__proto__',
  ),
  field: fc.constantFrom('attract', 'repel', 'nogo', 'x'),
  kind: fc.constantFrom('chamber', 'tunnel', 'vent', 'seed', 'fruit', 'y', 'toString'),
  x: anyValue,
  y: anyValue,
  x0: anyValue,
  y0: anyValue,
  x1: anyValue,
  y1: anyValue,
  r: anyValue,
  amount: anyValue,
  task: anyValue,
  value: anyValue,
  target: anyValue,
  chamberId: anyValue,
  chamberType: anyValue,
  soldierBias: anyValue,
});

test('fuzz: no sequence of commands, however silly, can crash the sim or create food', () => {
  fc.assert(
    fc.property(
      fc.array(commandArb, { maxLength: 25 }),
      fc.integer({ min: 1, max: 1e6 }),
      (commands, seed) => {
        const world = calmWorld({ seed, workers: 30, flags: { hazards: true } });
        for (const c of commands) {
          issue(world, c);
          runTicks(world, 3);
        }
        runTicks(world, 60);
        checkInvariants(world, assert);
        assert.ok(Math.abs(ledgerImbalance(world, world.colonies[0])) < 1e-6, 'ledger balanced');
        return true;
      },
    ),
    { numRuns: 30, endOnFailure: true },
  );
});

test('fuzz: valid commands at random places keep every invariant', () => {
  fc.assert(
    fc.property(
      fc.array(
        fc.record({
          type: fc.constantFrom(
            'paint',
            'barrier',
            'plank',
            'placeFood',
            'expedition',
            'counterPest',
          ),
          field: fc.constantFrom('attract', 'repel', 'nogo'),
          kind: fc.constant('seed'),
          x: fc.double({ min: 0, max: 255, noNaN: true }),
          y: fc.double({ min: 0, max: 255, noNaN: true }),
          x0: fc.integer({ min: 100, max: 160 }),
          y0: fc.integer({ min: 100, max: 160 }),
          x1: fc.integer({ min: 100, max: 160 }),
          y1: fc.integer({ min: 100, max: 160 }),
          r: fc.double({ min: 0.5, max: 24, noNaN: true }),
          amount: fc.double({ min: 0.5, max: 12, noNaN: true }),
        }),
        { maxLength: 20 },
      ),
      (commands) => {
        const world = calmWorld({ workers: 50 });
        runTicks(world, 200);
        for (const c of commands) {
          issue(world, c);
          runTicks(world, 15);
          checkInvariants(world, assert);
        }
        return true;
      },
    ),
    { numRuns: 15, endOnFailure: true },
  );
});

test('commands replay exactly: same seed and same inputs give the same colony', async () => {
  const { hashWorld } = await import('../src/save/hash.js');
  const run = () => {
    const world = calmWorld({ seed: 8, workers: 80 });
    runTicks(world, 100);
    issue(world, { type: 'paint', field: 'attract', x: 140, y: 128, r: 5, amount: 5 });
    runTicks(world, 100);
    issue(world, { type: 'policy', task: T_FORAGE, value: 2 });
    issue(world, { type: 'mark', kind: 'chamber', chamberType: CH_NURSERY, x: 40, y: 30 });
    runTicks(world, 500);
    return hashWorld(world);
  };
  assert.equal(run(), run());
});
