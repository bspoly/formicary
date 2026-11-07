// Ant dispatch: each tick, each ant lives (ages, burns food), senses, then does what its state says.
import {
  BLOCK_WATER,
  CH_ENTRANCE,
  CH_HIBERNATE,
  D_AGE,
  D_COLD,
  D_DISEASE,
  D_DROWN,
  D_STARVE,
  L_DRY,
  L_NONE,
  L_SUBSTRATE,
  LAYER_HOME,
  LAYER_NEST,
  LAYER_SURFACE,
  QUEEN,
  S_BRIDGE,
  S_DORMANT,
  S_DUMP_SOIL,
  S_FIGHT,
  S_FLEE,
  S_GROUP_CARRY,
  S_GUARD,
  S_HOME,
  S_ISOLATE,
  S_NUPTIAL,
  S_QUEEN,
  S_RAFT,
  S_RAID,
  S_REST,
  S_RETURN,
  S_SEARCH,
  S_SEEK_CORPSE_OUTSIDE,
  S_TANDEM_FOLLOW,
  S_TANDEM_LEAD,
  S_WALK,
} from '../data/constants.js';
import { killAnt } from './death.js';
import { leaveAbstractHome, stepReturn, stepSearch } from './forager.js';
import { startWalk, stepNestAnt, transmit } from './nestAnt.js';
import { anyNeighbour } from './spatial.js';
import {
  contactCheck,
  groomCheck,
  stepBridge,
  stepDump,
  stepFight,
  stepFlee,
  stepGroupCarry,
  stepGuard,
  stepIsolate,
  stepNuptial,
  stepRaft,
  stepRaid,
  stepSeekCorpseOutside,
  stepTandemFollow,
  stepTandemLead,
} from './surfaceAnt.js';
import { stepQueen } from '../colony/queen.js';
import { rand } from '../sim/rng.js';

const CONTACT_PERIOD = 6;
/** Queens sit still in a warm room and burn little for their size. */
const QUEEN_METABOLISM = 0.3;
const NEST_CONTACT_PERIOD = 24;
const HUNGRY_ON_SURFACE = 0.1;
const HOME_HAS_FOOD = 0.5;
const SNACK = 0.15;
const COLD_DAMAGE_TEMP = -3;
const COLD_DAMAGE = 0.0015;
const COLD_HARDY_DEGREES = 3;
/** A badly hurt ant gives up its errand and goes home, where rest can heal it. */
const WOUNDED_BELOW = 0.4;
const NEST_DROWN_DEPTH = 0.6;
const NEST_FLEE_DEPTH = 0.3;
const NEST_DROWN_RATE = 0.004;

/** Metabolism scales with temperature (a Q10 near 2), clamped so nothing burns absurdly fast. */
function metabolicScale(temp) {
  const k = Math.pow(2, (temp - 20) / 10);
  return k < 0.3 ? 0.3 : k > 1.8 ? 1.8 : k;
}

/** The body: age, hunger, illness. Returns false if the ant died. */
function upkeep(world, i, colony, nestTempScale, surfaceScale) {
  const A = world.ants;
  const p = world.params;
  const age = (A.age[i] += 1);
  if (age > A.life[i]) {
    killAnt(world, i, D_AGE);
    return false;
  }
  const layer = A.layer[i];
  if (layer === LAYER_HOME) return true;

  let rate = p.metabolism * A.size[i] * colony.species.burn;
  if (A.caste[i] === QUEEN) rate *= QUEEN_METABOLISM;
  if (layer === LAYER_SURFACE) rate *= surfaceScale;
  else if (A.state[i] === S_DORMANT || colony.dormant) rate *= nestTempScale * p.dormancyMetabolism;
  else rate *= nestTempScale;
  if (colony.abstractNest) rate = 0;
  if (rate > 0) {
    const crop = A.crop[i];
    if (crop >= rate) {
      A.crop[i] = crop - rate;
      colony.ledger.metabolised += rate;
    } else {
      A.crop[i] = 0;
      colony.ledger.metabolised += crop;
      A.health[i] -= p.starveRate;
      if (A.health[i] <= 0) {
        killAnt(world, i, D_STARVE);
        return false;
      }
    }
  }
  if (A.infection[i] > 0) {
    A.infection[i] += p.diseaseProgress;
    if (A.infection[i] >= 1) {
      killAnt(world, i, D_DISEASE);
      return false;
    }
  }
  return true;
}

/** Surface checks that happen before normal behaviour. */
function surfaceReflexes(world, i, colony) {
  const A = world.ants;
  const s = world.surface;
  const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
  const state = A.state[i];
  if (s.block[c] & BLOCK_WATER && state !== S_RAFT && state !== S_BRIDGE && state !== S_NUPTIAL) {
    A.state[i] = S_RAFT;
    return;
  }
  if (state === S_SEARCH && A.health[i] < A.maxHealth[i] * WOUNDED_BELOW) {
    A.state[i] = S_RETURN;
    return;
  }
  if (
    world.weather.temp <
    COLD_DAMAGE_TEMP - (colony.genome ? colony.genome.coldHardy * COLD_HARDY_DEGREES : 0)
  ) {
    A.health[i] -= COLD_DAMAGE;
    if (A.health[i] <= 0) {
      killAnt(world, i, D_COLD);
      return;
    }
  }
  if (
    !colony.abstractNest &&
    A.crop[i] < HUNGRY_ON_SURFACE &&
    (state === S_SEARCH || state === S_RETURN)
  ) {
    const type = A.loadType[i];
    if (type >= L_DRY && type < L_SUBSTRATE && A.load[i] > 0) {
      // Starving with food in the jaws: eat some of it.
      const bite = Math.min(SNACK, A.load[i]);
      A.load[i] -= bite;
      A.crop[i] += bite;
      if (A.load[i] <= 0) A.loadType[i] = L_NONE;
    } else if (state === S_SEARCH && colony.stores.dry + colony.stores.wet > HOME_HAS_FOOD) {
      // Worth going home to eat, but only if there is food there.
      A.state[i] = S_RETURN;
    }
  }
}

function nestReflexes(world, i, colony) {
  const A = world.ants;
  const nest = colony.nest;
  const c = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
  const wet = nest.water[c];
  if (wet > NEST_DROWN_DEPTH) {
    A.health[i] -= NEST_DROWN_RATE;
    if (A.health[i] <= 0) {
      killAnt(world, i, D_DROWN);
      return;
    }
  }
  const state = A.state[i];
  // Rising water sends ants up the tunnels, whatever they were doing. Nobody orders this.
  if (wet > NEST_FLEE_DEPTH && state !== S_WALK && state !== S_QUEEN) {
    startWalk(world, i, CH_ENTRANCE, S_REST);
    return;
  }
  if (colony.dormant && state === S_REST && A.caste[i] !== QUEEN) {
    startWalk(world, i, CH_HIBERNATE, S_DORMANT);
  } else if (!colony.dormant && state === S_DORMANT) {
    A.state[i] = S_REST;
    A.timer[i] = 1 + Math.floor(rand(world.rng) * 100);
  }
}

/** Antennation in the nest: pass along disease, groom each other. */
function nestContact(world, i) {
  const A = world.ants;
  if (A.infection[i] > 0) {
    const colony = A.colony[i];
    anyNeighbour(world, i, 1.5, (j) => {
      if (A.colony[j] !== colony) return false;
      transmit(world, i, j);
      return true;
    });
  }
  groomCheck(world, i);
}

export function stepAnts(world) {
  const A = world.ants;
  const tick = world.tick;
  const lifecycle = world.flags.lifecycle;
  const surfaceScale = metabolicScale(world.weather.temp);
  // Only the player's colony has a nest, so this needs working out once a tick and no more.
  const nestScale = metabolicScale(world.colonies[0].nestTemp ?? 16);
  const multiColony = world.colonies.length > 1;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    const colony = world.colonies[A.colony[i]];
    if (lifecycle) {
      if (!upkeep(world, i, colony, nestScale, surfaceScale)) continue;
    }
    const layer = A.layer[i];
    if (lifecycle && layer === LAYER_SURFACE) {
      surfaceReflexes(world, i, colony);
      if (!A.alive[i]) continue;
      if (multiColony && (tick + i) % CONTACT_PERIOD === 0) contactCheck(world, i);
      if (A.infection[i] > 0 && (tick + i) % CONTACT_PERIOD === 3) groomCheck(world, i);
    } else if (lifecycle && layer === LAYER_NEST && colony.nest) {
      nestReflexes(world, i, colony);
      if (!A.alive[i]) continue;
      if ((tick + i) % NEST_CONTACT_PERIOD === 0 && world.diseasePresent) nestContact(world, i);
    }
    if (layer === LAYER_NEST && A.state[i] !== S_QUEEN) {
      stepNestAnt(world, i);
      continue;
    }
    switch (A.state[i]) {
      case S_SEARCH:
        stepSearch(world, i);
        break;
      case S_RETURN:
        stepReturn(world, i);
        break;
      case S_HOME:
        if (--A.timer[i] <= 0) leaveAbstractHome(world, i);
        break;
      case S_QUEEN:
        stepQueen(world, i);
        break;
      case S_GUARD:
        stepGuard(world, i);
        break;
      case S_SEEK_CORPSE_OUTSIDE:
        stepSeekCorpseOutside(world, i);
        break;
      case S_FIGHT:
        stepFight(world, i);
        break;
      case S_FLEE:
        stepFlee(world, i);
        break;
      case S_DUMP_SOIL:
        stepDump(world, i);
        break;
      case S_ISOLATE:
        stepIsolate(world, i);
        break;
      case S_GROUP_CARRY:
        stepGroupCarry(world, i);
        break;
      case S_TANDEM_LEAD:
        stepTandemLead(world, i);
        break;
      case S_TANDEM_FOLLOW:
        stepTandemFollow(world, i);
        break;
      case S_BRIDGE:
        stepBridge(world, i);
        break;
      case S_RAFT:
        stepRaft(world, i);
        break;
      case S_NUPTIAL:
        stepNuptial(world, i);
        break;
      case S_RAID:
        stepRaid(world, i);
        break;
      case S_WALK:
        // Only nest ants walk maps. A surface ant in this state is an error, so send it home.
        A.state[i] = S_RETURN;
        break;
    }
  }
}
