// Plays the game through the same commands a person uses, then reports how the colony did. A bot only
// sees what a player can see, and it can never touch an ant. See tools/bot.js for what it is asked.
import { scenarioById } from '../../src/data/campaign.js';
import {
  CH_STORE,
  DAYS_PER_YEAR,
  T_DIG,
  T_FORAGE,
  T_GUARD,
  T_NURSE,
  TICKS_PER_DAY,
} from '../../src/data/constants.js';
import { createScenarioWorld } from '../../src/player/campaign.js';
import { issue } from '../../src/player/commands.js';
import { stepWorld } from '../../src/sim/step.js';
import { createWorld } from '../../src/sim/world.js';

const THINK_EVERY = 60;
const PAINT_EVERY = 300;
const PAINT_SPACING = 3;
const PAINT_RADIUS = 2;
const PAINT_AMOUNT = 3;
const PAINT_REACH = 120;
const FRESH_SOURCE_TICKS = 900;
const MIN_WORKERS_TO_ACT = 12;
const LOW_FOOD_PER_ADULT = 0.9;
const RICH_FOOD_PER_ADULT = 2.5;
const REPEL_RADIUS = 10;
const REPEL_AMOUNT = 6;
const PEST_REACH = 45;
const ALARM_HIGH = 0.25;
const STORE_ROOMS_PER_FOOD = 200;
const MARK_EVERY_DAYS = 12;
const MARK_DEPTH_MIN = 18;
const MARK_DEPTH_RANGE = 45;
const MARK_MARGIN = 20;
const BIAS_HIGH = 1.8;
const BIAS_LOW = 0.7;
const BIAS_DEFENCE = 2.6;
const SOLDIERS_IN_WAR = 2.5;

const adultsOf = (c) => c.counts.workers + c.counts.soldiers;
const foodOf = (c) => c.stores.dry + c.stores.wet;

/** Lays a scented line to the best food within reach that nobody has been visiting. */
function paintToFood(world) {
  const colony = world.colonies[0];
  const home = colony.entrances[0];
  let best = null;
  let bestScore = 0;
  for (const r of world.resources) {
    if (r.amount <= 0 || world.tick - r.lastVisit < FRESH_SOURCE_TICKS) continue;
    const d = Math.hypot(r.x - home.x, r.y - home.y);
    if (d > PAINT_REACH) continue;
    const score = (r.amount * r.quality) / (d + 20);
    if (score > bestScore) {
      bestScore = score;
      best = r;
    }
  }
  if (!best) return;
  const len = Math.hypot(best.x - home.x, best.y - home.y);
  const steps = Math.ceil(len / PAINT_SPACING);
  for (let k = 1; k <= steps; k++) {
    const t = k / steps;
    issue(world, {
      type: 'paint',
      field: 'attract',
      x: home.x + (best.x - home.x) * t,
      y: home.y + (best.y - home.y) * t,
      r: PAINT_RADIUS,
      amount: PAINT_AMOUNT,
    });
  }
}

/** Moves the job sliders the way an attentive player would, by watching the numbers. */
function tuneSliders(world) {
  const colony = world.colonies[0];
  const perAdult = foodOf(colony) / Math.max(1, adultsOf(colony));
  const set = (task, value) => issue(world, { type: 'policy', task, value });
  if (perAdult < LOW_FOOD_PER_ADULT) {
    set(T_FORAGE, BIAS_HIGH);
    set(T_DIG, BIAS_LOW);
  } else if (perAdult > RICH_FOOD_PER_ADULT) {
    set(T_FORAGE, BIAS_LOW);
    set(T_NURSE, BIAS_HIGH);
    set(T_DIG, BIAS_HIGH);
  } else {
    set(T_FORAGE, 1);
    set(T_NURSE, 1);
    set(T_DIG, 1);
  }
}

/** Reacts to danger: repellent around predators, pest control, and more guards when alarmed. */
function defend(world) {
  const colony = world.colonies[0];
  const home = colony.entrances[0];
  for (const h of world.hazards) {
    if (Math.hypot(h.x - home.x, h.y - home.y) > PEST_REACH) continue;
    issue(world, {
      type: 'paint',
      field: 'repel',
      x: h.x,
      y: h.y,
      r: REPEL_RADIUS,
      amount: REPEL_AMOUNT,
    });
    issue(world, { type: 'counterPest', x: h.x, y: h.y });
  }
  const raided = world.colonies.some((c) => c.raid?.target === 0);
  const alarmed = raided || colony.alarm > ALARM_HIGH;
  issue(world, { type: 'policy', task: T_GUARD, value: alarmed ? BIAS_DEFENCE : 1 });
  issue(world, { type: 'policy', soldierBias: raided ? SOLDIERS_IN_WAR : 1 });
}

/** Asks for a new store room when food has outgrown the ones there are. */
function planNest(world) {
  const colony = world.colonies[0];
  const nest = colony.nest;
  const day = Math.floor(world.tick / TICKS_PER_DAY);
  if (day % MARK_EVERY_DAYS !== 0 || world.tick % TICKS_PER_DAY >= THINK_EVERY) return;
  const stores = nest.chambers.filter((c) => c.type === CH_STORE && c.state === 'ready').length;
  if (foodOf(colony) / Math.max(1, stores) < STORE_ROOMS_PER_FOOD) return;
  // A position the bot can compute again from the day, so that it uses no randomness of the world's.
  const x = MARK_MARGIN + ((day * 37) % (nest.w - MARK_MARGIN * 2));
  const y = MARK_DEPTH_MIN + ((day * 23) % MARK_DEPTH_RANGE);
  issue(world, { type: 'mark', kind: 'chamber', chamberType: CH_STORE, x, y });
}

export const STRATEGIES = {
  idle: () => {},
  paint: (world) => {
    if (world.tick % PAINT_EVERY === 0) paintToFood(world);
  },
  sliders: (world) => tuneSliders(world),
  forage: (world) => issue(world, { type: 'policy', task: T_FORAGE, value: BIAS_HIGH }),
  defend: (world) => defend(world),
  plan: (world) => planNest(world),
  // Only what helped when tried alone. Cutting foraging when food looks plentiful costs growth.
  everything: (world) => {
    if (world.tick % PAINT_EVERY === 0) paintToFood(world);
    issue(world, { type: 'policy', task: T_FORAGE, value: BIAS_HIGH });
    defend(world);
    planNest(world);
  },
};

function think(world, strategy) {
  if (adultsOf(world.colonies[0]) < MIN_WORKERS_TO_ACT) return;
  STRATEGIES[strategy](world);
}

function summary(world, job, extra) {
  const c = world.colonies[0];
  return {
    strategy: job.strategy,
    scenario: job.scenario,
    seed: job.seed,
    adults: adultsOf(c),
    peak: world.stats.peakPopulation,
    queens: c.counts.queens,
    food: foodOf(c),
    foraged: c.ledger.foraged,
    combatDeaths: c.deaths[3],
    predatorDeaths: c.deaths[2],
    chambers: c.nest.chambers.filter((r) => r.state === 'ready').length,
    alive: c.counts.queens > 0 || adultsOf(c) > 0,
    ...extra,
  };
}

export function runJob(job) {
  if (job.scenario) {
    const world = createScenarioWorld(job.scenario, job.seed);
    const sc = scenarioById(job.scenario);
    const limit = job.days * TICKS_PER_DAY;
    let result = 'unfinished';
    for (let t = 0; t < limit; t++) {
      stepWorld(world);
      if (world.tick % THINK_EVERY === 0) think(world, job.strategy);
      if (world.tick % TICKS_PER_DAY === 0) {
        if (sc.lose(world)) {
          result = 'lost';
          break;
        }
        if (sc.win(world)) {
          result = 'won';
          break;
        }
      }
    }
    return summary(world, job, { result, days: Math.floor(world.tick / TICKS_PER_DAY) });
  }
  const world = createWorld({ seed: job.seed, ...job.opts });
  const ticks = Math.round(job.years * DAYS_PER_YEAR * TICKS_PER_DAY);
  for (let t = 0; t < ticks; t++) {
    stepWorld(world);
    if (world.tick % THINK_EVERY === 0) think(world, job.strategy);
  }
  return summary(world, job, {});
}
