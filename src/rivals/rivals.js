// Rival colonies. Above ground they are real ants with real chemistry. Below ground they are a
// small model: a store, a queen's health, and a birth rate limited by food (DECISIONS.md 7).
import {
  D_STARVE,
  LAYER_HOME,
  MAX_COLONIES_EVER,
  rivalCapFor,
  NEED_INTERVAL,
  S_HOME,
  TICKS_PER_DAY,
  WINTER,
  WORKER,
  SOLDIER,
  D_COMBAT,
} from '../data/constants.js';
import { RIVAL_SPECIES } from '../data/species.js';
import { spawnAdult } from '../ants/spawn.js';
import { killAnt } from '../ants/death.js';
import { computeStimuli } from '../ants/tasks.js';
import { areKin, createColony } from '../colony/colony.js';
import { createGenome } from '../colony/genetics.js';
import { chance, pick, rand } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { chooseNestSite, nestSiteNear, searchForNestSite } from '../surface/terrain.js';

const FOUNDING_STORE = 30;
const FOUNDING_WORKERS = 18;
const BIRTH_COST = 1.4;
const BIRTH_PER_DAY_PER_ANT = 0.05;
const BIRTH_FLOOR_PER_DAY = 1.5;
/** Days of food a rival wants before it raises more workers, by season. Autumn is for saving. */
const MIN_RESERVE_DAYS = [3, 5, 30, 99];
const MIN_RAID_WORKERS = 60;
const RAID_DAILY_CHANCE = 0.035;
const RAID_DAYS = 1.5;
const RAID_PARTY_BASE = 4;
const RAID_PARTY_PER_DEFENDER = 0.2;
const RAID_PARTY_SHARE = 0.12;
const RAID_PARTY_MAX = 60;
const RAID_FIRST_DAY = 75;
/** Even peaceable species raid now and then, when they have grown strong enough. */
const RAID_BASE_INCLINATION = 0.15;
/** A rival's ceiling rises as the world ages, so that a young colony has time to establish. */
const RIVAL_GROWTH_DAYS = 160;
const HOME_HEAL_PER_DAY = 0.05;
const MIN_RIVAL_DISTANCE = 75;
const BIVOUAC_DAYS = 6;
const BIVOUAC_MIN_DISTANCE = 40;
const SOLDIER_SHARE = 0.1;
const GARDEN_RATE = 0.002;
const GARDEN_YIELD = 0.85;
const DAUGHTER_WORKERS = 6;
const DAUGHTER_STORE = 12;
const DAUGHTER_MAX_POPULATION = 400;
const MIN_FOUNDING_SPACING = 40;

/** Dead colonies stay on the list, since ids and family trees point at them, but take up no room. */
const hasRoomForRival = (world) =>
  world.colonies.length < MAX_COLONIES_EVER &&
  world.colonies.filter((c) => c.id !== 0 && !c.extinct).length <
    rivalCapFor(world.surface.w, world.surface.h);

/** Adds a rival colony to the world. The colony's id is its index in world.colonies. */
export function addRivalColony(
  world,
  speciesId,
  site,
  workers = FOUNDING_WORKERS,
  store = FOUNDING_STORE,
  opts = {},
) {
  if (!hasRoomForRival(world)) return null;
  const colony = createColony(world, world.colonies.length, speciesId, site, {
    abstractNest: true,
    genome: createGenome(world.rng),
    ...opts,
  });
  colony.home = { health: 1, birthDebt: 0, stolen: 0 };
  colony.stores.dry = store;
  colony.ledger.initial = store;
  colony.queenSignal = 1;
  initColonyStats(colony);
  world.colonies.push(colony);
  for (let k = 0; k < workers; k++) birth(world, colony);
  world.chronicleEvents.push({
    type: 'rivalFounded',
    colony: colony.id,
    speciesId,
    x: site.x,
    y: site.y,
    parent: opts.parent ?? -1,
    tick: world.tick,
  });
  return colony;
}

export function initColonyStats(colony) {
  colony.stats = {
    eggsLaid: 0,
    emerged: 0,
    broodLost: 0,
    broodEaten: 0,
    feedings: 0,
    cellsDug: 0,
    wasteMoved: 0,
    buried: 0,
  };
}

function birth(world, colony) {
  const caste = rand(world.rng) < SOLDIER_SHARE ? SOLDIER : WORKER;
  const home = colony.entrances[0];
  const i = spawnAdult(world, colony, caste, home.x, home.y, LAYER_HOME);
  if (i < 0) return -1;
  world.ants.state[i] = S_HOME;
  world.ants.timer[i] = 1 + Math.floor(rand(world.rng) * 80);
  return i;
}

function extinguish(world, colony, cause) {
  const A = world.ants;
  colony.extinct = true;
  colony.raid = null;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === colony.id) killAnt(world, i, D_COMBAT);
  }
  // With no ants left nothing can read these again, and a long game can see many colonies come and go.
  colony.fields = null;
  world.chronicleEvents.push({
    type: 'rivalFell',
    colony: colony.id,
    speciesId: colony.speciesId,
    cause,
    x: colony.entrances[0].x,
    y: colony.entrances[0].y,
    killer: colony.lastAttacker ?? -1,
    tick: world.tick,
  });
}

function chooseRaidTarget(world, colony) {
  const home = colony.entrances[0];
  let best = null;
  let bestD = Infinity;
  for (const c of world.colonies) {
    if (c === colony || c.extinct || areKin(world, c, colony)) continue;
    const e = c.entrances[0];
    const d = Math.hypot(e.x - home.x, e.y - home.y);
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}

/**
 * A raid is sized to the job: what the colony can spare, and no more than the target calls for. A
 * real raiding column grows as scouts recruit against a large nest, and a small nest draws few.
 */
function raidPartySize(adults, target) {
  const defenders = target.counts.workers + target.counts.soldiers;
  return Math.min(
    RAID_PARTY_MAX,
    RAID_PARTY_BASE + adults * RAID_PARTY_SHARE,
    RAID_PARTY_BASE + defenders * RAID_PARTY_PER_DEFENDER,
  );
}

/** An army ant colony has no nest, only a bivouac, and every few days the whole of it moves on. */
function moveBivouac(world, colony) {
  const avoid = world.colonies.filter((c) => c !== colony && !c.extinct).map((c) => c.entrances[0]);
  const site = chooseNestSite(world, avoid, BIVOUAC_MIN_DISTANCE);
  colony.entrances[0].x = site.x;
  colony.entrances[0].y = site.y;
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.colony[i] === colony.id) {
      A.homeX[i] = site.x;
      A.homeY[i] = site.y;
    }
  }
  world.chronicleEvents.push({
    type: 'bivouacMoved',
    colony: colony.id,
    x: site.x,
    y: site.y,
    tick: world.tick,
  });
}

function dailyDecisions(world, colony) {
  if (colony.species.nomad && Math.floor(world.tick / TICKS_PER_DAY) % BIVOUAC_DAYS === 0) {
    moveBivouac(world, colony);
  }
  const p = world.params;
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  colony.home.health = Math.min(1, colony.home.health + HOME_HEAL_PER_DAY);
  const day = Math.floor(world.tick / TICKS_PER_DAY);
  const warm = world.weather.temp > 10;
  if (colony.raid && world.tick > colony.raid.until) {
    world.chronicleEvents.push({
      type: 'raidEnded',
      colony: colony.id,
      target: colony.raid.target,
      tick: world.tick,
    });
    colony.raid = null;
  }
  const raidChance =
    (colony.species.raidBias + RAID_BASE_INCLINATION) * RAID_DAILY_CHANCE * p.rivalAggression;
  if (
    !colony.raid &&
    warm &&
    day >= (colony.raidsFrom ?? RAID_FIRST_DAY) &&
    adults > MIN_RAID_WORKERS &&
    chance(world.rng, raidChance)
  ) {
    const target = chooseRaidTarget(world, colony);
    if (target) {
      colony.raid = {
        target: target.id,
        until: world.tick + RAID_DAYS * TICKS_PER_DAY,
        slots: raidPartySize(adults, target),
      };
      world.chronicleEvents.push({
        type: 'raidStarted',
        colony: colony.id,
        target: target.id,
        adults,
        tick: world.tick,
      });
    }
  }
}

/** Leafcutters cannot eat what they carry. It goes to a garden, and comes back slowly and in part. */
function farmFungus(colony) {
  const f = colony.fungus;
  const used = f.substrate * GARDEN_RATE;
  if (used <= 0) return;
  f.substrate -= used;
  colony.stores.dry += used * GARDEN_YIELD;
  colony.ledger.spoiled += used * (1 - GARDEN_YIELD);
}

export function stepRival(world, colony) {
  if (colony.extinct) return;
  const p = world.params;
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  const dt = NEED_INTERVAL;
  const winter = seasonOf(world.tick) === WINTER;
  const scale = winter ? p.dormancyMetabolism : 1;
  const need = adults * p.metabolism * colony.species.size * colony.species.burn * scale * dt;
  const eaten = Math.min(need, colony.stores.dry);
  colony.stores.dry -= eaten;
  colony.ledger.metabolised += eaten;
  if (eaten < need) {
    // Not enough food. Deaths in proportion to the shortfall.
    const missing = (need - eaten) / Math.max(need, 1e-9);
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.colony[i] === colony.id && rand(world.rng) < missing * 0.01)
        killAnt(world, i, D_STARVE);
    }
  }
  if (!winter && colony.home.health > 0) {
    const reserveDays = colony.stores.dry / Math.max(1, adults * p.metabolism * TICKS_PER_DAY);
    if (
      reserveDays > MIN_RESERVE_DAYS[seasonOf(world.tick)] &&
      adults <
        colony.species.maxPopulation *
          Math.min(1, 0.25 + world.tick / TICKS_PER_DAY / RIVAL_GROWTH_DAYS)
    ) {
      const perDay =
        (adults * BIRTH_PER_DAY_PER_ANT + BIRTH_FLOOR_PER_DAY) *
        colony.species.growth *
        p.rivalGrowth;
      colony.home.birthDebt += (perDay * dt) / TICKS_PER_DAY;
      while (colony.home.birthDebt >= 1 && colony.stores.dry > BIRTH_COST) {
        colony.home.birthDebt -= 1;
        colony.stores.dry -= BIRTH_COST;
        colony.ledger.broodFed += BIRTH_COST;
        if (birth(world, colony) < 0) break;
        colony.stats.emerged++;
      }
    }
  }
  // Captive brood hatches into workers who feed and fight for their captors. They cost nothing to
  // raise, since another colony already paid for them. That is the whole slave-maker strategy.
  while (colony.home.stolen >= 1) {
    colony.home.stolen--;
    colony.stats.captives = (colony.stats.captives ?? 0) + 1;
    if (birth(world, colony) < 0) break;
  }
  if (colony.species.farmer) farmFungus(colony);
  if (world.tick % TICKS_PER_DAY === 0) dailyDecisions(world, colony);
  computeStimuli(world, colony);
  if (colony.home.health <= 0 || (adults === 0 && colony.stores.dry < BIRTH_COST)) {
    extinguish(world, colony, colony.home.health <= 0 ? 'raid' : 'starvation');
  }
}

/** A surviving young queen starts a daughter colony, if there is room on the map. */
export function foundDaughterColony(world, parent, x, y) {
  const avoid = world.colonies.filter((c) => !c.extinct).map((c) => c.entrances[0]);
  const site =
    hasRoomForRival(world) &&
    (nestSiteNear(world, x, y, avoid, MIN_FOUNDING_SPACING) ??
      searchForNestSite(world, avoid, MIN_FOUNDING_SPACING));
  if (!site) {
    world.chronicleEvents.push({
      type: 'noRoomForQueen',
      colony: parent.id,
      x,
      y,
      tick: world.tick,
    });
    return null;
  }
  const colony = addRivalColony(world, parent.speciesId, site, DAUGHTER_WORKERS, DAUGHTER_STORE, {
    parent: parent.id,
    name: `Daughter of the ${parent.species.name}`,
  });
  const limits = { maxPopulation: DAUGHTER_MAX_POPULATION, polygyne: false };
  colony.species = { ...colony.species, ...limits };
  colony.speciesOverrides = { ...parent.speciesOverrides, ...limits };
  world.hasKin = true;
  return colony;
}

/** Places the map's starting rivals. */
export function placeRivals(world, count) {
  const placed = world.colonies.map((c) => c.entrances[0]);
  for (let k = 0; k < count; k++) {
    const site = chooseNestSite(world, placed, MIN_RIVAL_DISTANCE);
    const speciesId = pick(world.rng, RIVAL_SPECIES);
    const colony = addRivalColony(world, speciesId, site);
    if (colony) placed.push(site);
  }
}
