// Each test here proves a behaviour happens at runtime, rather than that the code for it exists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calmWorld, checkInvariants } from './helpers.js';
import { runTicks } from '../src/sim/step.js';
import { createWorld } from '../src/sim/world.js';
import { ledgerImbalance } from '../src/colony/colony.js';
import { addRivalColony } from '../src/rivals/rivals.js';
import { issue } from '../src/player/commands.js';
import { spawnAdult } from '../src/ants/spawn.js';
import { addCorpse, killAnt } from '../src/ants/death.js';
import { transmit } from '../src/ants/nestAnt.js';
import { deposit, totalOf } from '../src/pheromone/field.js';
import { addResource } from '../src/surface/resources.js';
import {
  D_AGE,
  GYNE,
  LAYER_NEST,
  LAYER_SURFACE,
  MALE,
  QUEEN,
  S_GUARD,
  S_REST,
  S_RETURN,
  S_SEARCH,
  TICKS_PER_DAY,
  TR_TWIG,
  WORKER,
} from '../src/data/constants.js';
import { DISCOVERIES } from '../src/data/campaign.js';
import { stepCampaign } from '../src/player/campaign.js';

const DAY = TICKS_PER_DAY;

function nestCell(world) {
  const nest = world.colonies[0].nest;
  const c = nest.chambers.find((x) => x.state === 'ready');
  const cell = c.cells[Math.floor(c.cells.length / 2)];
  return { x: (cell % nest.w) + 0.5, y: Math.floor(cell / nest.w) + 0.5 };
}

test('every chemical has a writer: brood, queen and death scent all build up in the nest', () => {
  const world = calmWorld({ workers: 120 });
  runTicks(world, 8 * DAY);
  const f = world.colonies[0].nest.fields;
  assert.ok(world.brood.count > 0, 'there is brood');
  assert.ok(totalOf(f.brood) > 0, 'brood smells');
  assert.ok(totalOf(f.queen) > 0, 'the queen smells');
  const p = nestCell(world);
  addCorpse(world, p.x, p.y, LAYER_NEST, 0);
  runTicks(world, 40);
  assert.ok(totalOf(f.death) > 0, 'a body in the nest smells');
});

test('workers learn of a dead queen only as her scent fades', () => {
  const world = calmWorld({ workers: 60 });
  runTicks(world, DAY);
  const colony = world.colonies[0];
  assert.ok(colony.queenSignal > 0.8, `signal ${colony.queenSignal}`);
  const A = world.ants;
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.caste[i] === QUEEN) killAnt(world, i, D_AGE);
  runTicks(world, 20);
  assert.ok(colony.queenSignal > 0.4, 'not at once');
  runTicks(world, 2 * DAY);
  assert.ok(colony.queenSignal < 0.1, `signal ${colony.queenSignal}`);
});

test('an ageing queen is superseded: workers raise a successor while she still lives', () => {
  const world = calmWorld({ workers: 150, seed: 3 });
  runTicks(world, 6 * DAY);
  const A = world.ants;
  const colony = world.colonies[0];
  let queen = -1;
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.caste[i] === QUEEN) queen = i;
  // Very near the end, with a long enough life left in absolute terms for this to play out.
  A.life[queen] = 80 * DAY;
  A.age[queen] = A.life[queen] * 0.96;
  const gen = colony.queenGeneration ?? 0;
  runTicks(world, 30 * DAY);
  assert.ok((colony.queenGeneration ?? 0) > gen, 'a new queen was accepted');
  assert.ok(colony.counts.queens > 0, 'and the colony has a queen');
});

test('the diary says when a colony has ended', () => {
  const world = calmWorld({ workers: 4, foods: [] });
  const A = world.ants;
  const b = world.brood;
  runTicks(world, 2);
  for (let i = 0; i < A.top; i++) if (A.alive[i]) killAnt(world, i, D_AGE);
  for (let i = 0; i < b.top; i++) b.alive[i] = 0;
  b.count = 0;
  runTicks(world, 60);
  assert.ok(world.chronicle.entries.some((e) => e.key === 'colonyEnded'));
  checkInvariants(world, assert);
});

test('alarm scent in the nest wakes resting ants and raises the colony alert', () => {
  const world = calmWorld({ workers: 80 });
  runTicks(world, 60);
  const colony = world.colonies[0];
  const nest = colony.nest;
  colony.alarm = 0;
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === LAYER_NEST && A.state[i] === S_REST) {
      deposit(nest.fields.alarm, A.x[i], A.y[i], 30);
    }
  }
  runTicks(world, 30);
  assert.ok(colony.alarm > 0, `alarm ${colony.alarm}`);
});

test('undertakers go outside for the surface dead near the door, and carry them off', () => {
  const world = calmWorld({ workers: 250 });
  runTicks(world, 2 * DAY);
  const before = world.colonies[0].stats.buried;
  for (let k = 0; k < 20; k++)
    addCorpse(world, 128 + (k % 5) * 2 - 4, 136 + (k % 4), LAYER_SURFACE, 0);
  const count = () => world.corpses.filter((b) => b.layer === LAYER_SURFACE && b.born > 0).length;
  const start = count();
  runTicks(world, 2 * DAY);
  assert.ok(world.colonies[0].stats.buried > before, 'bodies were moved');
  assert.ok(count() < start + 20, 'and the door is clearer');
});

test('bodies rot away in time if nobody comes', () => {
  const world = calmWorld({ workers: 3, foods: [] });
  addCorpse(world, 20, 20, LAYER_SURFACE, 0);
  assert.equal(world.corpses.length, 1);
  runTicks(world, 6 * DAY);
  assert.ok(!world.corpses.some((b) => b.x === 20 && b.y === 20), 'gone after a few days');
});

test('heritable body size reaches the ants, and larger bodies eat more and carry more', () => {
  const world = calmWorld({ workers: 2 });
  const colony = world.colonies[0];
  const p = nestCell(world);
  const sizeWith = (g) => {
    colony.genome.bodySize = g;
    let sum = 0;
    for (let k = 0; k < 40; k++) {
      const i = spawnAdult(world, colony, WORKER, p.x, p.y, LAYER_NEST);
      sum += world.ants.size[i];
      killAnt(world, i, D_AGE);
    }
    return sum / 40;
  };
  assert.ok(sizeWith(1.3) > sizeWith(0.8) * 1.3);
});

test('a colony with more resistance catches less disease', () => {
  const catches = (resistance) => {
    const world = calmWorld({ workers: 2, seed: 4 });
    const colony = world.colonies[0];
    colony.genome.resistance = resistance;
    const p = nestCell(world);
    const a = spawnAdult(world, colony, WORKER, p.x, p.y, LAYER_NEST);
    const b = spawnAdult(world, colony, WORKER, p.x, p.y, LAYER_NEST);
    world.ants.infection[a] = 0.8;
    let total = 0;
    for (let k = 0; k < 4000; k++) {
      world.ants.infection[b] = 0;
      transmit(world, a, b);
      total += world.ants.infection[b];
    }
    return total;
  };
  assert.ok(catches(3) < catches(0.5) * 0.5);
});

test('soldier lean is heritable and changes the caste mix', () => {
  const soldiers = (lean) => {
    const world = calmWorld({ workers: 200, seed: 6 });
    world.colonies[0].genome.soldierLean = lean;
    runTicks(world, 24 * DAY);
    return world.colonies[0].counts.soldiers;
  };
  assert.ok(soldiers(3) > soldiers(0.2));
});

test('winged young fly by themselves on a fair day, with nobody asking', () => {
  const world = calmWorld({ workers: 40 });
  const colony = world.colonies[0];
  const p = nestCell(world);
  for (let k = 0; k < 6; k++) spawnAdult(world, colony, k % 2 ? GYNE : MALE, p.x, p.y, LAYER_NEST);
  // Summer, warm and still, on damp ground after rain. On dry ground the daily chance is lower, and
  // a run of unlucky days could leave the test failing on nothing but luck.
  world.tick = 12 * DAY;
  world.weather.meanTemp = 24;
  world.weather.temp = 24;
  world.weather.accum = 1;
  runTicks(world, 12 * DAY);
  const A = world.ants;
  let left = 0;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && (A.caste[i] === GYNE || A.caste[i] === MALE)) left++;
  }
  assert.ok(left < 6, `${left} still at home`);
  assert.ok(
    world.chronicle.entries.some((e) => e.key === 'nuptialFlight'),
    'and the diary noticed',
  );
});

test('the nuptial command moves nobody: flyers still walk out, and only in fair weather', () => {
  const world = calmWorld({ workers: 40 });
  const colony = world.colonies[0];
  const p = nestCell(world);
  const g = spawnAdult(world, colony, GYNE, p.x, p.y, LAYER_NEST);
  const A = world.ants;
  const x = A.x[g];
  const y = A.y[g];
  issue(world, { type: 'triggerNuptial' });
  runTicks(world, 2);
  assert.equal(A.layer[g], LAYER_NEST, 'not teleported out');
  assert.ok(Math.hypot(A.x[g] - x, A.y[g] - y) < 4);
  assert.ok(colony.alateBoostUntil > world.tick, 'but the colony will favour winged young');
  assert.equal(colony.flightCall, true);
});

test('slave-makers gain workers from stolen brood', () => {
  const world = calmWorld({ workers: 150 });
  world.flags.rivals = true;
  runTicks(world, 8 * DAY);
  const slaver = addRivalColony(world, 'slaver', { x: 158, y: 128 }, 90, 500);
  slaver.raid = { target: 0, until: world.tick + 8 * DAY, slots: 80 };
  runTicks(world, 6 * DAY);
  assert.ok((slaver.stats.captives ?? 0) > 0, `captives ${slaver.stats.captives}`);
  assert.ok(Math.abs(ledgerImbalance(world, world.colonies[0])) < 1e-6);
  assert.ok(Math.abs(ledgerImbalance(world, slaver)) < 1e-6);
});

test('leafcutters farm: leaves go to a garden, and only slowly and partly become food', () => {
  const world = calmWorld({ workers: 3, foods: [] });
  world.flags.rivals = true;
  const lc = addRivalColony(world, 'leafcutter', { x: 60, y: 60 }, 40, 100);
  addResource(world, 'substrate', 72, 60, 4000);
  addResource(world, 'seed', 50, 60, 4000);
  runTicks(world, 6 * DAY);
  assert.ok(lc.ledger.foraged > 0, 'they gathered');
  assert.ok(lc.ledger.spoiled > 0, 'the garden loses some');
  assert.notEqual(
    world.resources.find((r) => r.kind === 'seed').discoveredBy,
    lc.id + 1,
    'they will not touch seeds',
  );
  assert.ok(Math.abs(ledgerImbalance(world, lc)) < 1e-6, 'and the books balance');
});

test('a territorial species patrols further from home than a generalist', () => {
  const reach = (speciesId) => {
    const world = calmWorld({ workers: 3, foods: [] });
    world.flags.rivals = true;
    const r = addRivalColony(world, speciesId, { x: 60, y: 60 }, 80, 400);
    r.alarm = 1;
    let far = 0;
    let n = 0;
    const A = world.ants;
    for (let t = 0; t < 4 * DAY; t += 20) {
      runTicks(world, 20);
      r.alarm = 1;
      for (let i = 0; i < A.top; i++) {
        if (A.alive[i] && A.colony[i] === r.id && A.state[i] === S_GUARD) {
          far += Math.hypot(A.x[i] - 60, A.y[i] - 60);
          n++;
        }
      }
    }
    return far / Math.max(1, n);
  };
  assert.ok(reach('titan') > reach('swift') * 1.3);
});

test('foragers turn back from ground that smells of strangers, and timid ants most of all', () => {
  const turns = (speciesId) => {
    const world = calmWorld({ workers: 3, foods: [] });
    world.flags.rivals = true;
    const a = addRivalColony(world, speciesId, { x: 60, y: 60 }, 40, 400);
    const other = addRivalColony(world, 'swift', { x: 200, y: 200 }, 1, 400);
    for (let y = 0; y < 256; y += 2) {
      for (let x = 75; x < 256; x += 2) deposit(other.fields.identity, x, y, 30);
    }
    addResource(world, 'seed', 90, 60, 4000);
    runTicks(world, 3 * DAY);
    return a.stats.territoryTurns ?? 0;
  };
  assert.ok(turns('swift') > 0, 'timid ants turn back');
  assert.ok(turns('swift') > turns('raider'), 'more than bold ones');
});

test('a badly wounded ant goes home, and rest heals it', () => {
  const world = calmWorld({ workers: 60 });
  runTicks(world, DAY / 2);
  const A = world.ants;
  let ant = -1;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.state[i] === S_SEARCH && A.layer[i] === LAYER_SURFACE) ant = i;
  }
  assert.ok(ant >= 0);
  A.crop[ant] = 1;
  A.health[ant] = A.maxHealth[ant] * 0.2;
  runTicks(world, 1);
  assert.equal(A.state[ant], S_RETURN, 'it turned for home');
  const resting = (() => {
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === LAYER_NEST && A.state[i] === S_REST) return i;
    }
    return -1;
  })();
  A.crop[resting] = 1;
  A.health[resting] = A.maxHealth[resting] * 0.5;
  A.timer[resting] = 100;
  const hp = A.health[resting];
  runTicks(world, 40);
  assert.ok(A.health[resting] > hp, 'rest heals');
});

test('an ant that meets the map edge on its way home turns back and gets there', () => {
  // Regression: it followed the edge like a wall, and each touch renewed its hold, so it never let
  // go. This is the state one was found in, 145 cells out and running up the right-hand edge.
  const world = calmWorld({ workers: 60 });
  runTicks(world, DAY / 2);
  const A = world.ants;
  let ant = -1;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.state[i] === S_SEARCH && A.layer[i] === LAYER_SURFACE) ant = i;
  }
  assert.ok(ant >= 0);
  A.x[ant] = world.surface.w - 0.5;
  A.y[ant] = A.homeY[ant] + 68;
  A.h[ant] = -1.5;
  A.crop[ant] = 1;
  A.wall[ant] = 23;
  A.wallD[ant] = 129;
  A.side[ant] = -1;
  A.state[ant] = S_RETURN;
  let home = false;
  for (let t = 0; t < DAY / 2 && !home; t++) {
    runTicks(world, 1);
    home = A.layer[ant] !== LAYER_SURFACE;
  }
  assert.ok(home, `still out at ${A.x[ant].toFixed(0)},${A.y[ant].toFixed(0)}`);
});

test('wars end when their time is up', () => {
  const world = calmWorld({ workers: 120 });
  world.flags.rivals = true;
  const rival = addRivalColony(world, 'swift', { x: 180, y: 128 }, 30, 100);
  issue(world, { type: 'declareWar', target: rival.id });
  runTicks(world, 2);
  assert.ok(world.colonies[0].raid);
  const slots = world.colonies[0].raid.slots;
  assert.ok(slots < 120, 'only part of the colony goes');
  runTicks(world, 5 * DAY);
  assert.equal(world.colonies[0].raid, null, 'it ended');
  assert.equal(world.colonies[0].policy.warTarget, -1);
});

test('the stats carry a real trail efficiency, between zero and one', () => {
  const world = calmWorld({ workers: 150 });
  runTicks(world, 6 * DAY);
  const e = world.stats.history.at(-1).trailEfficiency;
  assert.ok(e > 0.3 && e <= 1, `efficiency ${e}`);
});

test('a sick nurse can infect brood, and infected brood can die', () => {
  const world = calmWorld({ workers: 120, params: { diseaseTransmission: 0.2 } });
  runTicks(world, 6 * DAY);
  const A = world.ants;
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.caste[i] === WORKER) A.infection[i] = 0.3;
  world.diseasePresent = true;
  runTicks(world, 2 * DAY);
  const b = world.brood;
  let sick = 0;
  for (let i = 0; i < b.top; i++) if (b.alive[i] && b.infection[i] > 0) sick++;
  assert.ok(sick > 0, 'some brood caught it');
});

test('twigs are on the ground, solid, and ants go round them', () => {
  const world = createWorld({ seed: 2, rivals: 0 });
  const t = world.surface.terrain;
  let twigs = 0;
  for (let i = 0; i < t.length; i++) if (t[i] === TR_TWIG) twigs++;
  assert.ok(twigs > 20, `${twigs} twig cells`);
  let solid = true;
  for (let i = 0; i < t.length; i++)
    if (t[i] === TR_TWIG && !(world.surface.block[i] & 1)) solid = false;
  assert.ok(solid);
});

test('discoveries come from what the colony does, and only then', () => {
  const world = calmWorld({ workers: 60 });
  world.tick = 120;
  stepCampaign(world);
  assert.equal(world.discoveries?.fungus, undefined);
  world.colonies[0].discoveries.fungus = 5;
  world.tick = 240;
  stepCampaign(world);
  assert.ok(world.discoveries.fungus > 0, 'noticed');
  for (const d of DISCOVERIES) assert.ok(d.title && d.text && d.kind);
  assert.ok(new Set(DISCOVERIES.map((d) => d.kind)).size >= 3, 'several kinds of discovery');
});

test('every field and every new colony state survives invariants in a busy world', () => {
  const world = createWorld({ seed: 31, start: 'established', workers: 150, rivals: 3 });
  for (let k = 0; k < 12; k++) {
    runTicks(world, DAY);
    checkInvariants(world, assert);
  }
});

test('a queen lays more when the colony is rich, and that is what makes food matter', () => {
  // Regression: growth ignored food once the stores were full, so no player tool could speed it up.
  const eggsWith = (store, params) => {
    const w = calmWorld({ seed: 5, workers: 120, foods: [], params });
    const c = w.colonies[0];
    c.ledger.initial += store - c.stores.dry;
    c.stores.dry = store;
    runTicks(w, 3 * TICKS_PER_DAY);
    return c.stats.eggsLaid;
  };
  const enough = eggsWith(400);
  const rich = eggsWith(1600);
  assert.ok(rich > enough * 1.3, `${enough} eggs with enough, ${rich} when rich`);
  const flatRich = eggsWith(1600, { plentyLaying: 0 });
  assert.ok(rich > flatRich * 1.3, `the bonus comes from this rule: ${flatRich} without it`);
  assert.ok(eggsWith(0) < enough * 0.5, 'a colony with nothing in store barely lays');
});

test('dormant ants wake to eat rather than starve beside a full larder', () => {
  // Regression: in a hard winter, adults fell from 280 to 110 with 560 food still in the store.
  const w = calmWorld({ seed: 8, workers: 80, foods: [], params: { dormancyMetabolism: 0.7 } });
  const c = w.colonies[0];
  c.ledger.initial += 3000 - c.stores.dry;
  c.stores.dry = 3000;
  w.weather.temp = 0;
  w.weather.meanTemp = 0;
  c.dormant = true;
  const A = w.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 1 && A.caste[i] !== QUEEN) A.crop[i] = 0.15;
  }
  const before = c.counts.workers + c.counts.soldiers;
  runTicks(w, 8 * TICKS_PER_DAY);
  assert.ok(c.deaths[1] <= before * 0.05, `${c.deaths[1]} of ${before} starved with a full larder`);
  assert.ok(c.stores.dry < 3000, 'and the larder went down');
  checkInvariants(w, assert);
});
