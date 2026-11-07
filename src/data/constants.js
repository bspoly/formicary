// Structural constants: enums and sizes that define the shape of the simulation.
// Values a player or a sweep might want to change live in tunables.js instead.

export const SAVE_VERSION = 1;
export const SAVE_MAGIC = 'FORMICARY';

// Calendar
export const TICKS_PER_DAY = 600;
export const DAYS_PER_SEASON = 10;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * 4;
export const TICKS_PER_YEAR = TICKS_PER_DAY * DAYS_PER_YEAR;
export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const SPRING = 0;
export const SUMMER = 1;
export const AUTUMN = 2;
export const WINTER = 3;

// World sizes
export const SURFACE_W = 256;
export const SURFACE_H = 256;
export const NEST_W = 160;
export const NEST_H = 100;
export const MAX_ANTS = 32768;
export const MAX_BROOD = 16384;
export const MAX_RIVALS = 4;
/** An ant's colony is stored in one byte, so this many colonies can ever exist in one world. */
export const MAX_COLONIES_EVER = 250;

/** How many times the area of a standard map this one is. Smaller maps keep the standard limits. */
export const areaScaleOf = (w, h) => Math.max(1, (w * h) / (SURFACE_W * SURFACE_H));

/** Living rivals a map can hold. It follows the map's width, not its area, to limit memory. */
export const rivalCapFor = (w, h) => Math.round(MAX_RIVALS * Math.sqrt(areaScaleOf(w, h)));

// Grids
export const CHUNK = 16;
export const PHEROMONE_INTERVAL = 4;
export const NEED_INTERVAL = 20;
export const SPATIAL_CELL = 2;
export const HISTORY_LEN = 8;

// Layers
export const LAYER_SURFACE = 0;
export const LAYER_NEST = 1;
export const LAYER_HOME = 2;

// Castes
export const WORKER = 0;
export const SOLDIER = 1;
export const QUEEN = 2;
export const MALE = 3;
export const GYNE = 4;
export const CASTE_NAMES = ['worker', 'soldier', 'queen', 'male', 'virgin queen'];

// Tasks. A task is the kind of work an ant is engaged in.
export const T_IDLE = 0;
export const T_NURSE = 1;
export const T_DIG = 2;
export const T_FORAGE = 3;
export const T_GUARD = 4;
export const T_UNDERTAKE = 5;
export const T_SCOUT = 6;
export const T_FARM = 7;
export const NUM_TASKS = 8;
export const TASK_NAMES = [
  'resting',
  'nursing',
  'digging',
  'foraging',
  'guarding',
  'undertaking',
  'scouting',
  'farming',
];

// States. A state is what the ant is doing this tick.
export const S_REST = 0;
export const S_WALK = 1;
export const S_EAT = 2;
export const S_NURSE = 3;
export const S_DIG = 4;
export const S_CARRY_SOIL = 5;
export const S_UNLOAD = 6;
export const S_FARM = 7;
export const S_CARRY_WASTE = 8;
export const S_CARRY_BROOD = 9;
export const S_QUEEN = 10;
export const S_SEARCH = 11;
export const S_RETURN = 12;
export const S_GROUP_CARRY = 13;
export const S_TANDEM_LEAD = 14;
export const S_TANDEM_FOLLOW = 15;
export const S_GUARD = 16;
export const S_FIGHT = 17;
export const S_FLEE = 18;
export const S_RAID = 19;
export const S_SEEK_CORPSE = 20;
export const S_CARRY_CORPSE = 21;
export const S_BRIDGE = 22;
export const S_RAFT = 23;
export const S_NUPTIAL = 24;
export const S_DORMANT = 25;
export const S_ISOLATE = 26;
export const S_DUMP_SOIL = 27;
export const S_HOME = 28;
export const S_SEEK_CORPSE_OUTSIDE = 29;
export const STATE_NAMES = [
  'resting',
  'walking through the nest',
  'eating',
  'tending brood',
  'digging',
  'carrying soil',
  'unloading food',
  'tending fungus',
  'carrying waste',
  'carrying brood',
  'laying eggs',
  'searching',
  'returning home',
  'hauling a big item',
  'leading a tandem run',
  'following a tandem run',
  'on guard',
  'fighting',
  'fleeing',
  'raiding',
  'looking for the dead',
  'carrying a corpse',
  'linked in a bridge',
  'rafting',
  'on a nuptial flight',
  'dormant',
  'isolating, sick',
  'dumping soil',
  'inside the home nest',
  'looking for the dead',
];

// Load types
export const L_NONE = 0;
export const L_DRY = 1;
export const L_WET = 2;
export const L_SUBSTRATE = 3;
export const L_SOIL = 4;
export const L_WASTE = 5;
export const L_CORPSE = 6;
export const L_BROOD = 7;

// What one trip makes of the player's paint. It is decided once per trip, then kept.
export const BRUSH_NONE = 0;
export const BRUSH_FOLLOWING = 1;
export const BRUSH_DECLINED = 2;

// Death causes
export const DEATH_CAUSES = [
  'old age',
  'starvation',
  'predator',
  'combat',
  'disease',
  'drowning',
  'cave-in',
  'cold',
  'pesticide',
  'the gardener',
  'entombed',
  'flight',
];
export const D_AGE = 0;
export const D_STARVE = 1;
export const D_PREDATOR = 2;
export const D_COMBAT = 3;
export const D_DISEASE = 4;
export const D_DROWN = 5;
export const D_CAVE = 6;
export const D_COLD = 7;
export const D_PESTICIDE = 8;
export const D_HUMAN = 9;
export const D_ENTOMB = 10;
export const D_FLIGHT = 11;

/** Below this, workers begin raising and accepting a new queen. Used by brood and queen code. */
export const QUEEN_SIGNAL_FAILING = 0.5;

// Brood stages
export const EGG = 0;
export const LARVA = 1;
export const PUPA = 2;

// Surface terrain
export const TR_DIRT = 0;
export const TR_GRASS = 1;
export const TR_LITTER = 2;
export const TR_BARE = 3;
export const TR_PATH = 4;
export const TR_FLOWERS = 5;
export const TR_STONE = 6;
export const TR_LOG = 7;
export const TR_WALL = 8;
export const TR_BARRIER = 9;
export const TR_TWIG = 10;
/** Movement speed multiplier by terrain. */
export const TERRAIN_SPEED = [1, 0.75, 0.65, 1.05, 1.15, 0.7, 0, 0, 0, 0, 0];
/** How well each terrain holds scent. Multiplies evaporation by its inverse. */
export const TERRAIN_PERSIST = [1, 0.8, 0.7, 1.1, 1.3, 0.8, 1, 1, 1, 1, 1];

// Blocked mask bits on the surface
export const BLOCK_SOLID = 1;
export const BLOCK_WATER = 2;

// Nest soil
export const SOIL_AIR = 0;
export const SOIL_TOP = 1;
export const SOIL_LOAM = 2;
export const SOIL_CLAY = 3;
export const SOIL_STONE = 4;
export const SOIL_WET = 5;
/** Work needed per cell. Stone is effectively undiggable. */
export const SOIL_HARDNESS = [0, 1, 1.5, 3, 1000, 5];
/** Structural strength: holds up the roof above a void. */
export const SOIL_STRENGTH = [0, 0.45, 0.7, 1, 1.5, 0.3];

// Chamber types
export const CH_ENTRANCE = 0;
export const CH_QUEEN = 1;
export const CH_NURSERY = 2;
export const CH_STORE = 3;
export const CH_FUNGUS = 4;
export const CH_WASTE = 5;
export const CH_GRAVE = 6;
export const CH_GUARD = 7;
export const CH_HIBERNATE = 8;
export const CH_TUNNEL = 9;
export const NUM_CHAMBER_TYPES = 10;
export const CHAMBER_NAMES = [
  'entrance',
  'queen chamber',
  'nursery',
  'food store',
  'fungus garden',
  'waste dump',
  'graveyard',
  'guard post',
  'hibernation room',
  'tunnel',
];
/** Extra navigation maps beyond one per chamber type. */
export const NAV_FRONTIER = 10;
export const NAV_CORPSE = 11;
export const NUM_NAV = 12;

// Directions on a 4-connected grid.
export const DX4 = [1, -1, 0, 0];
export const DY4 = [0, 0, 1, -1];
