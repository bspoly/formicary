// A small live picture of the parallel colony, showing the same ground as the main view. It draws
// less often and with fewer effects than the main picture, because comparing should not cost the game.
import { attachWorld, createRenderer, renderFrame, resizeRenderer } from '../render/renderer.js';
import { byId } from './dom.js';

const WIDTH = 320;
const HEIGHT = 200;
const DRAW_EVERY_FRAMES = 3;
const TERRAIN_SCALE = 2;

export function startParallelView(app) {
  const canvas = byId('parallelView');
  app.ui.parallelRenderer = app.ui.parallelRenderer ?? createRenderer(canvas);
  const r = app.ui.parallelRenderer;
  resizeRenderer(r, WIDTH, HEIGHT, 1);
  attachWorld(r, app.parallel.world, { terrainScale: TERRAIN_SCALE });
  r.plain = true;
  r.terrarium = true;
  byId('parallelBox').classList.remove('hidden');
}

export function stopParallelView() {
  byId('parallelBox').classList.add('hidden');
}

export function renderParallelView(app) {
  if (!app.parallel) return;
  const main = app.renderer;
  const r = app.ui.parallelRenderer;
  if (main.frame % DRAW_EVERY_FRAMES !== 0) return;
  const shrink = WIDTH / main.width;
  r.view = main.view;
  r.camS.x = main.camS.x;
  r.camS.y = main.camS.y;
  r.camS.z = main.camS.z * shrink;
  r.camN.x = main.camN.x;
  r.camN.y = main.camN.y;
  r.camN.z = main.camN.z * shrink;
  r.lightingMode = main.lightingMode;
  r.simDaysPerSecond = main.simDaysPerSecond;
  renderFrame(r, app.parallel.world);
}
