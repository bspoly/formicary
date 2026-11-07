// The line under the top bar that says how a scenario is going. Deadlines mean little if you have to
// open a tab to find out how close you are. It only reads the world.
import { scenarioById } from '../data/campaign.js';
import { TICKS_PER_DAY } from '../data/constants.js';
import { byId } from './dom.js';

const dayOf = (tick) => Math.floor(tick / TICKS_PER_DAY);

export function renderGoalStrip(app) {
  const box = byId('goal');
  const state = app.world?.scenario;
  box.classList.toggle('hidden', !state);
  if (!state) return;
  const world = app.world;
  const sc = scenarioById(state.id);
  if (state.status === 'playing') {
    box.textContent = `Day ${dayOf(world.tick)} of ${sc.deadline}. ${sc.progress(world)}.`;
    return;
  }
  const won = state.status === 'won';
  box.textContent = won
    ? `Won on day ${dayOf(state.endTick)}. The colony carries on.`
    : `Lost on day ${dayOf(state.endTick)}. See the Goals tab for what might help.`;
  if (app.goalShown !== state.status) {
    app.goalShown = state.status;
    app.toast(won ? `${sc.title}: you did it.` : `${sc.title}: not this time.`);
  }
}
