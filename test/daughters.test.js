// Daughter colonies and map sizes: where queens land, who counts, and what a bigger map holds.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import {
  S_NUPTIAL,
  GYNE,
  LAYER_SURFACE,
  MAX_RIVALS,
  TICKS_PER_DAY,
  areaScaleOf,
  rivalCapFor,
} from '../src/data/constants.js';
import {
  MAP_SIZES,
  choiceFromPreset,
  cleanWorldChoice,
  rivalCapOfMap,
  worldOptionsFrom,
} from '../src/data/worldOptions.js';
import { areKin, ledgerImbalance } from '../src/colony/colony.js';
import { issue } from '../src/player/commands.js';
import { addRivalColony, foundDaughterColony } from '../src/rivals/rivals.js';
import { spawnAdult } from '../src/ants/spawn.js';
import { forageRangeScale } from '../src/ants/tasks.js';
import { deserialiseWorld, serialiseWorld } from '../src/save/save.js';
import { hashWorld } from '../src/save/hash.js';
import { runTicks, stepWorld } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import { isGoodNestSite } from '../src/surface/terrain.js';
import { calmWorld, checkInvariants } from './helpers.js';

const DAY = TICKS_PER_DAY;
const stripSpecies = (w) => ({ ...w, colonies: w.colonies.map((c) => ({ ...c, species: null })) });
const livingRivals = (w) => w.colonies.filter((c) => c.id !== 0 && !c.extinct).length;

function killColony(world, colony) {
  colony.home.health = 0;
  for (let k = 0; k < 40 && !colony.extinct; k++) stepWorld(world);
  assert.ok(colony.extinct, 'the colony fell');
}

function flyQueen(world, heading) {
  const home = world.colonies[0].entrances[0];
  const i = spawnAdult(world, world.colonies[0], GYNE, home.x, home.y, LAYER_SURFACE);
  const A = world.ants;
  A.state[i] = S_NUPTIAL;
  A.timer[i] = 0;
  A.h[i] = heading;
  return i;
}

test('wherever a queen comes down, her colony starts on good ground', () => {
  const base = createWorld({ seed: 12, rivals: 0 });
  fc.assert(
    fc.property(
      fc.double({ min: 0, max: 255.9, noNaN: true }),
      fc.double({ min: 0, max: 255.9, noNaN: true }),
      (x, y) => {
        const avoid = [base.colonies[0].entrances[0]];
        const before = base.colonies.length;
        const colony = foundDaughterColony(base, base.colonies[0], x, y);
        if (!colony) return;
        const e = colony.entrances[0];
        const others = avoid.filter((a) => a !== e);
        const s = base.surface;
        assert.equal(s.block[e.y * s.w + e.x], 0, 'not on a stone, a wall or in water');
        assert.ok(isGoodNestSite(base, e.x, e.y, others, 40), 'a site worth having');
        // Each case tests a single landing, so the slot is handed back afterwards.
        base.colonies.length = before;
      },
    ),
    { numRuns: 150 },
  );
});

test('a queen flying at the map edge turns back, and lands away from it', () => {
  // Regression: flights outran the map, so 7 of 8 daughters settled on its very edge.
  const edges = [];
  for (let seed = 0; seed < 12; seed++) {
    const world = calmWorld({ seed: 40 + seed, workers: 20 });
    world.flags.rivals = true;
    flyQueen(world, (seed / 12) * 2 * Math.PI);
    let colony = null;
    for (let t = 0; t < 400 && !colony; t++) {
      stepWorld(world);
      const A = world.ants;
      for (let i = 0; i < A.top; i++) {
        if (A.alive[i] && A.state[i] === S_NUPTIAL) {
          assert.ok(A.x[i] >= 0 && A.y[i] >= 0 && A.x[i] < 256 && A.y[i] < 256, 'still on the map');
        }
      }
      colony = world.colonies.find((c) => c.parent === 0);
    }
    if (colony) {
      const e = colony.entrances[0];
      edges.push(Math.min(e.x, e.y, 255 - e.x, 255 - e.y));
    }
  }
  assert.ok(edges.length >= 1, 'queens do survive sometimes');
  for (const d of edges) assert.ok(d >= 12, `${d} cells from the edge`);
});

test('flights end at different distances, not all at the same place', () => {
  const distances = [];
  for (let seed = 0; seed < 40; seed++) {
    const world = calmWorld({ seed: 300 + seed, workers: 5 });
    const i = flyQueen(world, 1);
    const home = world.colonies[0].entrances[0];
    for (let t = 0; t < 400 && world.ants.alive[i] && world.ants.state[i] === S_NUPTIAL; t++) {
      distances.push(Math.hypot(world.ants.x[i] - home.x, world.ants.y[i] - home.y));
      stepWorld(world);
    }
  }
  const last = Math.max(...distances);
  assert.ok(last > 40, `some fly a fair way: ${last}`);
  assert.ok(last < 460, 'and none outrun the time limit');
});

test('a dead colony stops taking up a slot, and gives back its memory', () => {
  // Regression: dead colonies kept their slot for good, so a world could run out of room forever.
  const world = calmWorld({ workers: 30 });
  world.flags.rivals = true;
  const first = [];
  for (let k = 0; k < MAX_RIVALS; k++) {
    first.push(addRivalColony(world, 'swift', { x: 30 + k * 50, y: 30 }, 8, 50));
  }
  assert.equal(livingRivals(world), MAX_RIVALS);
  assert.equal(addRivalColony(world, 'swift', { x: 200, y: 200 }, 8, 50), null, 'the map is full');
  killColony(world, first[0]);
  assert.equal(first[0].fields, null, 'its chemistry is freed');
  assert.equal(livingRivals(world), MAX_RIVALS - 1);
  const next = addRivalColony(world, 'swift', { x: 200, y: 200 }, 8, 50);
  assert.ok(next, 'and the slot can be used again');
  assert.equal(next.id, world.colonies.length - 1, 'a colony id is still its place on the list');
  runTicks(world, 2 * DAY);
  checkInvariants(world, assert);
  for (const c of world.colonies) assert.ok(Math.abs(ledgerImbalance(world, c)) < 1e-3);
});

test('a world with dead colonies saves, loads and continues exactly', () => {
  const world = calmWorld({ workers: 30 });
  world.flags.rivals = true;
  const dead = addRivalColony(world, 'swift', { x: 40, y: 40 }, 8, 50);
  const daughter = foundDaughterColony(world, world.colonies[0], 200, 128);
  killColony(world, dead);
  runTicks(world, 100);
  const copy = deserialiseWorld(serialiseWorld(world));
  assert.equal(copy.colonies[dead.id].fields, null);
  assert.ok(copy.colonies[daughter.id].fields);
  runTicks(world, 300);
  runTicks(copy, 300);
  assert.equal(hashWorld(stripSpecies(copy)), hashWorld(stripSpecies(world)));
});

test('a footprint and a mower do not trip over a dead colony', () => {
  const world = calmWorld({ workers: 30, flags: { hazards: true } });
  world.flags.rivals = true;
  killColony(world, addRivalColony(world, 'swift', { x: 40, y: 40 }, 8, 50));
  for (const key of ['foot', 'mower']) {
    world.hazards.push({ id: 900, key, x: 128, y: 128, h: 0, until: world.tick + 50, kills: 0 });
  }
  runTicks(world, 60);
  checkInvariants(world, assert);
});

test('a queen who finds no room is mentioned, and nothing breaks', () => {
  const world = calmWorld({ workers: 30 });
  world.flags.rivals = true;
  for (let k = 0; k < MAX_RIVALS; k++) {
    addRivalColony(world, 'swift', { x: 30 + k * 50, y: 30 }, 8, 50);
  }
  const lines = () => world.chronicle.entries.length;
  const before = lines();
  world.chronicleEvents.length = 0;
  assert.equal(foundDaughterColony(world, world.colonies[0], 200, 200), null);
  assert.ok(world.chronicleEvents.some((e) => e.type === 'noRoomForQueen'));
  runTicks(world, DAY);
  const said = world.chronicle.entries.slice(before).map((e) => e.text ?? '');
  assert.ok(
    said.some((t) => /queen|room/i.test(t)),
    'the diary says so',
  );
});

test('no room is also what you get when nowhere on the map will do', () => {
  const world = calmWorld({ workers: 10 });
  world.surface.elevation.fill(0);
  world.flags.rivals = true;
  assert.equal(foundDaughterColony(world, world.colonies[0], 200, 200), null);
});

test('the player cannot declare war on a daughter', () => {
  const world = calmWorld({ workers: 40 });
  world.flags.rivals = true;
  const daughter = foundDaughterColony(world, world.colonies[0], 200, 128);
  const stranger = addRivalColony(world, 'swift', { x: 40, y: 40 }, 8, 50);
  assert.ok(areKin(world, world.colonies[0], daughter));
  issue(world, { type: 'declareWar', target: daughter.id });
  stepWorld(world);
  assert.equal(world.colonies[0].policy.warTarget, -1, 'family stays at peace');
  issue(world, { type: 'declareWar', target: stranger.id });
  stepWorld(world);
  assert.equal(world.colonies[0].policy.warTarget, stranger.id);
});

test('foragers from a big colony go further, and a small colony is left alone', () => {
  assert.equal(forageRangeScale(0), 1);
  assert.equal(forageRangeScale(500), 1);
  let last = 1;
  for (const n of [600, 1000, 2000, 5000, 20000]) {
    const v = forageRangeScale(n);
    assert.ok(v > last, 'more ants, more reach');
    assert.ok(v < 2.2, 'but never without limit');
    last = v;
  }
  const world = calmWorld({ workers: 700 });
  runTicks(world, 40);
  assert.ok(world.colonies[0].rangeScale > 1, 'the colony knows its own size');
});

test('limits grow with the map', () => {
  assert.equal(areaScaleOf(256, 256), 1);
  assert.equal(areaScaleOf(512, 512), 4);
  assert.equal(areaScaleOf(100, 100), 1, 'a small test map keeps the standard limits');
  assert.equal(rivalCapFor(256, 256), MAX_RIVALS);
  assert.equal(rivalCapFor(512, 512), MAX_RIVALS * 2);
  assert.equal(rivalCapFor(768, 768), MAX_RIVALS * 3);
});

test('every map size can be chosen, and starts as promised', () => {
  for (const m of MAP_SIZES) {
    const opts = worldOptionsFrom(choiceFromPreset('standard', m.id));
    assert.equal(opts.w, m.side);
    assert.equal(opts.h, m.side);
    assert.ok(opts.rivals <= rivalCapOfMap(m.id));
    const w = createWorld({ seed: 5, start: 'established', workers: 30, ...opts });
    assert.equal(w.surface.w, m.side);
    assert.equal(w.colonies.length, 1 + opts.rivals);
    const first = w.colonies[0].entrances[0];
    assert.ok(first.x < m.side && first.y < m.side);
    runTicks(w, 200);
    checkInvariants(w, assert);
  }
});

test('a preset keeps its feel on a bigger map', () => {
  assert.equal(choiceFromPreset('standard', 'standard').rivals, 2);
  assert.equal(choiceFromPreset('standard', 'large').rivals, 4);
  assert.equal(choiceFromPreset('harsh', 'huge').rivals, 9);
  assert.ok(choiceFromPreset('harsh', 'huge').rivals <= rivalCapOfMap('huge'));
  assert.equal(cleanWorldChoice({ preset: 'harsh', map: 'nope' }).map, 'standard');
  assert.equal(cleanWorldChoice({ preset: 'custom', map: 'large', rivals: 99 }).rivals, 8);
  assert.equal(cleanWorldChoice({ preset: 'custom', map: 'standard', rivals: 99 }).rivals, 4);
});

test('a bigger map has more of everything, at about the same density', () => {
  const count = (w) => w.resources.length;
  const small = createWorld({ seed: 9, rivals: 0 });
  const large = createWorld({ seed: 9, rivals: 0, w: 512, h: 512 });
  const ratio = count(large) / count(small);
  assert.ok(ratio > 3 && ratio < 5, `${count(small)} piles grew to ${count(large)}`);
  assert.ok(large.features.beds.length === small.features.beds.length * 4);
  runTicks(small, 5 * DAY);
  runTicks(large, 5 * DAY);
  const after = count(large) / count(small);
  assert.ok(after > 2.5 && after < 6, `after five days, ${after.toFixed(2)} times as many`);
});

test('a large map saves, loads and continues exactly', () => {
  const w = createWorld({ seed: 2, start: 'established', workers: 40, w: 512, h: 512, rivals: 3 });
  runTicks(w, 400);
  const copy = deserialiseWorld(serialiseWorld(w));
  assert.equal(copy.surface.w, 512);
  runTicks(w, 200);
  runTicks(copy, 200);
  assert.equal(hashWorld(stripSpecies(copy)), hashWorld(stripSpecies(w)));
});

test('a standard map is still the same world it always was', () => {
  // Scaling by one must not move a single random number, or every seed would quietly change.
  const a = createWorld({ seed: 77 });
  const b = createWorld({ seed: 77, w: 256, h: 256 });
  assert.equal(hashWorld(a), hashWorld(b));
  assert.equal(a.resources.length, b.resources.length);
});
