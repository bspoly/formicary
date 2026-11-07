// A lone queen takes about 32 game days to raise her first worker, which is 16 minutes at normal
// speed, with nothing for the player to do. This runs those days quickly. It only sets the speed, so
// it is the same colony it would have been, and it hands back normal speed when there is news.
import { byId } from './dom.js';

const SKIP_SPEED = 64;
const NORMAL_SPEED = 1;

const stillFounding = (world) => {
  const c = world.colonies[0];
  return c.stats.emerged === 0 && c.counts.workers === 0 && c.counts.queens > 0;
};

export function attachFastForward(app) {
  byId('skip').addEventListener('click', () => {
    app.skipping = !app.skipping;
    app.paused = false;
    app.timelapse = false;
    app.speed = app.skipping ? SKIP_SPEED : NORMAL_SPEED;
  });
}

export function renderFastForward(app) {
  const button = byId('skip');
  const world = app.world;
  const founding = !!world && stillFounding(world);
  if (app.skipping && !founding) {
    app.skipping = false;
    app.speed = NORMAL_SPEED;
    if (world?.colonies[0].counts.workers > 0) app.toast('Your first worker has emerged.');
  }
  const show = founding && world.mode !== 'terrarium' && !app.renderer.terrarium;
  button.classList.toggle('hidden', !show);
  if (show) {
    button.textContent = app.skipping
      ? 'Skipping. Back to normal speed'
      : 'Skip to the first worker';
  }
}
