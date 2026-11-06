// Ant dispatch: each tick, each ant does what its state says.
import { S_HOME, S_RETURN, S_SEARCH } from '../data/constants.js';
import { leaveAbstractHome, stepReturn, stepSearch } from './forager.js';

export function stepAnts(world) {
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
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
    }
  }
}
