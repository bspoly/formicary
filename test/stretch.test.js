// The stretch features: each proved at runtime, not merely present.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { DESIGN_TRAITS, SPECIES, designSpecies } from '../src/data/species.js';
import { createWorld } from '../src/sim/world.js';
import { runTicks } from '../src/sim/step.js';
import { checkInvariants, calmWorld } from './helpers.js';
import { ledgerImbalance, areKin, rootOf } from '../src/colony/colony.js';
import { addRivalColony, foundDaughterColony } from '../src/rivals/rivals.js';
import { cloneWorld, deserialiseWorld, serialiseWorld } from '../src/save/save.js';
import { createScenarioWorld } from '../src/player/campaign.js';
import { scenarioById } from '../src/data/campaign.js';
import { hashWorld } from '../src/save/hash.js';
import { issue } from '../src/player/commands.js';
import { restingSpot } from '../src/ants/nestAnt.js';
import { LAYER_NEST, QUEEN, S_REST, TICKS_PER_DAY } from '../src/data/constants.js';

const DAY = TICKS_PER_DAY;

function findQueen(w) {
  const A = w.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === 0 && A.caste[i] === QUEEN) return i;
  }
  return -1;
}

test('species design: every advantage costs metabolism, and giving things up saves it', () => {
  const plain = designSpecies({});
  assert.equal(plain.burn, 1, 'the standard ant pays the standard rate');
  for (const t of DESIGN_TRAITS) {
    if (t.cost === 0) continue;
    const more = designSpecies({ [t.key]: t.max });
    const less = designSpecies({ [t.key]: t.min });
    assert.ok(more.burn > 1, `${t.key} costs something`);
    assert.ok(less.burn < 1, `${t.key} saves something`);
  }
});

test('species design: bad values cannot get through', () => {
  fc.assert(
    fc.property(
      fc.record(
        Object.fromEntries(
          DESIGN_TRAITS.map((t) => [
            t.key,
            fc.oneof(fc.double(), fc.constantFrom(NaN, Infinity, -Infinity, 'x', null, undefined)),
          ]),
        ),
      ),
      (choices) => {
        const d = designSpecies(choices);
        for (const t of DESIGN_TRAITS) {
          if (!(d[t.key] >= t.min && d[t.key] <= t.max) && d[t.key] !== SPECIES.player[t.key])
            return false;
        }
        return Number.isFinite(d.burn) && d.burn > 0;
      },
    ),
  );
});

test('a designed species really plays differently, and pays for it', () => {
  const run = (species) => {
    const w = createWorld({
      seed: 4,
      start: 'established',
      workers: 120,
      rivals: 0,
      flags: { hazards: false },
      species,
    });
    runTicks(w, 2 * DAY);
    return w;
  };
  const fast = run({ speed: 1.4, capacity: 1.5 });
  const normal = run({});
  assert.ok(fast.colonies[0].species.speed > normal.colonies[0].species.speed);
  assert.ok(
    fast.colonies[0].ledger.metabolised > normal.colonies[0].ledger.metabolised,
    'it burns more',
  );
  assert.ok(Math.abs(ledgerImbalance(fast, fast.colonies[0])) < 1e-6);
  checkInvariants(fast, assert);
});

test('a designed species survives a save and load', () => {
  const w = createWorld({ seed: 4, rivals: 1, species: { speed: 1.3, name: 'Quick' } });
  runTicks(w, 200);
  const b = deserialiseWorld(serialiseWorld(w));
  assert.equal(b.colonies[0].species.speed, 1.3);
  assert.equal(b.colonies[0].species.name, 'Quick');
  assert.ok(b.colonies[0].species.burn > 1);
  runTicks(b, 200);
  checkInvariants(b, assert);
});

test('designed colonies at the extremes still run', () => {
  for (const pick of ['min', 'max']) {
    const species = Object.fromEntries(DESIGN_TRAITS.map((t) => [t.key, t[pick]]));
    const w = createWorld({ seed: 6, start: 'established', workers: 60, species });
    runTicks(w, 3 * DAY);
    checkInvariants(w, assert);
  }
});

test('supercolonies: a daughter is kin, and kin do not fight', () => {
  const world = calmWorld({
    workers: 120,
    foods: [{ kind: 'seed', x: 150, y: 128, amount: 9000 }],
  });
  world.flags.rivals = true;
  const parent = world.colonies[0];
  const daughter = foundDaughterColony(world, parent, 172, 128);
  assert.ok(daughter, 'founded');
  assert.equal(daughter.entrances[0].x, 172, 'beside its parent, with the pile between them');
  assert.equal(rootOf(world, daughter), parent.id);
  assert.ok(areKin(world, parent, daughter));
  // Both feed on the same pile, between the two doors.
  runTicks(world, 8 * DAY);
  assert.ok(daughter.ledger.foraged > 0, 'the daughter fed');
  assert.equal(parent.deaths[3], 0, 'no combat deaths at home');
  assert.equal(daughter.deaths[3], 0, 'and none in the daughter colony');
  // A stranger comes last, since it could fairly fight either of them.
  const stranger = addRivalColony(world, 'swift', { x: 200, y: 200 }, 10, 50);
  assert.ok(!areKin(world, parent, stranger));
});

test('a daughter keeps her altered species through a save', () => {
  // Regression: daughters lost their overrides on load, and came back with the parent's limits.
  const world = calmWorld({ workers: 60 });
  world.flags.rivals = true;
  const daughter = foundDaughterColony(world, world.colonies[0], 190, 128);
  assert.equal(daughter.species.maxPopulation, 400);
  assert.equal(daughter.parent, 0);
  const copy = deserialiseWorld(serialiseWorld(world));
  const back = copy.colonies[daughter.id];
  assert.equal(back.species.maxPopulation, 400);
  assert.equal(back.parent, 0);
  assert.equal(copy.hasKin, true);
  assert.ok(areKin(copy, copy.colonies[0], back));
});

test('supercolonies: rivals still fight the same family', () => {
  const world = calmWorld({
    workers: 100,
    foods: [{ kind: 'seed', x: 150, y: 128, amount: 9000 }],
  });
  world.flags.rivals = true;
  foundDaughterColony(world, world.colonies[0], 170, 128);
  const r = addRivalColony(world, 'raider', { x: 165, y: 128 }, 60, 200);
  runTicks(world, 6 * DAY);
  assert.ok(r.deaths[3] + world.colonies[0].deaths[3] > 0);
});

test('army ants have no fixed nest, and raid', () => {
  const world = calmWorld({ workers: 150 });
  world.flags.rivals = true;
  const army = addRivalColony(world, 'army', { x: 60, y: 60 }, 120, 300);
  const start = { x: army.entrances[0].x, y: army.entrances[0].y };
  runTicks(world, 7 * DAY);
  assert.ok(
    start.x !== army.entrances[0].x || start.y !== army.entrances[0].y,
    'the bivouac moved',
  );
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === army.id) {
      assert.equal(A.homeX[i], army.entrances[0].x, 'everyone knows where home is now');
    }
  }
  checkInvariants(world, assert);
  assert.ok(Math.abs(ledgerImbalance(world, army)) < 1e-6);
});

test('the swarm scenario is real', () => {
  const w = createScenarioWorld('swarm', 3);
  const sc = scenarioById('swarm');
  assert.equal(w.colonies[1].speciesId, 'army');
  assert.equal(sc.win(w), false);
  assert.equal(sc.lose(w), false);
  runTicks(w, 4 * DAY);
  checkInvariants(w, assert);
});

test('a scenario about raiders actually has raids in it', () => {
  for (const id of ['raid', 'swarm']) {
    const w = createScenarioWorld(id, 3);
    let raids = 0;
    let lastDeaths = w.colonies[0].deaths[3];
    for (let d = 0; d < 30; d++) {
      runTicks(w, DAY);
      if (w.colonies[1].raid) raids++;
      lastDeaths = w.colonies[0].deaths[3];
    }
    assert.ok(raids > 0, `${id}: nobody came`);
    assert.ok(lastDeaths > 0, `${id}: nobody fought`);
    checkInvariants(w, assert);
  }
});

test('a roof fall bruises a queen but does not end the colony', () => {
  // Regression: seed 2 of the Crimson tide lost its queen to a cave-in on the first day.
  const w = createScenarioWorld('raid', 2);
  const q = findQueen(w);
  const colony = w.colonies[0];
  runTicks(w, 2 * DAY);
  assert.ok(colony.counts.queens >= 1, 'she lived');
  assert.ok(w.ants.alive[q] && w.ants.caste[q] === QUEEN);
  assert.ok(w.ants.health[q] > 0);
  checkInvariants(w, assert);
});

test('resting ants spread through a room instead of heaping at its door', () => {
  // Regression: a grown colony's 498 resting ants showed as two blobs in the hibernation room.
  const w = calmWorld({ workers: 120 });
  const nest = w.colonies[0].nest;
  const room = nest.chambers.find((c) => c.state === 'ready' && c.rx >= 6);
  assert.ok(room, 'a big enough room');
  const door = room.cells.find((c) => nest.soil[c] === 0);
  const A = w.ants;
  const crowd = [];
  for (let i = 0; i < A.top && crowd.length < 60; i++) {
    if (!A.alive[i] || A.caste[i] === QUEEN) continue;
    A.layer[i] = LAYER_NEST;
    A.x[i] = (door % nest.w) + 0.5;
    A.y[i] = Math.floor(door / nest.w) + 0.5;
    A.state[i] = S_REST;
    A.timer[i] = 100000;
    A.crop[i] = 1;
    crowd.push(i);
  }
  runTicks(w, 200);
  const cells = new Set();
  let inRoom = 0;
  for (const i of crowd) {
    if (!A.alive[i] || A.state[i] !== S_REST) continue;
    const cell = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
    cells.add(cell);
    if (nest.chamberId[cell] === room.id) inRoom++;
  }
  assert.ok(inRoom >= 30, `${inRoom} stayed in the room`);
  assert.ok(cells.size >= 20, `${inRoom} ants on only ${cells.size} cells`);
  checkInvariants(w, assert);
});

test('resting spots fill a room rather than tracing a curve', () => {
  // Regression: with one number behind both angle and distance, a whole colony lay on one spiral.
  const N = 600;
  const spots = Array.from({ length: N }, (_, i) => restingSpot(i + 1));
  const angles = spots.map((s) => Math.atan2(s.y, s.x));
  const reaches = spots.map((s) => Math.hypot(s.x, s.y));
  const mean = (a) => a.reduce((t, v) => t + v, 0) / a.length;
  const ma = mean(angles);
  const mr = mean(reaches);
  let cov = 0;
  let va = 0;
  let vr = 0;
  for (let k = 0; k < N; k++) {
    cov += (angles[k] - ma) * (reaches[k] - mr);
    va += (angles[k] - ma) ** 2;
    vr += (reaches[k] - mr) ** 2;
  }
  assert.ok(Math.abs(cov / Math.sqrt(va * vr)) < 0.15, 'how far out says nothing about which way');
  const quarters = [0, 0, 0, 0];
  for (const s of spots) quarters[(s.x > 0 ? 1 : 0) + (s.y > 0 ? 2 : 0)]++;
  for (const q of quarters) assert.ok(q > N * 0.2, 'every side of the room gets its share');
  for (const r of reaches) assert.ok(r <= 1, 'inside the room');
});

test('a tended garden has sugar spills and a busy gardener', () => {
  const w = createScenarioWorld('humans', 3);
  assert.equal(w.humanGarden, true);
  const kinds = new Set();
  const hazards = new Set();
  // A foot or a mower is gone within the day, so looking once a day can miss every visit.
  const LOOK_EVERY = 10;
  for (let t = 0; t < 20 * DAY; t += LOOK_EVERY) {
    runTicks(w, LOOK_EVERY);
    for (const r of w.resources) kinds.add(r.kind);
    for (const h of w.hazards) hazards.add(h.key);
  }
  assert.ok(kinds.has('sugar'), 'sugar was spilled');
  assert.ok(
    ['pesticide', 'foot', 'hose', 'mower'].some((k) => hazards.has(k)),
    'the gardener came',
  );
  checkInvariants(w, assert);
});

test('a parallel colony is exact until the player does something', () => {
  const a = createWorld({ seed: 11, start: 'established', workers: 60 });
  runTicks(a, 400);
  const b = cloneWorld(a);
  runTicks(a, 400);
  runTicks(b, 400);
  const strip = (w) => ({ ...w, colonies: w.colonies.map((c) => ({ ...c, species: null })) });
  assert.equal(hashWorld(strip(a)), hashWorld(strip(b)), 'identical while nothing differs');
  issue(a, { type: 'placeFood', kind: 'seed', x: 100, y: 100, amount: 100 });
  runTicks(a, 400);
  runTicks(b, 400);
  assert.notEqual(hashWorld(strip(a)), hashWorld(strip(b)), 'and different as soon as you act');
});
