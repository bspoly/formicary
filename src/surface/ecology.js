// What appears in the world and when. All of it enters through the world's food ledger.
import {
  BLOCK_SOLID,
  BLOCK_WATER,
  SPRING,
  TICKS_PER_DAY,
  TR_FLOWERS,
  TR_LITTER,
  TR_PATH,
  WINTER,
  areaScaleOf,
} from '../data/constants.js';
import { FOOD_TYPES } from '../data/food.js';
import { rand, range } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { addResource } from './resources.js';

/** Average piles per day, by season [spring, summer, autumn, winter]. */
const SPAWN_RATES = {
  seed: [3, 4, 7, 0.2],
  insect: [3, 4.5, 3, 0],
  fruit: [0, 1, 2.5, 0],
  substrate: [0.3, 0.3, 0.8, 0],
  scraps: [0.08, 0.14, 0.08, 0.02],
};
const MAX_RESOURCES = 160;
const SUGAR_DAILY_CHANCE = 0.35;
const SCRAPS_DAILY_CHANCE = 0.25;
const FLOWER_PATCHES_PER_BED = 3;
const NECTAR_SEASONS = [true, true, false, false];
const HERD_START = 12;
const HERD_GROWTH = 0.04;
const HERD_DECAY = 0.05;
const HERD_MAX = 60;
const HONEYDEW_PER_APHID = 0.5;
const TENDED_MULTIPLIER = 2.5;
const TENDED_WINDOW = TICKS_PER_DAY;
const APHID_DAILY_CHANCE = [0.25, 0.25, 0.05, 0];
const MAX_HERDS = 5;

function findSpot(world, preferred) {
  const s = world.surface;
  for (let k = 0; k < 60; k++) {
    const x = range(world.rng, 4, s.w - 4);
    const y = range(world.rng, 4, s.h - 4);
    const i = (y | 0) * s.w + (x | 0);
    if (s.block[i] & (BLOCK_SOLID | BLOCK_WATER)) continue;
    if (preferred !== undefined && k < 40 && s.terrain[i] !== preferred) continue;
    return { x, y };
  }
  return null;
}

/**
 * The cap bounds memory, and must never decide what is on the map. If it stopped new food from
 * appearing, piles out of every colony's reach would fill the list, and a nest would starve years
 * later with the map full of food. So at the cap, the pile left alone the longest makes way.
 */
function makeRoom(world) {
  const list = world.resources;
  let stale = -1;
  let oldest = Infinity;
  for (let k = 0; k < list.length; k++) {
    const r = list[k];
    if (r.regen > 0 || r.placed || r.carriers > 0) continue;
    const seen = Math.max(r.lastVisit, r.bornAt ?? 0);
    if (seen < oldest) {
      oldest = seen;
      stale = k;
    }
  }
  if (stale < 0) return false;
  world.foodWorld.decayed += list[stale].amount;
  list.splice(stale, 1);
  world.cache.resDirty = true;
  return true;
}

const areaOf = (world) => areaScaleOf(world.surface.w, world.surface.h);

function spawn(world, kind, preferred) {
  if (world.resources.length >= MAX_RESOURCES * areaOf(world) && !makeRoom(world)) return null;
  const spot = findSpot(world, preferred);
  if (!spot) return null;
  const t = FOOD_TYPES[kind];
  const amount = range(world.rng, t.amount[0], t.amount[1]);
  return addResource(world, kind, spot.x, spot.y, amount);
}

/** Flowers come back each spring. */
function reviveFlowers(world) {
  for (const r of world.resources) {
    if (r.kind === 'nectar') {
      r.regen = FOOD_TYPES.nectar.regen * world.params.resourceAbundance;
    }
  }
}

function stepAphids(world) {
  const season = seasonOf(world.tick);
  let herds = 0;
  for (const r of world.resources) {
    if (r.kind !== 'honeydew') continue;
    herds++;
    const tended = world.tick - r.lastVisit < TENDED_WINDOW && r.lastVisit >= 0;
    if (tended) {
      r.herd = Math.min(HERD_MAX, r.herd * (1 + HERD_GROWTH));
      r.tended++;
      if (r.tended === 8 && r.discoveredBy) {
        world.chronicleEvents.push({
          type: 'aphidsHerded',
          colony: r.discoveredBy - 1,
          x: r.x,
          y: r.y,
          herd: r.herd,
          tick: world.tick,
        });
        const colony = world.colonies[r.discoveredBy - 1];
        if (colony) colony.discoveries.aphids = world.tick;
      }
    } else {
      r.herd *= 1 - HERD_DECAY;
    }
    if (season === WINTER) r.herd *= 0.8;
    // Honeydew is produced in proportion to the herd, and more of it when ants are milking them.
    r.regen =
      r.herd *
      HONEYDEW_PER_APHID *
      (tended ? TENDED_MULTIPLIER : 1) *
      world.params.resourceAbundance;
    r.max = 6 + r.herd;
    if (r.herd < 1) r.regen = 0;
  }
  const area = areaOf(world);
  if (herds < MAX_HERDS * area && rand(world.rng) < APHID_DAILY_CHANCE[season] * area) {
    const r = spawn(world, 'honeydew', TR_FLOWERS);
    if (r) {
      r.herd = HERD_START;
      r.regen = 1;
    }
  }
}

function dailySpawn(world) {
  const season = seasonOf(world.tick);
  const abundance = world.params.resourceAbundance;
  for (const kind in SPAWN_RATES) {
    let expect = SPAWN_RATES[kind][season] * abundance * areaOf(world);
    const preferred = kind === 'substrate' ? TR_LITTER : kind === 'scraps' ? TR_PATH : undefined;
    while (expect > 0) {
      if (rand(world.rng) < expect) spawn(world, kind, preferred);
      expect -= 1;
    }
  }
  for (const r of world.resources) {
    if (r.kind === 'nectar') {
      r.regen = NECTAR_SEASONS[season] ? FOOD_TYPES.nectar.regen * abundance : 0;
    }
  }
  if (season === SPRING) reviveFlowers(world);
  if (world.humanGarden) {
    // People drop things. Only near the path, and rich enough to be worth dying for.
    if (rand(world.rng) < SUGAR_DAILY_CHANCE) spawn(world, 'sugar', TR_PATH);
    if (rand(world.rng) < SCRAPS_DAILY_CHANCE) spawn(world, 'scraps', TR_PATH);
  }
  stepAphids(world);
}

/** Puts in the flower patches, and some food for the colony to find on day one. */
export function seedEcology(world, features) {
  const s = world.surface;
  for (const bed of features.beds) {
    for (let k = 0; k < FLOWER_PATCHES_PER_BED; k++) {
      const a = rand(world.rng) * 2 * Math.PI;
      const d = rand(world.rng) * bed.r * 0.7;
      const x = bed.x + Math.cos(a) * d;
      const y = bed.y + Math.sin(a) * d;
      const i = (y | 0) * s.w + (x | 0);
      if (i < 0 || i >= s.block.length || s.block[i]) continue;
      addResource(world, 'nectar', x, y, range(world.rng, 20, 40));
    }
  }
  const area = areaOf(world);
  for (let k = 0; k < 14 * area; k++) spawn(world, 'seed');
  for (let k = 0; k < 3 * area; k++) spawn(world, 'insect');
}

export function stepEcology(world) {
  if (world.tick % TICKS_PER_DAY === 2) dailySpawn(world);
}
