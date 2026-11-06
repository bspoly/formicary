// The master step. See DESIGN.md section 1 for the order and the reason for it.
import { buildSpatial } from '../ants/spatial.js';
import { stepAnts } from '../ants/brain.js';
import { PHEROMONE_INTERVAL } from '../data/constants.js';
import { stepSurfaceFields } from '../pheromone/fields.js';
import { refreshResourceGrid, stepResources } from '../surface/resources.js';

/** One tick of a world. */
export function stepWorld(world) {
  world.tick++;
  if (world.cache.resDirty) refreshResourceGrid(world);
  if (world.tick % PHEROMONE_INTERVAL === 0) stepSurfaceFields(world);
  buildSpatial(world);
  stepAnts(world);
  stepResources(world);
}

export function runTicks(world, n) {
  for (let k = 0; k < n; k++) stepWorld(world);
}
