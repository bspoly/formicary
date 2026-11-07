// Scenarios and achievements. Nothing here is required: sandbox and terrarium modes skip it all.
// A goal is a pure function of the world, so scenarios can be tested headlessly.
import {
  CH_GRAVE,
  CH_GUARD,
  CH_HIBERNATE,
  CH_NURSERY,
  CH_STORE,
  CH_WASTE,
  DAYS_PER_YEAR,
  TICKS_PER_DAY,
  WINTER,
} from './constants.js';
import { seasonOf } from '../sim/time.js';

const hasRoom = (w, type) =>
  w.colonies[0].nest.chambers.some((c) => c.type === type && c.state === 'ready');
const adults = (w) => w.colonies[0].counts.workers + w.colonies[0].counts.soldiers;
const food = (w) => w.colonies[0].stores.dry + w.colonies[0].stores.wet;
const days = (w) => Math.floor(w.tick / TICKS_PER_DAY);
const alive = (w) => w.colonies[0].counts.queens > 0;
const territory = (w) => w.stats.history.at(-1)?.territory ?? 0;
const SWARM_BEATEN_BELOW = 120;
const swarmSize = (w) => {
  const r = w.colonies[1];
  return r.extinct ? 0 : r.counts.workers + r.counts.soldiers;
};

/**
 * Goals and deadlines come from BOT.md: a bot played each scenario hands off and with the tools, and
 * these are set where doing nothing usually fails and good play usually succeeds. A hint is what the
 * bot found to work, and is only shown after a loss, so that the answer is still there to be found.
 */
export const SCENARIOS = [
  {
    id: 'foundress',
    title: 'The lone queen',
    blurb:
      'A newly mated queen seals herself underground with nothing but her own body to feed her brood. Raise a real colony before the second summer.',
    setup: { start: 'foundress', rivals: 1 },
    goal: 'Reach 60 adults by day 58',
    deadline: 58,
    win: (w) => adults(w) >= 60,
    lose: (w) => !alive(w) && adults(w) === 0,
    progress: (w) => `${adults(w)} of 60 adults`,
    hint: 'A colony grows as fast as it is fed. Push the Foraging slider up as soon as the first workers are out.',
  },
  {
    id: 'winter',
    title: 'The long cold',
    blurb:
      'Autumn is ending, it has been a poor one, and the larder is nearly empty. Sleeping ants still have to eat. Gather what you can before the frost.',
    setup: {
      start: 'established',
      workers: 90,
      rivals: 0,
      startDay: 22,
      larder: 40,
      params: { winterSeverity: 1.6, dormancyMetabolism: 0.7, resourceAbundance: 0.6 },
    },
    goal: 'Have 150 adults and 100 food on day 43, when spring has come',
    deadline: 43,
    win: (w) => days(w) >= 43 && adults(w) >= 150 && food(w) >= 100 && alive(w),
    lose: (w) => adults(w) === 0,
    progress: (w) =>
      `${adults(w)} adults, ${Math.round(food(w))} food. 150 and 100 needed on day 43`,
    hint: 'There are only eight days to gather in. Push Foraging up and Digging down straight away, before the cold sends everyone to sleep.',
  },
  {
    id: 'rival',
    title: 'Too close for comfort',
    blurb:
      'A swift ant colony has moved in close. There is not enough food for both. Outcompete them, or do something about them.',
    setup: {
      start: 'established',
      workers: 90,
      rivals: 1,
      rivalSpecies: 'swift',
      rivalDistance: 60,
      rivalWorkers: 90,
    },
    goal: 'Have twice their adults, or see them gone, by day 70',
    deadline: 70,
    win: (w) => {
      const r = w.colonies[1];
      return (
        !!r && days(w) > 3 && (r.extinct || adults(w) > 2 * (r.counts.workers + r.counts.soldiers))
      );
    },
    lose: (w) => !alive(w) && adults(w) < 5,
    progress: (w) => {
      const r = w.colonies[1];
      return r.extinct
        ? 'They are gone'
        : `${adults(w)} of yours, ${r.counts.workers + r.counts.soldiers} of theirs`;
    },
    hint: 'Outgrowing them alone is slow. Once you are the stronger colony, use the War menu on the Colony tab.',
  },
  {
    id: 'flood',
    title: 'High water',
    blurb:
      'The rains have come early, and your door sits in a hollow. Every storm runs straight down into the nest.',
    setup: {
      start: 'established',
      workers: 140,
      rivals: 0,
      params: { rainFrequency: 4, floodRate: 1 },
      lowNest: true,
    },
    goal: 'Never fall below 120 adults, and have 250 on day 30',
    deadline: 30,
    win: (w) => days(w) >= 30 && adults(w) >= 250,
    lose: (w) => adults(w) < 120,
    progress: (w) => `${adults(w)} adults. Never below 120, and 250 needed on day 30`,
    hint: 'Water gathers in low ground. The Ground height heatmap shows where it is dry, and New entrance moves the door there. Pushing foragers out into a storm only drowns them.',
  },
  {
    id: 'raid',
    title: 'Crimson tide',
    blurb:
      'Raiders are camped nearby and they know where you live. They come for your food and your brood. Come out of it stronger than you went in.',
    setup: {
      start: 'established',
      workers: 180,
      rivals: 1,
      rivalSpecies: 'raider',
      rivalDistance: 65,
      rivalWorkers: 300,
      raidsFrom: 6,
      params: { rivalAggression: 5 },
    },
    goal: 'Have 270 adults on day 40',
    deadline: 40,
    win: (w) => days(w) >= 40 && adults(w) >= 270,
    lose: (w) => !alive(w) && w.colonies[0].counts.gynes === 0,
    progress: (w) => `${adults(w)} adults. 270 needed on day 40`,
    hint: 'Sending more guards to the door only feeds the fight. Leave Defence alone, and push up Foraging and Soldiers among new adults.',
  },
  {
    id: 'garden',
    title: 'Colonise the garden',
    blurb: 'A rich garden and plenty of competitors. Mark it with your scent, as far as you can.',
    setup: { start: 'established', workers: 120, rivals: 2 },
    goal: 'Hold 4000 cells of territory by day 70',
    deadline: 70,
    win: (w) => territory(w) >= 4000,
    lose: (w) => !alive(w) && adults(w) === 0,
    progress: (w) => `${territory(w)} of 4000 cells`,
    hint: 'Foragers mark the ground they walk, so more foragers hold more ground. Keep Foraging high, and make your push before the cold, because scent fades in winter.',
  },
  {
    id: 'humans',
    title: 'Living beside humans',
    blurb:
      'A tended garden: sugar spills and scraps, but also a gardener with opinions about ants.',
    setup: {
      start: 'established',
      workers: 120,
      rivals: 1,
      params: { hazardRate: 3, resourceAbundance: 1.6 },
      humanGarden: true,
    },
    goal: 'Reach 400 adults by day 40',
    deadline: 40,
    win: (w) => adults(w) >= 400,
    lose: (w) => !alive(w) && adults(w) === 0,
    progress: (w) => `${adults(w)} of 400 adults`,
    hint: 'There is more food here than a colony left alone will fetch. Keep Foraging high, and put repellent around pests near the door.',
  },
  {
    id: 'swarm',
    title: 'The swarm',
    blurb:
      'Army ants have come into the garden. They have no nest and fear nothing, and every few days the whole river of them moves camp. Outgrow them or beat them back, and there is no shame in shutting the door.',
    setup: {
      start: 'established',
      workers: 220,
      rivals: 1,
      rivalSpecies: 'army',
      rivalDistance: 70,
      rivalWorkers: 420,
      raidsFrom: 4,
      params: { rivalAggression: 4 },
    },
    goal: 'Have 190 adults on day 30, or beat the swarm back below 120',
    deadline: 30,
    win: (w) =>
      alive(w) && ((days(w) >= 30 && adults(w) >= 190) || swarmSize(w) < SWARM_BEATEN_BELOW),
    lose: (w) => !alive(w) && adults(w) < 5,
    progress: (w) =>
      `${adults(w)} of yours, ${swarmSize(w)} of theirs. 190 of yours on day 30, or under 120 of theirs`,
    hint: 'Push up Foraging and Soldiers among new adults. Seal the doors when a mass of them reaches you, but open again before the larder runs low, because a sealed colony can starve. Once you outnumber them by half, the War menu can finish it.',
  },
];

/** Time runs out first, so that a goal met on the last day counts and one met after it does not. */
export function scenarioOutcome(sc, w) {
  if (days(w) > sc.deadline) return 'lost';
  if (sc.win(w)) return 'won';
  if (sc.lose(w)) return 'lost';
  return null;
}

export const ACHIEVEMENTS = [
  {
    id: 'firstWorker',
    title: 'First light',
    text: 'Raise your first worker.',
    check: (w) => w.colonies[0].stats.emerged >= 1,
  },
  {
    id: 'hundred',
    title: 'A proper colony',
    text: 'Reach 100 workers.',
    check: (w) => adults(w) >= 100,
  },
  {
    id: 'thousand',
    title: 'A thousand small minds',
    text: 'Reach 1,000 workers.',
    check: (w) => adults(w) >= 1000,
  },
  {
    id: 'twentyK',
    title: 'Superorganism',
    text: 'Reach 20,000 workers.',
    check: (w) => adults(w) >= 20000,
  },
  {
    id: 'threeWinters',
    title: 'Old hands',
    text: 'Survive three winters.',
    check: (w) => days(w) >= 3 * DAYS_PER_YEAR + 2 && adults(w) > 0 && seasonOf(w.tick) !== WINTER,
  },
  {
    id: 'tenChambers',
    title: 'The architects',
    text: 'Build a nest with ten chambers.',
    check: (w) => (w.stats.history.at(-1)?.chambers ?? 0) >= 10,
  },
  {
    id: 'raidHeld',
    title: 'Hold the door',
    text: 'Hold off a raid without losing the queen.',
    check: (w) => !!w.colonies[0].raidsSurvived && alive(w),
  },
  {
    id: 'bigStore',
    title: 'Full larder',
    text: 'Hold 1,000 food in store.',
    check: (w) => food(w) >= 1000,
  },
  {
    id: 'fungus',
    title: 'Green fingers',
    text: 'Discover fungus farming.',
    check: (w) => !!w.colonies[0].discoveries.fungus,
  },
  {
    id: 'aphids',
    title: 'Shepherds',
    text: 'Discover aphid herding.',
    check: (w) => !!w.colonies[0].discoveries.aphids,
  },
  {
    id: 'bridge',
    title: 'Living bridge',
    text: 'See your ants bridge a gap.',
    check: (w) => (w.colonies[0].stats.bridgeLinks ?? 0) > 0,
  },
  {
    id: 'tandem',
    title: 'Follow me',
    text: 'See a tandem run.',
    check: (w) => (w.colonies[0].stats.tandemRuns ?? 0) > 0,
  },
  {
    id: 'groupCarry',
    title: 'Many hands',
    text: 'See a carcass carried home whole.',
    check: (w) => (w.colonies[0].stats.groupCarries ?? 0) > 0,
  },
  {
    id: 'polygyne',
    title: 'A court of queens',
    text: 'Have three queens at once.',
    check: (w) => w.colonies[0].counts.queens >= 3,
  },
  {
    id: 'supercolony',
    title: 'One family',
    text: 'See two daughter colonies living beside you in peace.',
    check: (w) => w.colonies.filter((c) => c.parent === 0 && !c.extinct).length >= 2,
  },
  {
    id: 'conqueror',
    title: 'Last colony standing',
    text: 'Outlast every rival.',
    check: (w) => w.colonies.length > 1 && w.colonies.slice(1).every((c) => c.extinct),
  },
];

/**
 * Tech-like discoveries. None can be bought: each is recognised when the colony has done the thing.
 * Kinds: foraging strategies, nest architecture, defence.
 */
export const DISCOVERIES = [
  {
    id: 'trails',
    kind: 'foraging',
    title: 'Scent trails',
    text: 'Foragers have started laying a path others can follow.',
    check: (w) => w.colonies[0].ledger.foraged > 20,
  },
  {
    id: 'recruitment',
    kind: 'foraging',
    title: 'Passing the word',
    text: 'Ants are telling nestmates where the good food is.',
    check: (w) => (w.colonies[0].stats.recruited ?? 0) > 10,
  },
  {
    id: 'tandem',
    kind: 'foraging',
    title: 'Tandem running',
    text: 'One ant teaching another a route, step by step.',
    check: (w) => (w.colonies[0].stats.tandemRuns ?? 0) > 0,
  },
  {
    id: 'groupCarry',
    kind: 'foraging',
    title: 'Group carrying',
    text: 'Several ants hauling something none could move alone.',
    check: (w) => (w.colonies[0].stats.groupCarries ?? 0) > 0,
  },
  {
    id: 'aphids',
    kind: 'foraging',
    title: 'Aphid herding',
    text: 'Ants tending a herd, milking it for honeydew.',
    check: (w) => !!w.colonies[0].discoveries.aphids,
  },
  {
    id: 'fungus',
    kind: 'foraging',
    title: 'Fungus farming',
    text: 'Leaves grow a garden below ground, and the garden feeds the colony.',
    check: (w) => !!w.colonies[0].discoveries.fungus,
  },
  {
    id: 'bridges',
    kind: 'foraging',
    title: 'Living bridges',
    text: 'Ants linking their bodies so that others can cross water.',
    check: (w) => (w.colonies[0].stats.bridgeLinks ?? 0) > 0,
  },
  {
    id: 'nursery',
    kind: 'architecture',
    title: 'A separate nursery',
    text: 'The brood now has a room of its own.',
    check: (w) => hasRoom(w, CH_NURSERY),
  },
  {
    id: 'granary',
    kind: 'architecture',
    title: 'A granary',
    text: 'Food is kept in a room set aside for it.',
    check: (w) => hasRoom(w, CH_STORE),
  },
  {
    id: 'hibernaculum',
    kind: 'architecture',
    title: 'Deep winter quarters',
    text: 'A room far enough down that the frost cannot reach it.',
    check: (w) => hasRoom(w, CH_HIBERNATE),
  },
  {
    id: 'sanitation',
    kind: 'architecture',
    title: 'Sanitation',
    text: 'Waste and the dead now have somewhere to go that is not the nursery.',
    check: (w) => hasRoom(w, CH_WASTE) || hasRoom(w, CH_GRAVE),
  },
  {
    id: 'ventilation',
    kind: 'architecture',
    title: 'Ventilation',
    text: 'A shaft to the surface lets the nest breathe.',
    check: (w) => w.colonies[0].nest.vents.length > 0,
  },
  {
    id: 'secondDoor',
    kind: 'architecture',
    title: 'A second way out',
    text: 'The colony has more than one entrance.',
    check: (w) => w.colonies[0].nest.entrances.length > 1,
  },
  {
    id: 'guardPost',
    kind: 'defence',
    title: 'A guard post',
    text: 'A room beside the entrance, for those who watch the door.',
    check: (w) => hasRoom(w, CH_GUARD),
  },
  {
    id: 'soldiers',
    kind: 'defence',
    title: 'A soldier caste',
    text: 'Big-headed workers who eat but do not gather.',
    check: (w) => w.colonies[0].counts.soldiers >= 10,
  },
];

export const scenarioById = (id) => SCENARIOS.find((s) => s.id === id);
