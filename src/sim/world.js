// World creation. See DESIGN.md: the world is plain data, so it can be hashed, saved and cloned.
import { createAntPool } from '../ants/pool.js';
import { spawnAdult } from '../ants/spawn.js';
import { createBroodPool } from '../brood/brood.js';
import { createColony } from '../colony/colony.js';
import { createGenome } from '../colony/genetics.js';
import {
  LAYER_NEST,
  MAX_ANTS,
  QUEEN,
  SAVE_VERSION,
  SOLDIER,
  SURFACE_H,
  SURFACE_W,
  WORKER,
  rivalCapFor,
} from '../data/constants.js';
import { designSpecies } from '../data/species.js';
import { defaultParams } from '../data/tunables.js';
import { rebuildNav } from '../nest/nest.js';
import {
  carveEstablishedNest,
  carveFoundingChamber,
  createNest,
  randomChamberCell,
} from '../nest/nest.js';
import { createSharedFields } from '../pheromone/fields.js';
import { initColonyStats, placeRivals } from '../rivals/rivals.js';
import { seedEcology } from '../surface/ecology.js';
import { addResource } from '../surface/resources.js';
import { createSurface } from '../surface/surface.js';
import { chooseNestSite, generateTerrain } from '../surface/terrain.js';
import { createWeather } from '../surface/weather.js';
import { createRng, deriveRng, rand } from './rng.js';
import { createStats } from './stats.js';
import { createChronicle } from '../chronicle/chronicle.js';
import { updateCounts } from '../colony/demographics.js';

const FLAT_ELEVATION = 0.6;
const FOUNDING_RESERVES = 18;
const ESTABLISHED_FOOD_PER_ANT = 1.1;
const SOLDIER_START_SHARE = 0.08;

const DEFAULT_FLAGS = {
  lifecycle: true,
  weather: true,
  hazards: true,
  rivals: true,
  ecology: true,
  chronicle: true,
};

/**
 * Options: seed, params (tunable overrides), start ('foundress' | 'established'),
 * workers (established only), rivals (count), flags, w, h, flat (bare ground, for tests).
 */
export function createWorld(opts = {}) {
  const seed = opts.seed ?? 1;
  const w = opts.w ?? SURFACE_W;
  const h = opts.h ?? SURFACE_H;
  const world = {
    version: SAVE_VERSION,
    seed,
    tick: 0,
    rng: createRng(seed),
    params: defaultParams(opts.params),
    flags: { ...DEFAULT_FLAGS, ...opts.flags },
    mode: opts.mode ?? 'sandbox',
    surface: createSurface(w, h),
    fields: createSharedFields(w, h),
    ants: createAntPool(opts.capacity ?? MAX_ANTS),
    brood: createBroodPool(),
    colonies: [],
    resources: [],
    hazards: [],
    corpses: [],
    weather: createWeather(),
    activity: 1,
    commands: [],
    chronicleEvents: [],
    foodWorld: { created: 0, harvested: 0, decayed: 0 },
    nextResourceId: 1,
    nextHazardId: 1,
    stats: createStats(),
    chronicle: createChronicle(deriveRng(seed, 'chronicle')),
    diseasePresent: false,
    cache: { resDirty: true },
  };
  // Bare test ground is dry, level and fit to nest on.
  if (opts.flat) world.surface.elevation.fill(FLAT_ELEVATION);
  const features = opts.flat ? { beds: [] } : generateTerrain(world);
  world.features = features;

  const site = opts.nestSite ?? chooseNestSite(world);
  const colony = createColony(world, 0, 'player', site, {
    abstractNest: false,
    genome: createGenome(world.rng),
    name: opts.colonyName ?? 'The Colony',
  });
  if (opts.species) {
    // Kept on the colony by itself, so that a save can rebuild the species from the table and this.
    colony.speciesOverrides = designSpecies(opts.species);
    colony.species = { ...colony.species, ...colony.speciesOverrides };
    if (colony.speciesOverrides.name) colony.name = colony.speciesOverrides.name;
  }
  initColonyStats(colony);
  colony.queenSignal = 1;
  colony.digNeed = 0;
  colony.brushTrust = 1;
  colony.nest = createNest(world, site.x, site.y);
  colony.entrances[0].nx = colony.nest.entrances[0].nx;
  world.colonies.push(colony);

  const start = opts.start ?? 'foundress';
  const queenRoom =
    start === 'established' ? carveEstablishedNest(colony.nest) : carveFoundingChamber(colony.nest);
  const qc = randomChamberCell(world, colony.nest, queenRoom);
  const q = spawnAdult(
    world,
    colony,
    QUEEN,
    (qc % colony.nest.w) + 0.5,
    Math.floor(qc / colony.nest.w) + 0.5,
    LAYER_NEST,
  );
  world.ants.crop[q] = 1;

  if (start === 'established') {
    const count = opts.workers ?? 60;
    const food = count * ESTABLISHED_FOOD_PER_ANT + 20;
    colony.stores.dry = food;
    let cropTotal = 1;
    for (let k = 0; k < count; k++) {
      const c = randomChamberCell(world, colony.nest, queenRoom);
      const caste = rand(world.rng) < SOLDIER_START_SHARE ? SOLDIER : WORKER;
      const i = spawnAdult(
        world,
        colony,
        caste,
        (c % colony.nest.w) + 0.5,
        Math.floor(c / colony.nest.w) + 0.5,
        LAYER_NEST,
      );
      if (i < 0) break;
      world.ants.age[i] = rand(world.rng) * world.ants.life[i] * 0.7;
      world.ants.crop[i] = 0.6;
      cropTotal += 0.6;
    }
    colony.ledger.initial = food + cropTotal;
  } else {
    // A founding queen lives off the fat and wing muscles she brought with her.
    colony.stores.dry = FOUNDING_RESERVES;
    colony.ledger.initial = FOUNDING_RESERVES + 1;
  }

  rebuildNav(world, colony.nest);
  if (!opts.flat && world.flags.ecology) seedEcology(world, features);
  for (const f of opts.foods ?? [])
    addResource(world, f.kind ?? 'seed', f.x, f.y, f.amount ?? 200, f);
  const rivals = opts.rivals ?? 2;
  if (world.flags.rivals && rivals > 0) placeRivals(world, Math.min(rivals, rivalCapFor(w, h)));
  updateCounts(world);
  return world;
}
