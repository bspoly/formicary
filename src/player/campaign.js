// Runs scenarios and achievements. Pure reads of the world, plus a small progress record inside it.
import { ACHIEVEMENTS, DISCOVERIES, scenarioById, scenarioOutcome } from '../data/campaign.js';
import { TICKS_PER_DAY } from '../data/constants.js';
import { updateCounts } from '../colony/demographics.js';
import { addRivalColony } from '../rivals/rivals.js';
import { createWorld } from '../sim/world.js';
import { rand } from '../sim/rng.js';
import { addResource } from '../surface/resources.js';
import { stepWorld } from '../sim/step.js';

const CHECK_PERIOD = 120;
const LOW_NEST_ELEVATION_DROP = 0.12;
const LOW_NEST_RADIUS = 24;
const SPILLS = 6;

/** Creates a scenario world. Used by the menu and by tests. */
export function createScenarioWorld(id, seed = 1) {
  const sc = scenarioById(id);
  if (!sc) throw new Error(`No scenario called ${id}`);
  const setup = sc.setup;
  const world = createWorld({
    seed,
    mode: 'campaign',
    start: setup.start,
    workers: setup.workers,
    rivals: setup.rivalSpecies ? 0 : setup.rivals,
    params: setup.params,
  });
  world.scenario = { id, status: 'playing', startTick: 0 };
  // Free food would settle any goal that food can reach, which is most of them.
  world.rules = { placedFood: false };
  const home = world.colonies[0].entrances[0];
  if (setup.rivalSpecies) {
    const s = world.surface;
    let site = null;
    for (let k = 0; k < 60 && !site; k++) {
      const a = rand(world.rng) * 2 * Math.PI;
      const x = Math.round(home.x + Math.cos(a) * setup.rivalDistance);
      const y = Math.round(home.y + Math.sin(a) * setup.rivalDistance);
      if (x > 8 && y > 8 && x < s.w - 8 && y < s.h - 8 && !s.block[y * s.w + x]) site = { x, y };
    }
    world.flags.rivals = true;
    const rival = addRivalColony(
      world,
      setup.rivalSpecies,
      site ?? { x: 20, y: 20 },
      setup.rivalWorkers,
      setup.rivalWorkers,
    );
    if (setup.raidsFrom !== undefined) rival.raidsFrom = setup.raidsFrom;
  }
  if (setup.lowNest) {
    const s = world.surface;
    for (let y = 0; y < s.h; y++) {
      for (let x = 0; x < s.w; x++) {
        if (Math.hypot(x - home.x, y - home.y) < LOW_NEST_RADIUS)
          s.elevation[y * s.w + x] -= LOW_NEST_ELEVATION_DROP;
      }
    }
  }
  if (setup.humanGarden) {
    world.humanGarden = true;
    for (let k = 0; k < SPILLS; k++) {
      const x = 12 + rand(world.rng) * (world.surface.w - 24);
      const y = 12 + rand(world.rng) * (world.surface.h - 24);
      if (!world.surface.block[(y | 0) * world.surface.w + (x | 0)])
        addResource(world, 'scraps', x, y, 60);
    }
  }
  if (setup.startDay) {
    // Fast-forward the calendar only, by running the world quietly. It keeps every system honest.
    world.flags.hazards = false;
    const ticks = setup.startDay * TICKS_PER_DAY;
    for (let t = 0; t < ticks; t++) stepWorld(world);
    world.flags.hazards = true;
    world.chronicleEvents.length = 0;
  }
  if (setup.larder !== undefined) {
    // Whatever the colony had saved beyond this is gone, and the ledger records where it went.
    const colony = world.colonies[0];
    const excess = Math.max(0, colony.stores.dry - setup.larder);
    colony.stores.dry -= excess;
    colony.ledger.lost += excess;
  }
  updateCounts(world);
  return world;
}

function checkScenario(world) {
  const s = world.scenario;
  if (!s || s.status !== 'playing') return;
  const sc = scenarioById(s.id);
  if (!sc) return;
  const outcome = scenarioOutcome(sc, world);
  if (!outcome) return;
  s.status = outcome;
  s.endTick = world.tick;
  world.chronicleEvents.push({
    type: 'scenarioEnd',
    won: outcome === 'won',
    id: s.id,
    tick: world.tick,
  });
}

function checkAchievements(world) {
  world.achievements = world.achievements ?? {};
  for (const a of ACHIEVEMENTS) {
    if (world.achievements[a.id]) continue;
    if (a.check(world)) {
      world.achievements[a.id] = world.tick;
      world.chronicleEvents.push({
        type: 'achievement',
        id: a.id,
        title: a.title,
        tick: world.tick,
      });
    }
  }
}

function checkDiscoveries(world) {
  const colony = world.colonies[0];
  if (!colony.nest) return;
  world.discoveries = world.discoveries ?? {};
  for (const d of DISCOVERIES) {
    if (world.discoveries[d.id] || !d.check(world)) continue;
    world.discoveries[d.id] = world.tick;
    world.chronicleEvents.push({
      type: 'discovery',
      id: d.id,
      title: d.title,
      text: d.text,
      tick: world.tick,
    });
  }
}

export function stepCampaign(world) {
  if (world.tick % CHECK_PERIOD !== 0) return;
  checkDiscoveries(world);
  checkAchievements(world);
  checkScenario(world);
}
