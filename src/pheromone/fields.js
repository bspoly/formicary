// The chemical inventory of the world, and the per-tick update of all fields.
import { BLOCK_SOLID, PHEROMONE_INTERVAL } from '../data/constants.js';
import { createField, stepField } from './field.js';

const FLOW = PHEROMONE_INTERVAL;

/** Fields owned by each colony. Rates of `food` and `home` come from tunables. */
export function createColonyFields(w, h) {
  return {
    food: createField(w, h, { max: 60, interval: FLOW }),
    home: createField(w, h, { max: 60, interval: FLOW }),
    recruit: createField(w, h, { max: 40, interval: FLOW }),
    identity: createField(w, h, { max: 30, interval: FLOW * 4 }),
  };
}

/** Fields shared by everybody on the surface. */
export function createSharedFields(w, h) {
  return {
    alarm: createField(w, h, { max: 40, interval: FLOW }),
    danger: createField(w, h, { max: 40, interval: FLOW * 2 }),
    death: createField(w, h, { max: 40, interval: FLOW * 2 }),
    attract: createField(w, h, { max: 40, interval: FLOW * 2 }),
    repel: createField(w, h, { max: 40, interval: FLOW * 2 }),
  };
}

/** Fields inside the nest. They use the nest grid. Air-only flow is enforced by the block mask. */
export function createNestFields(w, h) {
  return {
    brood: createField(w, h, { max: 40, interval: FLOW * 2 }),
    queen: createField(w, h, { max: 40, interval: FLOW * 2 }),
    death: createField(w, h, { max: 40, interval: FLOW * 2 }),
    alarm: createField(w, h, { max: 40, interval: FLOW }),
  };
}

/** Per-tick evaporation and diffusion for chemicals that are not tunable. */
const FIXED = {
  recruit: { evap: 0.012, diff: 0.05 },
  identity: { evap: 0.00025, diff: 0.01 },
  alarm: { evap: 0.02, diff: 0.09 },
  danger: { evap: 0.0009, diff: 0.012 },
  death: { evap: 0.0012, diff: 0.02 },
  attract: { evap: 0.0006, diff: 0.008 },
  repel: { evap: 0.0006, diff: 0.008 },
  brood: { evap: 0.01, diff: 0.08 },
  queen: { evap: 0.01, diff: 0.08 },
};

export function rateOf(name, params) {
  if (name === 'food') return { evap: params.foodEvap, diff: params.trailDiffusion };
  if (name === 'home') return { evap: params.homeEvap, diff: params.trailDiffusion };
  return FIXED[name];
}

/** Steps a named field, if this tick is one of its update ticks. */
function stepNamed(world, name, field, surfaceOpts, tick) {
  if (tick % field.interval !== 0) return;
  const r = rateOf(name, world.params);
  stepField(field, {
    diff: r.diff * field.interval,
    evap: Math.min(1, r.evap * field.interval * surfaceOpts.evapScale),
    block: surfaceOpts.block,
    blockMask: BLOCK_SOLID,
    persist: surfaceOpts.persist,
    wet: surfaceOpts.wet,
    wx: surfaceOpts.wx,
    wy: surfaceOpts.wy,
  });
}

export function stepSurfaceFields(world) {
  const { surface, weather, tick } = world;
  const opts = {
    block: surface.block,
    persist: surface.persist,
    wet: surface.water,
    wx: weather.windX,
    wy: weather.windY,
    // Rain washes the ground. This is what makes a storm kill a trail.
    evapScale: 1 + 7 * weather.rain,
  };
  for (const colony of world.colonies) {
    if (!colony.fields) continue;
    for (const name in colony.fields) stepNamed(world, name, colony.fields[name], opts, tick);
  }
  for (const name in world.fields) stepNamed(world, name, world.fields[name], opts, tick);
}
