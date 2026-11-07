// A colony: its species, genome, stores, ledger and the chemical fields it owns.
import { NUM_TASKS } from '../data/constants.js';
import { SPECIES } from '../data/species.js';
import { createColonyFields } from '../pheromone/fields.js';

export function createColony(world, id, speciesId, entrance, opts = {}) {
  const species = SPECIES[speciesId];
  const colony = {
    id,
    speciesId,
    species,
    abstractNest: opts.abstractNest ?? true,
    immortal: opts.immortal ?? false,
    extinct: false,
    entrances: [{ x: entrance.x, y: entrance.y, nx: 0, open: true }],
    fields: createColonyFields(world.surface.w, world.surface.h),
    stores: { dry: 0, wet: 0 },
    fungus: { substrate: 0, biomass: 0 },
    // See DESIGN.md section 5. The food equation must balance for every colony at every tick.
    ledger: {
      initial: 0,
      foraged: 0,
      recycled: 0,
      metabolised: 0,
      broodFed: 0,
      spoiled: 0,
      lost: 0,
    },
    dayForaged: 0,
    dayDirect: 0,
    dayWalked: 0,
    surfaceDead: 0,
    reports: [],
    reportAt: 0,
    flightCall: false,
    deathsToday: 0,
    stimuli: new Float64Array(NUM_TASKS),
    policy: { taskBias: new Float64Array(NUM_TASKS).fill(1), soldierBias: 1, warTarget: -1 },
    counts: {
      workers: 0,
      soldiers: 0,
      queens: 0,
      males: 0,
      gynes: 0,
      eggs: 0,
      larvae: 0,
      pupae: 0,
      byTask: new Int32Array(NUM_TASKS),
      total: 0,
    },
    deaths: new Int32Array(16),
    discoveries: {},
    genome: opts.genome ?? null,
    parent: opts.parent ?? -1,
    name: opts.name ?? species.name,
    nest: null,
    home: null,
    waste: 0,
    alarm: 0,
    alarmAtHome: 0,
  };
  return colony;
}

/**
 * Daughter colonies smell close enough to home that they do not fight their parent, or each other.
 * This is how supercolonies form in real invasive ants: nest-mate recognition stops marking the
 * boundary, and one family can spread across a whole garden.
 */
export function rootOf(world, colony) {
  let c = colony;
  while (c.parent !== undefined && c.parent >= 0) c = world.colonies[c.parent];
  return c.id;
}

export const areKin = (world, a, b) => a === b || rootOf(world, a) === rootOf(world, b);

/** Total food currently held by a colony, in every form it can take. */
export function colonyFoodHeld(world, colony) {
  const A = world.ants;
  let held =
    colony.stores.dry + colony.stores.wet + colony.fungus.substrate + colony.fungus.biomass;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.colony[i] !== colony.id) continue;
    held += A.crop[i];
    if (A.loadType[i] >= 1 && A.loadType[i] <= 3) held += A.load[i];
  }
  return held;
}

/** The difference between the two sides of the conservation equation. Should be about zero. */
export function ledgerImbalance(world, colony) {
  const l = colony.ledger;
  const sources = l.initial + l.foraged + l.recycled;
  const sinks = colonyFoodHeld(world, colony) + l.metabolised + l.broodFed + l.spoiled + l.lost;
  return sources - sinks;
}
