// The Chronicle: watches the raw event stream, decides what is worth telling, and writes it down.
// It uses its own RNG stream, so the wording of a diary can never change what the colony does.
import { CHAMBER_NAMES, DEATH_CAUSES, TICKS_PER_DAY } from '../data/constants.js';
import { HAZARD_TYPES } from '../data/hazards.js';
import { FOOD_TYPES } from '../data/food.js';
import { SPECIES } from '../data/species.js';
import { dateString, seasonName } from '../sim/time.js';
import { daySummary, describe } from './prose.js';

const ENTRY_LIMIT = 600;
const RAIN_TRAIL_WINDOW = TICKS_PER_DAY * 2;
const KILLS_WORTH_TELLING = 3;
const MILESTONES = [
  10, 25, 50, 100, 200, 350, 500, 750, 1000, 1500, 2000, 3000, 5000, 7500, 10000, 15000, 20000,
];
const SOURCE_VISITS_TO_MATTER = 18;
const SOURCE_NEWS_DAYS = 9;
const LOST_TRAIL_DAYS_WORTH_TELLING = 6;
const LOSSES_WORTH_TELLING = 15;
const SIMILAR_WINDOW_DAYS = 3;
const NO_ROOM_REPEAT_DAYS = 30;
const DOORS_REPEAT_DAYS = 6;
const FROZEN_BELOW = 1;

export function createChronicle(rng) {
  return {
    rng,
    entries: [],
    seen: {},
    milestone: 0,
    counters: {},
    openTrails: {},
    lastSaid: {},
    lastSummaryDay: -1,
    recentPhrases: [],
  };
}

function write(world, key, text, big = false) {
  const ch = world.chronicle;
  ch.entries.push({ tick: world.tick, date: dateString(world.tick), text, big, key });
  if (ch.entries.length > ENTRY_LIMIT) ch.entries.shift();
}

/** Learns a creature for the encyclopedia, the first time the colony meets it. */
function discover(world, id, title, latin, text) {
  const ch = world.chronicle;
  if (ch.seen[id]) return;
  ch.seen[id] = { id, title, latin, text, tick: world.tick, date: dateString(world.tick) };
  world.lastDiscovery = { id, title, tick: world.tick };
}

function place(world, x, y) {
  const home = world.colonies[0].entrances[0];
  const dx = x - home.x;
  const dy = y - home.y;
  const d = Math.hypot(dx, dy);
  const a = Math.atan2(dy, dx);
  const dirs = [
    'east',
    'south-east',
    'south',
    'south-west',
    'west',
    'north-west',
    'north',
    'north-east',
  ];
  const dir = dirs[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8];
  return { near: false, dir, d };
}

function tooSoon(world, key, days = SIMILAR_WINDOW_DAYS) {
  const ch = world.chronicle;
  const last = ch.lastSaid[key];
  if (last !== undefined && world.tick - last < days * TICKS_PER_DAY) return true;
  ch.lastSaid[key] = world.tick;
  return false;
}

function say(world, type, data, big) {
  write(world, type, describe(world, type, data), big);
}

/** Cause and effect: a trail dies, and rain was falling, and the foragers took days to get back. */
function trackSources(world, e) {
  const ch = world.chronicle;
  if (e.colony !== 0) return;
  ch.openTrails[e.id] = { kind: e.kind, x: e.x, y: e.y, found: e.tick };
}

function trailEffects(world) {
  const ch = world.chronicle;
  const tick = world.tick;
  const rainedRecently =
    ch.counters.lastHeavyRain && tick - ch.counters.lastHeavyRain < RAIN_TRAIL_WINDOW;
  for (const id in ch.openTrails) {
    const t = ch.openTrails[id];
    const r = world.resources.find((x) => x.id === Number(id));
    if (!r) {
      delete ch.openTrails[id];
      continue;
    }
    if (t.lastVisits === undefined) t.lastVisits = r.visits;
    const fresh = r.visits - t.lastVisits;
    t.lastVisits = r.visits;
    if (fresh > 0) {
      if (t.brokenAt !== undefined) {
        const lostFor = Math.max(1, Math.round((tick - t.brokenAt) / TICKS_PER_DAY));
        const p = place(world, r.x, r.y);
        if (lostFor <= LOST_TRAIL_DAYS_WORTH_TELLING) {
          say(world, 'trailRecovered', { ...foodWords(r.kind), dir: p.dir, days: lostFor });
        }
        t.brokenAt = undefined;
      }
      t.busy = (t.busy ?? 0) + 1;
    } else if (t.busy >= 2 && t.brokenAt === undefined && rainedRecently && r.amount > 1) {
      const p = place(world, r.x, r.y);
      t.brokenAt = tick;
      t.busy = 0;
      if (!tooSoon(world, 'trailWashed', SOURCE_NEWS_DAYS / 2)) {
        say(world, 'trailWashedOut', { ...foodWords(r.kind), dir: p.dir });
      }
    }
  }
}

/** Food names both ways: "the dead insect" and "a dead insect". Mass nouns take no article. */
function foodWords(kind) {
  const t = FOOD_TYPES[kind];
  return { kind: t.name, akind: `${t.article ?? ''}${t.name}` };
}

const HANDLERS = {
  firstWorker(world) {
    say(world, 'firstWorker', {}, true);
  },
  sourceFound(world, e) {
    trackSources(world, e);
    if (e.colony !== 0 || tooSoon(world, `found-${e.kind}`, SOURCE_NEWS_DAYS)) return;
    const p = place(world, e.x, e.y);
    say(world, 'sourceFound', {
      ...foodWords(e.kind),
      dir: p.dir,
      dist: Math.round(p.d),
      scout: e.scout,
    });
  },
  sourceGone(world, e) {
    if (e.visits < SOURCE_VISITS_TO_MATTER) return;
    const r = world.chronicle.openTrails[e.id];
    if (!r) return;
    delete world.chronicle.openTrails[e.id];
    if (tooSoon(world, 'sourceGone', SOURCE_NEWS_DAYS / 2)) return;
    const p = place(world, e.x, e.y);
    say(world, 'sourceGone', { ...foodWords(e.kind), dir: p.dir, loads: e.visits });
  },
  weather(world, e) {
    if (e.kind === 'storm' || e.kind === 'rain')
      world.chronicle.counters.lastHeavyRain = world.tick;
    const frozen =
      world.weather.meanTemp < FROZEN_BELOW && (e.kind === 'rain' || e.kind === 'storm');
    const key = frozen ? 'snow' : e.kind;
    if (tooSoon(world, `weather-${key}`, SOURCE_NEWS_DAYS / 2)) return;
    say(world, `weather_${key}`, {});
  },
  dormancy(world, e) {
    if (e.colony !== 0) return;
    const pop = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
    const food = world.colonies[0].stores.dry + world.colonies[0].stores.wet;
    say(world, e.entering ? 'dormancyStart' : 'dormancyEnd', { pop, food: Math.round(food) }, true);
  },
  hazardArrived(world, e) {
    const t = HAZARD_TYPES[e.key];
    discover(world, `hazard-${e.key}`, t.title, null, t.blurb);
    if (tooSoon(world, `arrive-${e.key}`)) return;
    if (['foot', 'hose', 'mower', 'pesticide'].includes(e.key)) {
      const p = place(world, e.x, e.y);
      say(world, 'humanArrives', { key: e.key, name: t.name, dir: p.dir });
    }
  },
  hazardEnded(world, e) {
    const t = HAZARD_TYPES[e.key];
    const p = place(world, e.x, e.y);
    if (e.kills >= KILLS_WORTH_TELLING) {
      say(
        world,
        e.killed ? 'hazardKilled' : e.drivenOff ? 'hazardDrivenOff' : 'hazardLeft',
        { name: t.name, kills: e.kills, dir: p.dir },
        e.kills > 20,
      );
    } else if (e.killed) {
      say(world, 'hazardKilled', { name: t.name, kills: e.kills, dir: p.dir });
    } else if (e.infected > 5) {
      say(world, 'hazardInfected', { name: t.name, infected: e.infected, dir: p.dir });
    }
  },
  queenDied(world, e) {
    if (e.colony !== 0) return;
    const hasOther = world.colonies[0].counts.queens > 1;
    say(world, hasOther ? 'queenDiedOthers' : 'queenDied', { cause: DEATH_CAUSES[e.cause] }, true);
  },
  newQueen(world, e) {
    if (e.colony !== 0) return;
    say(
      world,
      world.colonies[0].counts.queens > 1 ? 'secondQueen' : 'newQueen',
      { generation: e.generation },
      true,
    );
  },
  queenFight(world, e) {
    if (e.colony === 0) say(world, 'queenFight', {}, true);
  },
  gyneEmerged(world) {
    if (!tooSoon(world, 'gyne')) say(world, 'gyneEmerged', {});
  },
  chamberReady(world, e) {
    say(world, e.fromMark ? 'chamberReadyMarked' : 'chamberReady', {
      name: CHAMBER_NAMES[e.chamberType],
      depth: e.y,
    });
  },
  markFailed(world, e) {
    say(world, 'markFailed', { name: CHAMBER_NAMES[e.chamberType] });
  },
  caveIn(world, e) {
    // A roof fall that hurt nobody is routine maintenance, not news.
    if (e.deaths > 0) {
      say(world, 'caveIn', { name: CHAMBER_NAMES[e.chamberType], deaths: e.deaths }, e.deaths > 5);
    }
  },
  chamberLost(world, e) {
    say(world, 'chamberLost', { name: CHAMBER_NAMES[e.chamberType] }, true);
  },
  floodStart(world) {
    say(world, 'floodStart', {}, true);
  },
  floodEnd(world) {
    const c = world.colonies[0].deathsToday;
    say(world, 'floodEnd', { deaths: c });
  },
  rivalFounded(world, e) {
    const s = SPECIES[e.speciesId];
    discover(world, `ant-${e.speciesId}`, s.name, s.latin, s.blurb);
    if (e.parent === 0) say(world, 'daughterColony', { dir: place(world, e.x, e.y).dir }, true);
    else if (world.tick > 0)
      say(world, 'rivalFounded', { name: s.name, dir: place(world, e.x, e.y).dir });
  },
  noRoomForQueen(world) {
    if (!tooSoon(world, 'noRoom', NO_ROOM_REPEAT_DAYS)) say(world, 'noRoomForQueen', {});
  },
  rivalFell(world, e) {
    const s = SPECIES[e.speciesId];
    say(world, 'rivalFell', { name: s.name, how: e.cause, dir: place(world, e.x, e.y).dir }, true);
  },
  raidStarted(world, e) {
    if (e.target !== 0) return;
    const c = world.colonies[e.colony];
    c.raidOnPlayerStart = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
    say(
      world,
      'raidStarted',
      { name: c.species.name, dir: place(world, c.entrances[0].x, c.entrances[0].y).dir },
      true,
    );
  },
  raidEnded(world, e) {
    if (e.target !== 0) return;
    const c = world.colonies[e.colony];
    const now = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
    const lost = Math.max(0, (c.raidOnPlayerStart ?? now) - now);
    world.colonies[0].raidsSurvived = (world.colonies[0].raidsSurvived ?? 0) + 1;
    say(world, 'raidEnded', { name: c.species.name, lost }, lost >= LOSSES_WORTH_TELLING);
  },
  warDeclared(world, e) {
    say(world, 'warDeclared', { name: world.colonies[e.target].species.name }, true);
  },
  warEnded(world, e) {
    const target = world.colonies[e.target];
    if (target) say(world, 'warEnded', { name: target.species.name, fell: target.extinct });
  },
  bivouacMoved(world, e) {
    if (!tooSoon(world, 'bivouac', 5))
      say(world, 'bivouacMoved', { dir: place(world, e.x, e.y).dir });
  },
  supersedure(world, e) {
    if (e.colony === 0) say(world, 'supersedure', {}, true);
  },
  colonyEnded(world) {
    say(world, 'colonyEnded', { age: Math.floor(world.tick / TICKS_PER_DAY / 40) }, true);
  },
  doorsSealed(world) {
    if (!tooSoon(world, 'doors', DOORS_REPEAT_DAYS)) say(world, 'doorsSealed', {});
  },
  doorsOpened(world) {
    if (!tooSoon(world, 'doorsOpen', DOORS_REPEAT_DAYS)) say(world, 'doorsOpened', {});
  },
  evacuation(world) {
    say(world, 'evacuation', {}, true);
  },
  entranceMoved(world, e) {
    say(world, 'entranceMoved', { dir: place(world, e.x, e.y).dir }, true);
  },
  nuptialFlight(world, e) {
    say(world, 'nuptialFlight', { flew: e.flew }, true);
  },
  firstTandem(world, e) {
    if (e.colony === 0) say(world, 'firstTandem', {}, true);
  },
  firstBridge(world, e) {
    if (e.colony === 0) {
      world.colonies[0].discoveries.bridges = world.tick;
      say(world, 'firstBridge', { dir: place(world, e.x, e.y).dir }, true);
    }
  },
  groupCarry(world, e) {
    if (e.colony !== 0) return;
    const first = !world.colonies[0].discoveries.groupCarry;
    world.colonies[0].discoveries.groupCarry =
      world.colonies[0].discoveries.groupCarry ?? world.tick;
    if (first || !tooSoon(world, 'carry'))
      say(world, 'groupCarry', { ...foodWords(e.kind), carriers: e.carriers, first }, first);
  },
  fungusFarming(world, e) {
    if (e.colony === 0) say(world, 'fungusFarming', {}, true);
  },
  aphidsHerded(world, e) {
    discover(
      world,
      'creature-aphid',
      'Green aphid',
      'Aphis hortorum',
      'Soft, slow and full of sugar. Tended herds grow and give more honeydew, and ants will fight to keep them.',
    );
    if (e.colony === 0)
      say(
        world,
        'aphidsHerded',
        { herd: Math.round(e.herd), dir: place(world, e.x, e.y).dir },
        true,
      );
  },
  discovery(world, e) {
    say(world, 'discovery', { title: e.title, text: e.text }, true);
  },
  achievement(world, e) {
    say(world, 'achievement', { title: e.title }, true);
  },
  scenarioEnd(world, e) {
    say(world, e.won ? 'scenarioWon' : 'scenarioLost', {}, true);
  },
};

function checkMilestones(world) {
  const ch = world.chronicle;
  const c = world.colonies[0].counts;
  const adults = c.workers + c.soldiers;
  while (ch.milestone < MILESTONES.length && adults >= MILESTONES[ch.milestone]) {
    say(
      world,
      'milestone',
      { n: MILESTONES[ch.milestone], season: seasonName(world.tick).toLowerCase() },
      MILESTONES[ch.milestone] >= 100,
    );
    ch.milestone++;
  }
}

/** Looks for trouble that no single event announces: an epidemic, a famine, a nursery in crisis. */
function checkTrends(world) {
  const hist = world.stats.history;
  if (hist.length < 3) return;
  const now = hist[hist.length - 1];
  const before = hist[Math.max(0, hist.length - 4)];
  const ch = world.chronicle;
  const colony = world.colonies[0];
  const adults = now.workers + now.soldiers;
  if (now.infected > Math.max(8, adults * 0.12) && !tooSoon(world, 'epidemic')) {
    say(world, 'epidemic', { infected: now.infected }, true);
  }
  if (
    adults > 20 &&
    now.stores < adults * 0.05 &&
    before.stores > adults * 0.4 &&
    !tooSoon(world, 'famine')
  ) {
    say(world, 'famine', { pop: adults }, true);
  }
  if (before.pop > 40 && now.pop < before.pop * 0.7 && !tooSoon(world, 'crash')) {
    const deaths = hist.slice(-3).reduce((sum, r) => r.deaths.map((v, k) => v + (sum[k] ?? 0)), []);
    let top = 0;
    deaths.forEach((v, k) => {
      if (v > (deaths[top] ?? 0)) top = k;
    });
    say(world, 'crash', { from: before.pop, to: now.pop, cause: DEATH_CAUSES[top] }, true);
  }
  if (
    now.income > 0 &&
    before.income > 0 &&
    now.income > before.income * 2.5 &&
    now.income > 30 &&
    !tooSoon(world, 'boom')
  ) {
    say(world, 'boom', { income: Math.round(now.income) });
  }
  if (
    colony.counts.queens > (ch.counters.queens ?? 1) &&
    colony.counts.queens > 2 &&
    !tooSoon(world, 'court')
  ) {
    say(world, 'court', { n: colony.counts.queens });
  }
  ch.counters.queens = colony.counts.queens;
}

/** Runs each tick. Most ticks only drain the event queue, which is usually empty. */
export function stepChronicle(world) {
  const list = world.chronicleEvents;
  if (list.length) {
    // Once the colony is gone there is nobody left to write about, so the diary stops.
    const ended = world.colonies[0].ended && !world.chronicle.endWritten;
    for (const e of list) {
      if (world.colonies[0].ended && !ended && e.type !== 'colonyEnded') continue;
      const h = Object.hasOwn(HANDLERS, e.type) ? HANDLERS[e.type] : null;
      if (h) h(world, e);
    }
    list.length = 0;
    if (ended) world.chronicle.endWritten = true;
  }
  if (world.colonies[0].ended) return;
  if (world.tick % TICKS_PER_DAY === 10) {
    checkMilestones(world);
    trailEffects(world);
    checkTrends(world);
    const ch = world.chronicle;
    const day = Math.floor(world.tick / TICKS_PER_DAY);
    if (day % 10 === 0 && day !== ch.lastSummaryDay && day > 0) {
      ch.lastSummaryDay = day;
      write(world, 'season', daySummary(world));
    }
  }
}
