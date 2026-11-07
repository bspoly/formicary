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

export const SCENARIOS = [
  {
    id: 'foundress',
    title: 'The lone queen',
    blurb:
      'A newly mated queen seals herself underground with nothing but her own body to feed her brood. Reach 50 workers.',
    setup: { start: 'foundress', rivals: 1 },
    goal: 'Reach 50 workers',
    win: (w) => adults(w) >= 50,
    lose: (w) => !alive(w) && adults(w) === 0,
  },
  {
    id: 'winter',
    title: 'The long cold',
    blurb:
      'Autumn is ending and the larder is thin. Keep the colony and its queen alive until spring.',
    setup: {
      start: 'established',
      workers: 90,
      rivals: 0,
      startDay: 24,
      params: { winterSeverity: 1.6 },
    },
    goal: 'Survive to the first warm day of spring, with 30 adults',
    win: (w) => days(w) >= DAYS_PER_YEAR + 3 && adults(w) >= 30 && alive(w),
    lose: (w) => adults(w) === 0,
  },
  {
    id: 'rival',
    title: 'Too close for comfort',
    blurb:
      'A swift ant colony has moved in close. There is not enough food for both. Outcompete them.',
    setup: {
      start: 'established',
      workers: 90,
      rivals: 1,
      rivalSpecies: 'swift',
      rivalDistance: 60,
      rivalWorkers: 90,
    },
    goal: 'Have more than twice their workers, or see them gone',
    win: (w) => {
      const r = w.colonies[1];
      return (
        !!r && days(w) > 3 && (r.extinct || adults(w) > 2 * (r.counts.workers + r.counts.soldiers))
      );
    },
    lose: (w) => !alive(w) && adults(w) < 5,
  },
  {
    id: 'flood',
    title: 'High water',
    blurb:
      'The rains have come early, and your nest sits low. Keep the brood alive and rebuild after the flood.',
    setup: {
      start: 'established',
      workers: 140,
      rivals: 0,
      params: { rainFrequency: 3.5, floodRate: 0.8 },
      lowNest: true,
    },
    goal: 'Stay above 80 adults for 25 days',
    win: (w) => days(w) >= 25 && adults(w) >= 80,
    lose: (w) => adults(w) < 15,
  },
  {
    id: 'raid',
    title: 'Crimson tide',
    blurb:
      'Raiders are camped nearby and they know where you live. Hold off the columns, and keep your queen.',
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
    goal: 'Survive 30 days with your queen',
    win: (w) => days(w) >= 30 && alive(w),
    lose: (w) => !alive(w) && w.colonies[0].counts.gynes === 0,
  },
  {
    id: 'garden',
    title: 'Colonise the garden',
    blurb: 'A rich garden and plenty of competitors. Mark it with your scent, from wall to wall.',
    setup: { start: 'established', workers: 120, rivals: 2 },
    goal: 'Hold 9000 cells of territory',
    win: (w) => (w.stats.history.at(-1)?.territory ?? 0) >= 9000,
    lose: (w) => !alive(w) && adults(w) === 0,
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
    goal: 'Reach 400 workers despite the gardener',
    win: (w) => adults(w) >= 400,
    lose: (w) => !alive(w) && adults(w) === 0,
  },
  {
    id: 'swarm',
    title: 'The swarm',
    blurb:
      'Army ants have come into the garden. They have no nest and fear nothing, and every few days the whole river of them moves camp. Outlast them.',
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
    goal: 'Keep 60 adults and your queen for 30 days',
    win: (w) => days(w) >= 30 && adults(w) >= 60 && alive(w),
    lose: (w) => !alive(w) && adults(w) < 5,
  },
];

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
