// Task allocation by response thresholds (Bonabeau, Theraulaz and Deneubourg 1996).
//
// Stimuli are colony-wide signals, standing in for what a worker senses by touch and smell:
// hungry larvae, an empty crop, crowding, alarm. Each falls as more ants do that job, so there is
// negative feedback and the mix settles on its own. Nothing in this file, or anywhere else,
// assigns a worker to a job. `reconsiderTask` is the only writer of A.task for a living ant.
import {
  AUTUMN,
  NUM_TASKS,
  SOLDIER,
  T_DIG,
  T_FARM,
  T_FORAGE,
  T_GUARD,
  T_IDLE,
  T_NURSE,
  T_SCOUT,
  T_UNDERTAKE,
  TICKS_PER_DAY,
  WORKER,
  WINTER,
} from '../data/constants.js';
import { totalOf } from '../pheromone/field.js';
import { rand, gauss } from '../sim/rng.js';
import { seasonOf, daylight } from '../sim/time.js';
import { logHistory } from './pool.js';

const RANGE_GROWS_FROM = 500;
const RANGE_GROWTH_PER_DOUBLING = 0.2;
const MIN_THRESHOLD = 0.05;
const MAX_THRESHOLD = 2;

/** Days of food a colony wants in reserve, by season. Autumn is when you prepare. */
const DESIRED_RESERVE_DAYS = [8, 8, 22, 6];

/** Temperature band in which foraging is worthwhile. */
const FORAGE_MIN_TEMP = 8;
const FORAGE_FULL_TEMP = 13;

/** Stimulus scales: how much work one ant can absorb. */
const NURSE_LOAD = 7;
const GUARD_SHARE = 0.04;
const SCOUT_SHARE = 0.03;
const DIG_SHARE = 0.03;
const FORAGE_SHARE = 0.32;
const FARM_LOAD = 12;
const UNDERTAKE_LOAD = 6;
/** Roughly the steady scent one body keeps up. See tendCorpses. */
const DEATH_SCENT_PER_BODY = 8;
const SURFACE_DEAD_WEIGHT = 0.3;
const ALARM_STAYS_HOME = 0.8;
const COLD_HARDY_DEGREES = 3;
/** A territorial species keeps more of its workers out on patrol. */
const PATROL_SHARE = 0.5;
const PANIC_RESERVE_DAYS = 3;
const PANIC_MULTIPLIER = 2.5;
const DIG_RESERVE_DAYS = 4;

/**
 * How age bends each threshold. Young workers stay with the brood, middle-aged ones dig and clean,
 * the old take the risky jobs outside. The real pattern is called temporal polyethism, and it
 * makes evolutionary sense: an old ant lost to a predator costs the colony very little.
 */
function ageFactor(task, f) {
  switch (task) {
    case T_NURSE:
      return 0.55 + 2.2 * f;
    case T_FORAGE:
      return 1.7 - 1.3 * f;
    case T_SCOUT:
      return 1.8 - 1.4 * f;
    case T_GUARD:
      return 1.4 - 0.8 * f;
    case T_DIG:
      return 1 + 1.2 * Math.abs(f - 0.35);
    case T_UNDERTAKE:
      return 1 + Math.abs(f - 0.4);
    default:
      return 1;
  }
}

/** Sets a new adult's thresholds: colony heritage, personal noise. */
export function initThresholds(world, i, colony) {
  const A = world.ants;
  const noise = world.params.thresholdNoise;
  const base = colony.genome ? colony.genome.thresholds : null;
  for (let t = 0; t < NUM_TASKS; t++) {
    const mean = base ? base[t] : 0.5;
    const v = mean * Math.exp(noise * gauss(world.rng));
    A.thresholds[i * NUM_TASKS + t] = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, v));
  }
}

export function surfaceWarmth(temp) {
  if (temp <= FORAGE_MIN_TEMP) return 0;
  if (temp >= FORAGE_FULL_TEMP) return 1;
  return (temp - FORAGE_MIN_TEMP) / (FORAGE_FULL_TEMP - FORAGE_MIN_TEMP);
}

/** Updates a colony's task stimuli from its demography and state. */
/**
 * How much further than a small colony's foragers a big colony's will go. Real colonies reach further
 * as they grow, and pay for it in longer trips. Below the threshold nothing changes at all.
 */
export function forageRangeScale(adults) {
  if (adults <= RANGE_GROWS_FROM) return 1;
  return 1 + RANGE_GROWTH_PER_DOUBLING * Math.log2(adults / RANGE_GROWS_FROM);
}

export function computeStimuli(world, colony) {
  colony.rangeScale = forageRangeScale(colony.counts.workers + colony.counts.soldiers);
  const p = world.params;
  const c = colony.counts;
  const s = colony.stimuli;
  const by = c.byTask;
  const adults = Math.max(1, c.workers + c.soldiers);
  const bias = colony.policy.taskBias;

  const food = colony.stores.dry + colony.stores.wet;
  const daily = adults * p.metabolism * TICKS_PER_DAY + c.larvae * 0.25 + 0.5;
  const desired = DESIRED_RESERVE_DAYS[seasonOf(world.tick)];
  const reserveDays = food / daily;
  const hardy = colony.genome ? colony.genome.coldHardy * COLD_HARDY_DEGREES : 0;
  const warmth = surfaceWarmth(world.weather.temp + hardy);
  const light = p.forageNightFactor + (1 - p.forageNightFactor) * daylight(world.tick);
  const rainDamp = 1 - 0.75 * world.weather.rain;
  // An alarmed colony keeps its foragers in. Streaming out through a fight helps nobody.
  const outside = warmth * light * rainDamp * (1 - ALARM_STAYS_HOME * colony.alarm);

  // Hunger trumps everything: a colony with days of food left drops other work to go and find some.
  const panic = reserveDays < PANIC_RESERVE_DAYS ? PANIC_MULTIPLIER : 1;
  const foodNeed = (panic * 1.4 * desired) / (reserveDays + desired * 0.35);
  s[T_FORAGE] =
    (p.forageDrive * outside * foodNeed) / (1 + by[T_FORAGE] / (adults * FORAGE_SHARE + 1));

  const boost = colony.scoutBoostUntil > world.tick ? colony.scoutBoost : 1;
  const scoutNeed = (0.12 + 0.3 * Math.min(2, foodNeed)) * boost;
  s[T_SCOUT] =
    (p.forageDrive * outside * scoutNeed) / (1 + by[T_SCOUT] / (adults * SCOUT_SHARE + 1));

  s[T_GUARD] =
    (p.guardDrive * (0.1 + PATROL_SHARE * (colony.species.patrol - 1) * 0.2 + 1.2 * colony.alarm)) /
    (1 + by[T_GUARD] / (adults * GUARD_SHARE + 1));

  if (colony.abstractNest) {
    s[T_NURSE] = 0;
    s[T_DIG] = 0;
    s[T_UNDERTAKE] = 0;
    s[T_FARM] = 0;
  } else {
    const broodLoad = c.larvae + 0.25 * c.eggs + 0.1 * c.pupae + 3 * c.queens;
    s[T_NURSE] = (p.nurseDrive * broodLoad) / (by[T_NURSE] * NURSE_LOAD + 3);

    const digNeed = colony.nest ? colony.digNeed * Math.min(1, reserveDays / DIG_RESERVE_DAYS) : 0;
    s[T_DIG] = (p.digDrive * digNeed) / (1 + by[T_DIG] / (adults * DIG_SHARE + 1));

    // The dead are noticed by smell, below ground and near the door. Waste is just underfoot.
    const scentOfDeath = totalOf(colony.nest.fields.death) / DEATH_SCENT_PER_BODY;
    const dirt = scentOfDeath + colony.surfaceDead * SURFACE_DEAD_WEIGHT + colony.waste * 0.08;
    s[T_UNDERTAKE] = dirt / (by[T_UNDERTAKE] * UNDERTAKE_LOAD + 2);

    const garden = colony.fungus.substrate + colony.fungus.biomass;
    s[T_FARM] = colony.hasFungusGarden ? garden / (by[T_FARM] * FARM_LOAD + 6) : 0;
  }
  for (let t = 1; t < NUM_TASKS; t++) s[t] *= bias[t];
  // Winter suppresses everything except staying alive.
  if (
    seasonOf(world.tick) === WINTER ||
    (seasonOf(world.tick) === AUTUMN && world.weather.temp < 4)
  ) {
    s[T_DIG] *= 0.1;
  }
}

/**
 * An ant between jobs considers what it senses and may take something up. Soldiers only respond
 * to the need for defence, or to digging when nothing else is on (Pheidole majors do this).
 */
export function reconsiderTask(world, i) {
  const A = world.ants;
  const caste = A.caste[i];
  if (caste !== WORKER && caste !== SOLDIER) return;
  const colony = world.colonies[A.colony[i]];
  const s = colony.stimuli;
  const f = Math.min(1, A.age[i] / A.life[i]);
  const base = i * NUM_TASKS;
  const r = world.rng;
  let best = T_IDLE;
  let bestScore = 0;
  for (let t = 1; t < NUM_TASKS; t++) {
    if (caste === SOLDIER && t !== T_GUARD && t !== T_DIG) continue;
    const st = s[t];
    if (st <= 0) continue;
    const th = A.thresholds[base + t] * ageFactor(t, f);
    const prob = (st * st) / (st * st + th * th);
    if (rand(r) >= prob) continue;
    const score = st / th;
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  // Doing a job makes an ant better disposed to it, and slowly less to others.
  const reinforce = world.params.taskReinforce;
  if (best !== T_IDLE && reinforce > 0) {
    for (let t = 1; t < NUM_TASKS; t++) {
      const k = base + t;
      const v = A.thresholds[k] + (t === best ? -reinforce : reinforce * 0.2);
      A.thresholds[k] = v < MIN_THRESHOLD ? MIN_THRESHOLD : v > MAX_THRESHOLD ? MAX_THRESHOLD : v;
    }
  }
  if (A.task[i] !== best) {
    A.task[i] = best;
    logHistory(world, i, best);
  }
}
