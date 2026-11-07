// The master step. See DESIGN.md section 1 for the order and the reason for it.
import { stepAnts } from '../ants/brain.js';
import { buildSpatial } from '../ants/spatial.js';
import { stepCarriedResources } from '../ants/surfaceAnt.js';
import { stepBrood } from '../brood/brood.js';
import { applyCommands } from '../player/commands.js';
import { stepCampaign } from '../player/campaign.js';
import { stepChronicle } from '../chronicle/chronicle.js';
import { stepColonyNeeds, updateCounts } from '../colony/demographics.js';
import { NEED_INTERVAL, PHEROMONE_INTERVAL, TICKS_PER_DAY } from '../data/constants.js';
import { dailyNest, stepClimate, stepDoors, stepFlood } from '../nest/climate.js';
import { rebuildNav } from '../nest/nest.js';
import { stepField } from '../pheromone/field.js';
import { rateOf, stepSurfaceFields } from '../pheromone/fields.js';
import { stepRival } from '../rivals/rivals.js';
import { stepEcology } from '../surface/ecology.js';
import { stepHazards } from '../surface/hazards.js';
import { refreshResourceGrid, stepResources } from '../surface/resources.js';
import { stepWeather } from '../surface/weather.js';
import { sampleDay } from './stats.js';

const NAV_REBUILD_PERIOD = 6;

function stepNestFields(world, nest) {
  const f = nest.fields;
  for (const name in f) {
    const field = f[name];
    if (world.tick % field.interval !== 0) continue;
    const r = rateOf(name === 'alarm' || name === 'death' ? name : name, world.params);
    stepField(field, {
      diff: r.diff * field.interval,
      evap: Math.min(1, r.evap * field.interval),
      block: nest.surfaceBlock,
      blockMask: 1,
    });
  }
}

/** One tick of a world. */
export function stepWorld(world) {
  world.tick++;
  applyCommands(world);
  const flags = world.flags;
  const player = world.colonies[0];
  if (flags.weather) stepWeather(world);
  if (world.cache.resDirty) refreshResourceGrid(world);
  if (world.tick % PHEROMONE_INTERVAL === 0) stepSurfaceFields(world);
  buildSpatial(world);
  if (flags.lifecycle && world.tick % NEED_INTERVAL === 0) {
    stepColonyNeeds(world);
    if (flags.rivals)
      for (let k = 1; k < world.colonies.length; k++) stepRival(world, world.colonies[k]);
  }
  if (flags.lifecycle && player.nest) {
    const nest = player.nest;
    if (nest.dirty && (world.tick % NAV_REBUILD_PERIOD === 0 || !world.cache.nav))
      rebuildNav(world, nest);
    stepNestFields(world, nest);
  }
  stepAnts(world);
  if (flags.lifecycle) {
    stepBrood(world);
    if (player.nest) {
      stepClimate(world, player);
      stepDoors(world, player);
      stepFlood(world, player);
      dailyNest(world, player);
    }
  }
  stepCarriedResources(world);
  if (flags.ecology) stepEcology(world);
  stepResources(world);
  if (flags.hazards) stepHazards(world);
  if (flags.lifecycle && world.tick % TICKS_PER_DAY === 0) {
    updateCounts(world);
    sampleDay(world);
  }
  if (flags.chronicle) {
    stepCampaign(world);
    stepChronicle(world);
  } else {
    world.chronicleEvents.length = 0;
  }
}

export function runTicks(world, n) {
  for (let k = 0; k < n; k++) stepWorld(world);
}
