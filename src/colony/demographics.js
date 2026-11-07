// Counting, needs and stores: the slow loop of colony life.
import {
  CH_FUNGUS,
  EGG,
  GYNE,
  LARVA,
  MALE,
  NEED_INTERVAL,
  PUPA,
  QUEEN,
  SOLDIER,
  TICKS_PER_DAY,
  WORKER,
} from '../data/constants.js';
import { computeStimuli } from '../ants/tasks.js';
import { updateDigNeed } from '../nest/digging.js';
import { chamberArea, hasChamber } from '../nest/nest.js';
import { rand } from '../sim/rng.js';
import { considerFlight, queenPolitics, updateQueenSignal } from './queen.js';
import { deposit } from '../pheromone/field.js';

const ALARM_DECAY = 0.985;
const WASTE_PER_ANT_DAY = 0.05;
const FUNGUS_GROWTH_PER_DAY = 0.35;
const FUNGUS_YIELD = 0.75;
const FARMING_PROVEN = 2;
const FOOD_PER_STORE_CELL = 4;
const OVERFLOW_SPOIL_FACTOR = 4;
const HUMID_SPOIL_FACTOR = 1.5;
const WASTE_INFECTION_LEVEL = 40;
const WASTE_INFECTION_CHANCE = 0.02;
const WASTE_INFECTION_DOSE = 0.08;
const DORMANT_BELOW = 6;
const WAKE_ABOVE = 9;
const CORPSE_SCENT = 0.4;
const SURFACE_CORPSE_ROTS = 4 * TICKS_PER_DAY;
const NEST_CORPSE_ROTS = 12 * TICKS_PER_DAY;
const CORPSE_WASTE = 2;
const UNDERTAKER_RANGE = 30;

export function updateCounts(world) {
  const A = world.ants;
  for (const colony of world.colonies) {
    const c = colony.counts;
    c.workers = 0;
    c.soldiers = 0;
    c.queens = 0;
    c.males = 0;
    c.gynes = 0;
    c.byTask.fill(0);
    colony.infected = 0;
  }
  let infected = 0;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    const colony = world.colonies[A.colony[i]];
    const c = colony.counts;
    switch (A.caste[i]) {
      case WORKER:
        c.workers++;
        c.byTask[A.task[i]]++;
        break;
      case SOLDIER:
        c.soldiers++;
        c.byTask[A.task[i]]++;
        break;
      case QUEEN:
        c.queens++;
        break;
      case MALE:
        c.males++;
        break;
      case GYNE:
        c.gynes++;
        break;
    }
    if (A.infection[i] > 0) {
      infected++;
      colony.infected++;
    }
  }
  world.diseasePresent = infected > 0;
  const b = world.brood;
  if (b) {
    let eggs = 0;
    let larvae = 0;
    let pupae = 0;
    for (let i = 0; i < b.top; i++) {
      if (!b.alive[i]) continue;
      if (b.stage[i] === EGG) eggs++;
      else if (b.stage[i] === LARVA) larvae++;
      else if (b.stage[i] === PUPA) pupae++;
    }
    const c = world.colonies[0].counts;
    c.eggs = eggs;
    c.larvae = larvae;
    c.pupae = pupae;
  }
  for (const colony of world.colonies) {
    const c = colony.counts;
    c.total = c.workers + c.soldiers + c.queens + c.males + c.gynes;
  }
}

/** Wet food spoils, faster when over capacity, faster when humid. */
function spoilStores(world, colony) {
  const nest = colony.nest;
  const base = world.params.spoilRate * NEED_INTERVAL;
  const stores = colony.stores;
  const room = Math.max(1, chamberArea(nest, 3) * FOOD_PER_STORE_CELL);
  const over = stores.wet + stores.dry > room ? OVERFLOW_SPOIL_FACTOR : 1;
  const humid = 1 + (colony.nestHumidity ?? 0.5) * HUMID_SPOIL_FACTOR;
  const lost = Math.min(stores.wet, stores.wet * base * over * humid);
  stores.wet -= lost;
  colony.ledger.spoiled += lost;
}

/** Substrate turns slowly to edible biomass, if a garden exists and is damp enough. */
function growFungus(world, colony) {
  const f = colony.fungus;
  if (!colony.hasFungusGarden || f.substrate <= 0) return;
  const garden = colony.nest.chambers.find((c) => c.type === CH_FUNGUS && c.state === 'ready');
  const hum = garden?.hum ?? 0.5;
  const temp = garden?.temp ?? 16;
  const suit = Math.max(0, Math.min(1, hum * 1.4)) * Math.max(0, 1 - Math.abs(temp - 22) / 14);
  const dt = NEED_INTERVAL / TICKS_PER_DAY;
  const used = Math.min(f.substrate, f.substrate * FUNGUS_GROWTH_PER_DAY * suit * dt);
  f.substrate -= used;
  f.biomass += used * FUNGUS_YIELD;
  colony.ledger.spoiled += used * (1 - FUNGUS_YIELD);
  // Judged by what gardeners have actually eaten, since they keep the standing crop small.
  if ((f.harvested ?? 0) > FARMING_PROVEN && !colony.discoveries.fungus) {
    colony.discoveries.fungus = world.tick;
    world.chronicleEvents.push({ type: 'fungusFarming', colony: colony.id, tick: world.tick });
  }
}

function wasteAndHygiene(world, colony) {
  const dt = NEED_INTERVAL / TICKS_PER_DAY;
  const adults = colony.counts.workers + colony.counts.soldiers;
  colony.waste += adults * WASTE_PER_ANT_DAY * dt;
  if (colony.waste > WASTE_INFECTION_LEVEL && rand(world.rng) < WASTE_INFECTION_CHANCE) {
    // A filthy nest breeds infection. Pick somebody at random to catch it.
    const A = world.ants;
    for (let tries = 0; tries < 6; tries++) {
      const i = Math.floor(rand(world.rng) * A.top);
      if (A.alive[i] && A.colony[i] === colony.id) {
        A.infection[i] = Math.min(0.9, A.infection[i] + WASTE_INFECTION_DOSE);
        world.diseasePresent = true;
        break;
      }
    }
  }
}

function updateDormancy(world, colony) {
  const t = world.weather.meanTemp;
  if (
    !colony.dormant &&
    t < DORMANT_BELOW &&
    (colony.dormantChill = (colony.dormantChill ?? 0) + 1) > 30
  ) {
    colony.dormant = true;
    world.chronicleEvents.push({
      type: 'dormancy',
      colony: colony.id,
      entering: true,
      tick: world.tick,
    });
  } else if (t >= DORMANT_BELOW) {
    colony.dormantChill = 0;
  }
  if (colony.dormant && t > WAKE_ABOVE) {
    colony.dormant = false;
    world.chronicleEvents.push({
      type: 'dormancy',
      colony: colony.id,
      entering: false,
      tick: world.tick,
    });
  }
}

/**
 * The dead smell. Each corpse keeps renewing its scent (oleic acid, in real ants), which is what
 * undertakers respond to. Surface bodies rot away within days. Nest bodies that nobody clears rot
 * into waste. Stored in one pass, because it also tells each colony how many lie near its door.
 */
function tendCorpses(world) {
  const list = world.corpses;
  let nestDead = 0;
  for (const colony of world.colonies) colony.surfaceDead = 0;
  let write = 0;
  for (let k = 0; k < list.length; k++) {
    const b = list[k];
    const age = world.tick - b.born;
    const colony = world.colonies[b.colony];
    if (b.layer === 1) {
      if (age > NEST_CORPSE_ROTS) {
        colony.waste += CORPSE_WASTE;
        if (colony.nest) colony.nest.dirty = true;
        continue;
      }
      nestDead++;
      if (colony.nest) deposit(colony.nest.fields.death, b.x, b.y, CORPSE_SCENT);
    } else {
      if (age > SURFACE_CORPSE_ROTS) continue;
      deposit(world.fields.death, b.x, b.y, CORPSE_SCENT);
      const home = colony.entrances[0];
      if ((b.x - home.x) ** 2 + (b.y - home.y) ** 2 < UNDERTAKER_RANGE * UNDERTAKER_RANGE)
        colony.surfaceDead++;
    }
    list[write++] = b;
  }
  list.length = write;
  world.corpsesInNest = nestDead;
}

/** A colony with no adults, queen, flyers or brood is over, and the diary should say so. */
function noticeTheEnd(world, colony) {
  const c = colony.counts;
  if (colony.ended || c.total > 0 || c.eggs + c.larvae + c.pupae > 0) return;
  colony.ended = true;
  colony.extinct = true;
  world.chronicleEvents.push({ type: 'colonyEnded', tick: world.tick });
}

/** A war ends when its time is up. */
function reviewWar(world, colony) {
  const raid = colony.raid;
  if (!raid || world.tick <= raid.until) return;
  world.chronicleEvents.push({ type: 'warEnded', target: raid.target, tick: world.tick });
  colony.raid = null;
  colony.policy.warTarget = -1;
}

/** Runs every NEED_INTERVAL ticks. */
export function stepColonyNeeds(world) {
  updateCounts(world);
  tendCorpses(world);
  for (const colony of world.colonies) {
    colony.alarm *= ALARM_DECAY;
    if (colony.abstractNest) continue;
    colony.hasFungusGarden = hasChamber(colony.nest, CH_FUNGUS);
    updateQueenSignal(colony);
    updateDigNeed(world, colony);
    spoilStores(world, colony);
    growFungus(world, colony);
    wasteAndHygiene(world, colony);
    updateDormancy(world, colony);
    queenPolitics(world, colony);
    considerFlight(world, colony);
    noticeTheEnd(world, colony);
    reviewWar(world, colony);
    computeStimuli(world, colony);
  }
}
