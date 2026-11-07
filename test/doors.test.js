// Sealing the doors: what it stops, what it costs, and that it never traps the sim.
import test from 'node:test';
import assert from 'node:assert/strict';
import { L_NONE, LAYER_NEST, LAYER_SURFACE, TICKS_PER_DAY } from '../src/data/constants.js';
import { scenarioById, scenarioOutcome } from '../src/data/campaign.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { createScenarioWorld } from '../src/player/campaign.js';
import { doorsShut } from '../src/nest/climate.js';
import { issue } from '../src/player/commands.js';
import { addRivalColony } from '../src/rivals/rivals.js';
import { deserialiseWorld, serialiseWorld } from '../src/save/save.js';
import { hashWorld } from '../src/save/hash.js';
import { runTicks } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import { calmWorld, checkInvariants } from './helpers.js';

const DAY = TICKS_PER_DAY;

function onSurface(world) {
  const A = world.ants;
  let n = 0;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === 0 && A.layer[i] === LAYER_SURFACE) n++;
  }
  return n;
}

function seal(world, shut = true) {
  issue(world, { type: 'sealDoors', shut });
}

test('plugging the doors takes time, and so does opening them', () => {
  const w = calmWorld({ workers: 80 });
  const nest = w.colonies[0].nest;
  assert.equal(doorsShut(nest), false);
  seal(w);
  runTicks(w, 40);
  assert.ok(nest.doorPlug > 0 && nest.doorPlug < 1, `not at once: ${nest.doorPlug}`);
  assert.equal(doorsShut(nest), false, 'still passable while it is being built');
  runTicks(w, 200);
  assert.equal(doorsShut(nest), true);
  seal(w, false);
  runTicks(w, 40);
  assert.ok(nest.doorPlug > 0 && nest.doorPlug < 1, 'digging out takes time too');
  runTicks(w, 200);
  assert.equal(nest.doorPlug, 0);
});

test('a founding queen cannot plug anything, and few workers are slow at it', () => {
  const founding = createWorld({ seed: 3, rivals: 0 });
  seal(founding);
  runTicks(founding, 300);
  assert.equal(founding.colonies[0].nest.doorPlug, 0);
  const small = calmWorld({ workers: 4 });
  const big = calmWorld({ workers: 80 });
  seal(small);
  seal(big);
  runTicks(small, 100);
  runTicks(big, 100);
  assert.ok(small.colonies[0].nest.doorPlug < big.colonies[0].nest.doorPlug);
});

test('with the doors shut, nobody leaves and foragers still get home', () => {
  const w = calmWorld({ workers: 120 });
  runTicks(w, DAY);
  assert.ok(onSurface(w) > 5, 'foragers are out to begin with');
  seal(w);
  runTicks(w, 2 * DAY);
  assert.ok(doorsShut(w.colonies[0].nest));
  assert.ok(onSurface(w) <= 3, `${onSurface(w)} are still out`);
  checkInvariants(w, assert);
});

test('the cost is real: no food comes in, and digging stalls', () => {
  const run = (shut) => {
    const w = calmWorld({ seed: 9, workers: 120 });
    runTicks(w, DAY);
    if (shut) seal(w);
    runTicks(w, DAY);
    const c = w.colonies[0];
    const food = c.ledger.foraged;
    const dug = c.stats.cellsDug;
    runTicks(w, 3 * DAY);
    return { gained: c.ledger.foraged - food, dug: c.stats.cellsDug - dug };
  };
  const open = run(false);
  const shut = run(true);
  assert.ok(open.gained > 50, `open doors bring in food: ${open.gained}`);
  assert.ok(shut.gained < open.gained * 0.1, `shut doors do not: ${shut.gained}`);
  assert.ok(shut.dug < open.dug, `${shut.dug} cells dug against ${open.dug}`);
});

test('nobody starves at a shut door while there is food in the store', () => {
  const w = calmWorld({ workers: 100, foods: [] });
  const c = w.colonies[0];
  c.ledger.initial += 2000 - c.stores.dry;
  c.stores.dry = 2000;
  seal(w);
  runTicks(w, 10 * DAY);
  assert.ok(c.deaths[1] <= 3, `${c.deaths[1]} starved`);
  assert.ok(Math.abs(ledgerImbalance(w, c)) < 1e-3, 'and the ledger still balances');
  checkInvariants(w, assert);
});

test('carriers wait at the door with their loads, and take them out when it opens', () => {
  const w = calmWorld({ workers: 120 });
  runTicks(w, DAY);
  seal(w);
  runTicks(w, 2 * DAY);
  const A = w.ants;
  const loaded = () => {
    let n = 0;
    for (let i = 0; i < A.top; i++) {
      if (
        A.alive[i] &&
        A.colony[i] === 0 &&
        A.layer[i] === LAYER_NEST &&
        A.loadType[i] !== L_NONE
      ) {
        n++;
      }
    }
    return n;
  };
  const waiting = loaded();
  seal(w, false);
  runTicks(w, DAY);
  assert.ok(loaded() <= waiting, 'the queue clears');
  assert.ok(onSurface(w) > 5, 'and the colony goes back out');
  checkInvariants(w, assert);
});

test('raiders at a plugged door take nothing, and raiders at an open one do', () => {
  const raid = (shut) => {
    const w = calmWorld({ seed: 4, workers: 60, foods: [] });
    w.flags.rivals = true;
    const c = w.colonies[0];
    c.ledger.initial += 1500 - c.stores.dry;
    c.stores.dry = 1500;
    const r = addRivalColony(w, 'raider', { x: 128, y: 60 }, 80, 300);
    r.raidsFrom = 0;
    if (shut) {
      seal(w);
      runTicks(w, 200);
    }
    r.raid = { target: 0, until: w.tick + 3 * DAY, slots: 60 };
    runTicks(w, 3 * DAY);
    return { taken: c.stats.foodLostToRaids ?? 0, brood: c.stats.broodLost };
  };
  const open = raid(false);
  const shut = raid(true);
  assert.ok(open.taken > 0, `an open door is robbed of ${open.taken}`);
  assert.equal(shut.taken, 0, 'a plugged one is not');
});

test('a plug keeps floodwater out', () => {
  const flood = (shut) => {
    const w = calmWorld({ seed: 2, workers: 60, flags: { weather: false } });
    const nest = w.colonies[0].nest;
    const e = nest.entrances[0];
    if (shut) {
      seal(w);
      runTicks(w, 200);
    }
    const s = w.surface;
    for (let y = e.sy - 3; y <= e.sy + 3; y++) {
      for (let x = e.sx - 3; x <= e.sx + 3; x++) s.water[y * s.w + x] = 1;
    }
    runTicks(w, 300);
    return nest.waterTotal;
  };
  assert.ok(flood(false) > 0, 'water comes in at an open door');
  assert.equal(flood(true), 0, 'and not at a plugged one');
});

test('sealing survives a save, and the copy continues exactly', () => {
  const w = calmWorld({ workers: 60 });
  seal(w);
  runTicks(w, 80);
  const stripSpecies = (x) => ({
    ...x,
    colonies: x.colonies.map((c) => ({ ...c, species: null })),
  });
  const copy = deserialiseWorld(serialiseWorld(w));
  assert.equal(copy.colonies[0].nest.sealOrder, true);
  runTicks(w, 200);
  runTicks(copy, 200);
  assert.equal(hashWorld(stripSpecies(copy)), hashWorld(stripSpecies(w)));
});

test('nonsense commands are ignored, and rapid toggling breaks nothing', () => {
  const w = calmWorld({ workers: 40 });
  issue(w, { type: 'sealDoors', shut: 'yes' });
  runTicks(w, 1);
  assert.equal(w.colonies[0].nest.sealOrder, false);
  for (let k = 0; k < 60; k++) {
    seal(w, k % 2 === 0);
    runTicks(w, 7);
  }
  const plug = w.colonies[0].nest.doorPlug;
  assert.ok(plug >= 0 && plug <= 1 && Number.isFinite(plug));
  checkInvariants(w, assert);
});

test('the swarm can be won by outgrowing it, or by beating it back', () => {
  const sc = scenarioById('swarm');
  const w = createScenarioWorld('swarm', 3);
  const r = w.colonies[1];
  assert.equal(scenarioOutcome(sc, w), null, 'not at the start');
  const swarm = r.counts.workers + r.counts.soldiers;
  assert.ok(swarm > 120, `the swarm starts at ${swarm}`);
  r.counts.soldiers = 0;
  r.counts.workers = 100;
  assert.equal(scenarioOutcome(sc, w), 'won', 'beaten back below 120');
  r.counts.workers = 400;
  const c = w.colonies[0];
  w.tick = 30 * DAY;
  c.counts.soldiers = 0;
  c.counts.workers = 200;
  assert.equal(scenarioOutcome(sc, w), 'won', 'or outgrown by day 30');
  c.counts.workers = 150;
  assert.equal(scenarioOutcome(sc, w), null, 'but not with too few');
  r.extinct = true;
  assert.equal(scenarioOutcome(sc, w), 'won', 'and a dead swarm counts as beaten');
});
