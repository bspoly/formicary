// Queens: egg laying, attendance, succession, and the politics of sharing a nest.
import {
  CH_ENTRANCE,
  CH_NURSERY,
  CH_QUEEN,
  D_COMBAT,
  GYNE,
  LAYER_NEST,
  MALE,
  QUEEN,
  S_NUPTIAL,
  S_QUEEN,
  S_WALK,
  TICKS_PER_DAY,
} from '../data/constants.js';
import { feedLarva, FEED_AMOUNT, isHungry, layEgg } from '../brood/brood.js';
import { killAnt } from '../ants/death.js';
import { startWalk, walkOnMap } from '../ants/nestAnt.js';
import { firstChamber, randomChamberCell } from '../nest/nest.js';
import { deposit, totalOf } from '../pheromone/field.js';
import { rand } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { QUEEN_SIGNAL_FAILING } from '../data/constants.js';
import { driftGenome } from './genetics.js';

const SEASON_LAYING = [1, 1, 0.45, 0];
/** A founding queen lays few eggs: she must feed every larva herself, from her own body. */
const FOUNDING_RATE_LIMIT = 0.3;
const MATURITY_WORKERS = 110;
const MATURITY_CAP = 12;
const OLD_AGE_FRACTION = 0.85;
const OLD_QUEEN_FLOOR = 0.25;
const MIN_LAY_TEMP = 10;
const FEEDING_PERIOD = 20;
const FOUNDER_WORKERS = 4;
/** Real founding queens raise a handful of tiny first workers, not as many as they could lay. */
const FOUNDING_BROOD_LIMIT = 6;
const QUEEN_APPETITE = 0.7;
const RESERVE_DAYS_FOR_FULL_RATE = 12;
const PLENTY_RESERVE_DAYS = 24;
const BROOD_PER_WORKER_LIMIT = 2;
const BROOD_FLOOR = 10;
const MAX_QUEENS = 4;
const ADOPT_MIN_ADULTS = 500;
const ADOPT_CHANCE = 0.15;
const POLITICS_PERIOD = TICKS_PER_DAY;
const SCENT_PERIOD = 8;
const QUEEN_FLEES_WATER = 0.25;
const FLIGHT_CHECK_TICK = 300;
const FLIGHT_MIN_TEMP = 15;
const FLIGHT_MAX_RAIN = 0.1;
const FLIGHT_MAX_WIND = 0.5;
const FLIGHT_DAMP_GROUND = 0.8;
/** Daily chance of a flight on a fair day, by season. */
const FLIGHT_SEASON = [0.12, 0.3, 0.05, 0];
const QUEEN_SCENT = 4;
/** About what one healthy queen's steady output of scent adds up to, over the whole nest. */
const QUEEN_SCENT_FULL = 45;
const SIGNAL_RESPONSE = 0.1;

/**
 * An old queen fails slowly, but never quite to nothing, so there is still brood to raise a successor
 * from when the workers notice. Both her eggs and her scent follow this curve.
 */
function fertility(lifeFraction) {
  if (lifeFraction <= OLD_AGE_FRACTION) return 1;
  return Math.max(OLD_QUEEN_FLOOR, (1 - lifeFraction) / (1 - OLD_AGE_FRACTION));
}

function layingRate(world, colony, i) {
  const A = world.ants;
  const p = world.params;
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  const food = colony.stores.dry + colony.stores.wet;
  const daily = adults * p.metabolism * TICKS_PER_DAY + c.larvae * 0.25 + 0.3;
  const reserveDays = food / daily;
  // A queen's output follows how well the workers feed her, so a rich colony grows faster. Without
  // this, growth took no notice of food once the stores were full, and no tool could speed it up.
  const surplus = Math.min(
    1,
    Math.max(0, reserveDays - RESERVE_DAYS_FOR_FULL_RATE) / PLENTY_RESERVE_DAYS,
  );
  const foodFactor =
    Math.min(1, reserveDays / RESERVE_DAYS_FOR_FULL_RATE) * (1 + p.plentyLaying * surplus);
  const brood = c.eggs + c.larvae;
  // A queen responds to how fast her eggs are being taken away. Unattended brood slows her down.
  const founder = adults < FOUNDER_WORKERS;
  const limit = founder ? FOUNDING_BROOD_LIMIT : BROOD_FLOOR + adults * BROOD_PER_WORKER_LIMIT;
  const broodRoom = brood < limit ? 1 : founder ? 0 : 0.1;
  const maturity = Math.min(MATURITY_CAP, 1 + adults / MATURITY_WORKERS);
  const founding = founder ? FOUNDING_RATE_LIMIT : 1;
  const f = A.age[i] / A.life[i];
  const age = fertility(f);
  const season = SEASON_LAYING[seasonOf(world.tick)];
  return (p.eggRate / TICKS_PER_DAY) * maturity * foodFactor * broodRoom * founding * age * season;
}

export function stepQueen(world, i) {
  const A = world.ants;
  const colony = world.colonies[A.colony[i]];
  const nest = colony.nest;
  if (!nest) return;
  if (A.crop[i] < QUEEN_APPETITE) {
    const want = 1 - A.crop[i];
    const wet = Math.min(want, colony.stores.wet);
    colony.stores.wet -= wet;
    const dry = Math.min(want - wet, colony.stores.dry);
    colony.stores.dry -= dry;
    A.crop[i] += wet + dry;
  }
  const cell = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
  // A queen will leave her chamber for rising water, and go back when it has gone.
  const nav = world.cache.nav;
  if (nav) {
    // She only climbs if that takes her into shallower water. Sometimes the shaft is the worst of it.
    if (
      nest.water[cell] > QUEEN_FLEES_WATER &&
      cell >= nest.w &&
      nest.water[cell - nest.w] < nest.water[cell]
    ) {
      walkOnMap(world, i, nest, nav[CH_ENTRANCE]);
      return;
    }
    if (!nest.floodActive && nav[CH_QUEEN][cell] > 0) {
      walkOnMap(world, i, nest, nav[CH_QUEEN]);
      return;
    }
  }
  if (nest.temp[cell] >= MIN_LAY_TEMP) {
    A.timer[i] += layingRate(world, colony, i) * 1000;
    if (A.timer[i] >= 1000) {
      A.timer[i] -= 1000;
      const nursery = firstChamber(nest, CH_NURSERY);
      const room = nursery ?? firstChamber(nest, CH_QUEEN);
      const target = room ? randomChamberCell(world, nest, room) : cell;
      if (target !== null) layEgg(world, colony, i, target, room ? room.id : 0);
    }
  }
  // A founding queen has no one to help, so she feeds her first larvae from her own crop.
  if ((world.tick + i) % FEEDING_PERIOD === 0 && colony.counts.workers < FOUNDER_WORKERS) {
    const b = world.brood;
    for (let k = 0; k < 6; k++) {
      const j = Math.floor(rand(world.rng) * b.top);
      if (isHungry(world, j) && A.crop[i] > FEED_AMOUNT) {
        A.crop[i] -= FEED_AMOUNT;
        feedLarva(world, colony, j, FEED_AMOUNT);
        break;
      }
    }
  }
  if ((world.tick + i) % SCENT_PERIOD === 0)
    deposit(nest.fields.queen, A.x[i], A.y[i], QUEEN_SCENT * fertility(A.age[i] / A.life[i]));
}

/**
 * What workers know of their queen is the scent they meet. It has to be read from the field, not
 * from a count: when she dies, the news spreads only as fast as her smell fades from the rooms.
 */
export function updateQueenSignal(colony) {
  const felt = Math.min(1, totalOf(colony.nest.fields.queen) / QUEEN_SCENT_FULL);
  colony.queenSignal += (felt - colony.queenSignal) * SIGNAL_RESPONSE;
}

/** Daily decisions: adoption of new queens, and quarrels between existing ones. */
export function queenPolitics(world, colony) {
  if (world.tick % POLITICS_PERIOD !== 0 || !colony.nest) return;
  const A = world.ants;
  const queens = [];
  const gynes = [];
  let males = 0;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.colony[i] !== colony.id) continue;
    if (A.caste[i] === QUEEN) queens.push(i);
    else if (A.caste[i] === GYNE && A.layer[i] === LAYER_NEST) gynes.push(i);
    else if (A.caste[i] === MALE) males++;
  }
  const r = world.rng;
  const adults = colony.counts.workers + colony.counts.soldiers;
  if (queens.length === 0 && gynes.length > 0) {
    // Succession. A virgin queen mates close to home and takes over the colony.
    promote(world, colony, gynes[0], males > 0);
    return;
  }
  // Supersedure: when a queen's scent is failing, the workers accept a young one in her place.
  if (gynes.length && queens.length < MAX_QUEENS && colony.queenSignal < QUEEN_SIGNAL_FAILING) {
    world.chronicleEvents.push({ type: 'supersedure', colony: colony.id, tick: world.tick });
    promote(world, colony, gynes[0], true);
    return;
  }
  if (
    gynes.length &&
    queens.length < MAX_QUEENS &&
    colony.species.polygyne &&
    adults > ADOPT_MIN_ADULTS &&
    rand(r) < ADOPT_CHANCE
  ) {
    promote(world, colony, gynes[0], true);
    return;
  }
  // When food is short, sister queens stop tolerating each other, and the weakest loses.
  const food = colony.stores.dry + colony.stores.wet;
  if (queens.length > 1 && (!colony.species.polygyne || food < adults * 0.25) && rand(r) < 0.2) {
    let weakest = queens[0];
    for (const q of queens)
      if (A.health[q] * A.crop[q] < A.health[weakest] * A.crop[weakest]) weakest = q;
    world.chronicleEvents.push({ type: 'queenFight', colony: colony.id, tick: world.tick });
    killAnt(world, weakest, D_COMBAT);
  }
}

/**
 * Winged young leave by themselves on a warm, still day after rain, as real alates do. The player's
 * nuptial command only makes a colony readier to fly. It still waits for the right weather, and
 * each flyer still has to walk out through the tunnels on its own legs.
 */
export function considerFlight(world, colony) {
  if (world.tick % TICKS_PER_DAY !== FLIGHT_CHECK_TICK || !colony.nest) return;
  const w = world.weather;
  const season = seasonOf(world.tick);
  const fairWeather =
    w.meanTemp >= FLIGHT_MIN_TEMP &&
    w.rain < FLIGHT_MAX_RAIN &&
    Math.hypot(w.windX, w.windY) < FLIGHT_MAX_WIND;
  if (!fairWeather || FLIGHT_SEASON[season] === 0) return;
  const called = colony.flightCall === true;
  const chance = called ? 1 : FLIGHT_SEASON[season] * (w.accum > FLIGHT_DAMP_GROUND ? 2 : 1);
  if (rand(world.rng) >= chance) return;
  const A = world.ants;
  let flew = 0;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.colony[i] !== colony.id || A.layer[i] !== LAYER_NEST) continue;
    // A colony whose queen is failing keeps its young queens at home. It is going to need one.
    const keep = A.caste[i] === GYNE && colony.queenSignal < QUEEN_SIGNAL_FAILING;
    if (!keep && (A.caste[i] === GYNE || A.caste[i] === MALE) && A.state[i] !== S_WALK) {
      startWalk(world, i, CH_ENTRANCE, S_NUPTIAL);
      A.timer[i] = 0;
      flew++;
    }
  }
  colony.flightCall = false;
  if (flew)
    world.chronicleEvents.push({
      type: 'nuptialFlight',
      colony: colony.id,
      flew,
      tick: world.tick,
    });
}

function promote(world, colony, i, mated) {
  const A = world.ants;
  A.caste[i] = QUEEN;
  A.state[i] = S_QUEEN;
  A.timer[i] = 0;
  A.life[i] = world.params.queenLifespan * TICKS_PER_DAY * 40 * (0.7 + 0.6 * rand(world.rng));
  A.age[i] = 0;
  A.maxHealth[i] = colony.species.health * 4;
  A.health[i] = A.maxHealth[i];
  colony.counts.queens++;
  colony.queenGeneration = (colony.queenGeneration ?? 0) + 1;
  world.chronicleEvents.push({
    type: 'newQueen',
    colony: colony.id,
    mated,
    generation: colony.queenGeneration,
    tick: world.tick,
  });
  driftGenome(world, colony);
}
