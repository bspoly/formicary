// Species tables. Each is a strategy, not a skin: the numbers change which trade-offs pay.
// None of these are real species' data, only plausible caricatures of ant life histories.

const ALL_FOODS = {
  seed: 1,
  insect: 1,
  fruit: 1,
  nectar: 1,
  honeydew: 1,
  substrate: 1,
  scraps: 1,
  sugar: 1,
};

const MIN_BURN = 0.5;

const BASE = {
  /** Multiplies metabolism. The designed species pay for their advantages here. */
  burn: 1,
  /** A nomad has no fixed nest, and moves its whole bivouac every so often. */
  nomad: false,
  speed: 1,
  capacity: 1,
  size: 1,
  attack: 1,
  health: 1,
  aggression: 0.35,
  polygyne: false,
  homeRest: 25,
  maxPopulation: 500,
  growth: 1,
  raidBias: 0,
  brood: 'normal',
  foodPref: ALL_FOODS,
  deposit: 1,
  /** How far beyond the usual radius its guards patrol. Above 1 means a territorial species. */
  patrol: 1,
  /** Multiplies the chance of carrying off brood in a raid. Slave-makers live by this. */
  broodThief: 1,
  /** Farmers carry food to a fungus garden, which only slowly turns into something to eat. */
  farmer: false,
};

export const SPECIES = {
  player: {
    ...BASE,
    id: 'player',
    name: 'Common garden ant',
    latin: 'Formica hortensis',
    blurb: 'A generalist. Trails well, farms if the chance arises, and adapts to almost anything.',
    colour: '#2a1a12',
    maxPopulation: 28000,
    aggression: 0.25,
    polygyne: true,
  },
  raider: {
    ...BASE,
    id: 'raider',
    name: 'Crimson raider',
    latin: 'Formica ruberrima',
    blurb:
      'Lives by war. Sends columns against neighbours and carries off whatever they cannot defend.',
    colour: '#7a2316',
    aggression: 0.8,
    attack: 1.5,
    raidBias: 1,
    maxPopulation: 450,
  },
  swift: {
    ...BASE,
    id: 'swift',
    name: 'Pale swift ant',
    latin: 'Tapinoma velox',
    blurb: 'Light, fast and cowardly. Finds food first and runs when challenged.',
    colour: '#8a6a3c',
    speed: 1.35,
    health: 0.6,
    attack: 0.6,
    aggression: 0.12,
    size: 0.8,
    capacity: 0.7,
    growth: 1.3,
    maxPopulation: 700,
  },
  leafcutter: {
    ...BASE,
    id: 'leafcutter',
    name: 'Green-thumb leafcutter',
    latin: 'Atta viridans',
    blurb: 'Eats almost nothing it carries. Everything goes to a fungus garden below ground.',
    colour: '#5a3a1c',
    foodPref: {
      seed: 0,
      insect: 0,
      fruit: 1,
      nectar: 0,
      honeydew: 0,
      substrate: 2,
      scraps: 0,
      sugar: 0,
    },
    capacity: 1.3,
    farmer: true,
    aggression: 0.25,
    maxPopulation: 600,
  },
  slaver: {
    ...BASE,
    id: 'slaver',
    name: 'Amazon slave-maker',
    latin: 'Polyergus praedo',
    blurb: 'Cannot feed itself well. Raids brood from others and lets the captives work.',
    colour: '#4b1a1a',
    attack: 1.8,
    aggression: 0.7,
    raidBias: 1.4,
    broodThief: 12,
    capacity: 0.6,
    maxPopulation: 300,
  },
  army: {
    ...BASE,
    id: 'army',
    name: 'Marauding army ant',
    latin: 'Eciton praedator',
    blurb:
      'Has no nest, only a bivouac of living bodies, and moves it every few days. It sweeps the ground in columns and eats what cannot run.',
    colour: '#3a2012',
    aggression: 0.9,
    attack: 1.25,
    speed: 1.15,
    raidBias: 2.5,
    broodThief: 4,
    nomad: true,
    maxPopulation: 600,
    growth: 1.3,
    foodPref: {
      seed: 0,
      insect: 2,
      fruit: 0,
      nectar: 0,
      honeydew: 0,
      substrate: 0,
      scraps: 1,
      sugar: 1,
    },
  },
  titan: {
    ...BASE,
    id: 'titan',
    name: 'Stone titan ant',
    latin: 'Camponotus lapidum',
    blurb: 'Big bodied, few and territorial. Rarely starts a fight and rarely loses one.',
    colour: '#120c0a',
    size: 1.5,
    health: 2.4,
    attack: 2,
    speed: 0.85,
    capacity: 1.6,
    aggression: 0.55,
    growth: 0.6,
    patrol: 3,
    maxPopulation: 220,
  },
};

/**
 * The species editor. Each trait is a multiplier the player chooses, and every advantage has a cost:
 * the running total of what was asked for comes back as a higher metabolism for every ant. A colony
 * of small, slow, timid ants burns less, which is its own strategy.
 */
export const DESIGN_TRAITS = [
  {
    key: 'speed',
    label: 'Speed',
    min: 0.7,
    max: 1.4,
    cost: 0.9,
    text: 'Faster trips, and everything else that walking pays for.',
  },
  {
    key: 'capacity',
    label: 'Carrying strength',
    min: 0.7,
    max: 1.5,
    cost: 0.7,
    text: 'More food per trip.',
  },
  {
    key: 'size',
    label: 'Body size',
    min: 0.75,
    max: 1.4,
    cost: 0.2,
    text: 'Bigger bodies carry and bite harder. They already eat more.',
  },
  { key: 'attack', label: 'Bite', min: 0.6, max: 2, cost: 0.35, text: 'Fights end sooner.' },
  { key: 'health', label: 'Toughness', min: 0.6, max: 2, cost: 0.35, text: 'Harder to kill.' },
  {
    key: 'aggression',
    label: 'Boldness',
    min: 0.1,
    max: 0.8,
    cost: 0,
    text: 'Bold ants stand and fight. Timid ants run, and live to forage.',
  },
];

export function designSpecies(choices = {}) {
  const overrides = { designed: true };
  let burn = 1;
  for (const t of DESIGN_TRAITS) {
    const base = SPECIES.player[t.key];
    const raw = choices[t.key];
    const v =
      typeof raw === 'number' && Number.isFinite(raw)
        ? Math.min(t.max, Math.max(t.min, raw))
        : base;
    overrides[t.key] = v;
    burn += ((v - base) / base) * t.cost;
  }
  overrides.burn = Math.max(MIN_BURN, burn);
  if (typeof choices.name === 'string' && choices.name.trim())
    overrides.name = choices.name.trim().slice(0, 40);
  return overrides;
}

export const RIVAL_SPECIES = ['raider', 'swift', 'leafcutter', 'slaver', 'titan'];
