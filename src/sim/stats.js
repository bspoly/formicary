// Daily records, for the charts panel, the viability runner and branch comparison.
import {
  TICKS_PER_DAY,
  DEATH_CAUSES,
  T_NURSE,
  T_DIG,
  T_FORAGE,
  T_GUARD,
  T_UNDERTAKE,
  T_SCOUT,
  T_FARM,
  T_IDLE,
} from '../data/constants.js';
import { colonyFoodHeld } from '../colony/colony.js';
import { totalOf } from '../pheromone/field.js';

const HISTORY_LIMIT = 4000;
const TERRITORY_THRESHOLD = 0.5;

export function createStats() {
  return {
    history: [],
    deathsToday: new Int32Array(DEATH_CAUSES.length),
    trophallaxisToday: 0,
    groomingsToday: 0,
    peakPopulation: 0,
  };
}

function territoryArea(colony) {
  const f = colony.fields.identity;
  let n = 0;
  for (let i = 0; i < f.a.length; i++) if (f.a[i] > TERRITORY_THRESHOLD) n++;
  return n;
}

export function sampleDay(world) {
  const stats = world.stats;
  const colony = world.colonies[0];
  const c = colony.counts;
  const nest = colony.nest;
  let area = 0;
  let chambers = 0;
  if (nest) {
    for (const ch of nest.chambers) {
      if (ch.state === 'ready') {
        area += ch.dug;
        if (ch.type !== 9) chambers++;
      }
    }
  }
  const delivered = colony.dayForaged;
  const adults = c.workers + c.soldiers;
  const row = {
    day: Math.floor(world.tick / TICKS_PER_DAY),
    pop: adults,
    workers: c.workers,
    soldiers: c.soldiers,
    queens: c.queens,
    eggs: c.eggs,
    larvae: c.larvae,
    pupae: c.pupae,
    stores: colony.stores.dry + colony.stores.wet,
    income: delivered,
    deaths: Array.from(stats.deathsToday),
    tasks: {
      idle: c.byTask[T_IDLE],
      nurse: c.byTask[T_NURSE],
      dig: c.byTask[T_DIG],
      forage: c.byTask[T_FORAGE],
      guard: c.byTask[T_GUARD],
      undertake: c.byTask[T_UNDERTAKE],
      scout: c.byTask[T_SCOUT],
      farm: c.byTask[T_FARM],
    },
    area,
    chambers,
    trailStrength: totalOf(colony.fields.food),
    territory: territoryArea(colony),
    trailEfficiency: colony.dayWalked > 0 ? Math.min(1, colony.dayDirect / colony.dayWalked) : 0,
    temp: world.weather.temp,
    infected: colony.infected ?? 0,
    food: colonyFoodHeld(world, colony),
    rivals: world.colonies
      .slice(1)
      .map((r) => (r.extinct ? 0 : r.counts.workers + r.counts.soldiers)),
  };
  stats.history.push(row);
  if (stats.history.length > HISTORY_LIMIT) stats.history.shift();
  if (adults > stats.peakPopulation) stats.peakPopulation = adults;
  stats.deathsToday.fill(0);
  stats.trophallaxisToday = 0;
  stats.groomingsToday = 0;
  colony.dayForaged = 0;
  colony.dayDirect = 0;
  colony.dayWalked = 0;
  colony.deathsToday = 0;
  for (const r of world.colonies.slice(1)) {
    r.dayForaged = 0;
    r.deathsToday = 0;
  }
}
