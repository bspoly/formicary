// A bare test world: no weather, hazards or lifecycle, just foragers, food and obstacles.
// The trail benchmark and pheromone tests use it, and it runs the same brain as the full game.
import {
  L_NONE,
  LAYER_SURFACE,
  MAX_ANTS,
  S_SEARCH,
  T_FORAGE,
  TR_STONE,
  WORKER,
} from '../data/constants.js';
import { allocAnt, createAntPool } from '../ants/pool.js';
import { createColony } from '../colony/colony.js';
import { createSharedFields } from '../pheromone/fields.js';
import { addResource } from '../surface/resources.js';
import { createSurface, setTerrain } from '../surface/surface.js';
import { createRng, gauss, rand } from './rng.js';
import { arriveAbstractHome } from '../ants/forager.js';
import { defaultParams } from '../data/tunables.js';

export function createArena({
  seed = 1,
  w = 96,
  h = 96,
  solid = null,
  water = null,
  nest,
  foods = [],
  antCount = 60,
  params = {},
  capacity = 4096,
}) {
  const surface = createSurface(w, h);
  const rng = createRng(seed);
  if (solid) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (solid(x, y)) setTerrain(surface, y * w + x, TR_STONE);
      }
    }
  }
  if (water) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (water(x, y)) {
          surface.water[y * w + x] = 1;
          surface.block[y * w + x] |= 2;
        }
      }
    }
  }
  const world = {
    arena: true,
    seed,
    tick: 0,
    rng,
    params: defaultParams(params),
    flags: { lifecycle: false, weather: false, hazards: false, rivals: false, ecology: false },
    surface,
    fields: createSharedFields(w, h),
    ants: createAntPool(Math.min(capacity, MAX_ANTS)),
    colonies: [],
    resources: [],
    hazards: [],
    corpses: [],
    weather: { rain: 0, windX: 0, windY: 0, temp: 22, kind: 'clear' },
    activity: 1,
    commands: [],
    chronicleEvents: [],
    foodWorld: { created: 0, harvested: 0, decayed: 0 },
    nextResourceId: 1,
    cache: { resDirty: true },
    tripLog: [],
    arriveHome: arriveAbstractHome,
  };
  const colony = createColony(world, 0, 'player', nest, { abstractNest: true, immortal: true });
  colony.species = { ...colony.species, homeRest: 2 };
  world.colonies.push(colony);
  for (const f of foods) addResource(world, f.kind ?? 'seed', f.x, f.y, f.amount ?? 1000, f);
  for (let k = 0; k < antCount; k++) spawnArenaAnt(world, colony, nest);
  return world;
}

function spawnArenaAnt(world, colony, nest) {
  const A = world.ants;
  const i = allocAnt(A);
  A.colony[i] = colony.id;
  A.caste[i] = WORKER;
  A.task[i] = T_FORAGE;
  A.state[i] = S_SEARCH;
  A.layer[i] = LAYER_SURFACE;
  A.x[i] = nest.x;
  A.y[i] = nest.y;
  A.homeX[i] = nest.x;
  A.homeY[i] = nest.y;
  A.h[i] = rand(world.rng) * 2 * Math.PI;
  A.size[i] = 1;
  A.noise[i] = Math.max(0.3, 1 + 0.4 * gauss(world.rng));
  A.loadType[i] = L_NONE;
  // A hold-out delays the ant's entry, so that they do not all leave in one wave.
  return i;
}
