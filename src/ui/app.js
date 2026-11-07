// The application: game loop, menus, and wiring between the sim, the renderer and the DOM.
import { createAudio, updateAudio, resumeAudio } from '../audio/audio.js';
import { TICKS_PER_DAY } from '../data/constants.js';
import { createScenarioWorld } from '../player/campaign.js';
import { spawnHazard } from '../surface/hazards.js';
import {
  adaptQuality,
  attachWorld,
  createRenderer,
  renderFrame,
  resizeRenderer,
} from '../render/renderer.js';
import {
  cloneWorld,
  deleteSave,
  deserialiseWorld,
  listSaves,
  loadSaveText,
  serialiseWorld,
  storeSave,
} from '../save/save.js';
import { stepWorld } from '../sim/step.js';
import { createWorld } from '../sim/world.js';
import { byId } from './dom.js';
import { renderHud, buildHud } from './hud.js';
import { attachInput } from './input.js';
import { renderInspector } from './inspector.js';
import { buildMenu, showMenu } from './menu.js';
import { renderHint, resetOnboarding } from './onboarding.js';
import { attachFastForward, renderFastForward } from './fastforward.js';
import { renderGoalStrip } from './goalstrip.js';
import { attachMinimap, renderMinimap } from './minimap.js';
import { buildPanels, refreshPanel } from './panels.js';
import { renderParallelView, startParallelView, stopParallelView } from './parallelview.js';
import { applyPrefs, attachSettingsKeys, loadPrefs, setPref } from './settings.js';
import { buildTools } from './tools.js';

const TICKS_PER_SECOND = 20;
const FRAME_BUDGET_MS = 11;
const TIMELAPSE_BUDGET_MS = 30;
const MAX_STEPS_BEHIND = 2;
const HUD_PERIOD_MS = 200;
const PANEL_PERIOD_MS = 700;
const AUTOSAVE_MS = 120000;

export function startApp() {
  const canvas = byId('game');
  const app = {
    world: null,
    renderer: createRenderer(canvas),
    speed: 1,
    paused: true,
    timelapse: false,
    tool: 'inspect',
    chamberType: 2,
    brushSize: 4,
    tab: 'colony',
    tickDebt: 0,
    measuredSpeed: 0,
    fps: 60,
    audio: createAudio(),
    compare: null,
    onboarding: { step: 0, done: false },
    toastUntil: 0,
    lastHud: 0,
    lastPanel: 0,
    lastAutosave: 0,
    pointer: null,
    scenario: null,
    prefs: loadPrefs(),
  };
  // For the browser playtest, and for anyone curious in the console.
  window.__formicary = app;
  app.debug = { spawnHazard, renderFrame };

  app.newGame = (opts) => beginWorld(app, () => createWorld(opts), opts.mode ?? 'sandbox');
  app.newScenario = (id, seed) => beginWorld(app, () => createScenarioWorld(id, seed), 'campaign');
  app.toast = (text) => toast(app, text);
  app.saveAs = (name, extra) => saveAs(app, name, extra);
  app.branch = () => branch(app);
  app.loadText = (text) => loadText(app, text);
  app.loadNamed = (name) => loadNamed(app, name);
  app.removeSave = (name) => deleteSave(name);
  app.listSaves = listSaves;
  app.exportSave = () => exportSave(app);
  app.compareWith = (save) => {
    app.compare = save;
    app.tab = 'charts';
    refreshPanel(app, true);
  };
  // A parallel future: an exact copy runs alongside, with no further interference from the player.
  // Anything you do from here on is the only difference between the two, and the charts show it.
  app.startParallel = () => {
    if (!app.world) return;
    app.parallel = { world: cloneWorld(app.world), name: 'If you had done nothing from here' };
    startParallelView(app);
    app.tab = 'charts';
    app.toast(
      'A parallel colony is now running without you. Anything you do from here shows up as a difference.',
    );
    refreshPanel(app, true);
  };
  app.stopParallel = () => {
    app.parallel = null;
    stopParallelView();
    refreshPanel(app, true);
  };
  app.setTerrarium = (on) => setTerrarium(app, on);
  app.setPref = (key, value) => setPref(app, key, value);
  app.step = () => {
    app.paused = true;
    if (app.world) stepWorld(app.world);
    if (app.parallel) stepWorld(app.parallel.world);
  };
  app.resumeAudio = () => resumeAudio(app.audio);

  buildMenu(app);
  buildHud(app);
  buildTools(app);
  buildPanels(app);
  attachInput(app);
  attachSettingsKeys(app);
  attachMinimap(app);
  attachFastForward(app);
  applyPrefs(app);

  const resize = () =>
    resizeRenderer(
      app.renderer,
      window.innerWidth,
      window.innerHeight,
      Math.min(2, window.devicePixelRatio || 1),
    );
  window.addEventListener('resize', resize);
  resize();

  byId('wake').addEventListener('click', () => setTerrarium(app, false));
  document.addEventListener('visibilitychange', () => {
    // A hidden tab gets almost no frames. Forget the debt, so that coming back is not a lurch.
    app.tickDebt = 0;
    app.lastFrame = performance.now();
  });
  window.addEventListener('error', (e) => {
    app.lastError = e.message;
  });

  document.body.classList.add('noworld');
  showMenu(app, true);
  requestAnimationFrame((t) => frame(app, t));
}

function beginWorld(app, makeWorld, mode) {
  const loading = byId('loading');
  loading.classList.remove('hidden');
  // Let the loading text paint before the heavy work starts.
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        installWorld(app, makeWorld(), mode);
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        loading.classList.add('hidden');
      }
    }, 30);
  });
}

function installWorld(app, world, mode) {
  app.world = world;
  world.mode = mode ?? world.mode;
  document.body.classList.remove('noworld');
  attachWorld(app.renderer, world);
  app.paused = false;
  app.speed = 1;
  app.timelapse = false;
  app.renderer.follow = -1;
  app.renderer.selected = -1;
  app.renderer.view = 'surface';
  app.compare = null;
  app.parallel = null;
  stopParallelView();
  app.skipping = false;
  app.tickDebt = 0;
  resetOnboarding(
    app,
    !app.prefs.hints || mode === 'terrarium' || mode === 'campaign' || world.tick > 0,
  );
  showMenu(app, false);
  setTerrarium(app, mode === 'terrarium');
  app.tool = 'inspect';
  app.refreshTools?.();
  app.goalShown = null;
  refreshPanel(app, true);
}

function setTerrarium(app, on) {
  app.renderer.terrarium = on;
  document.body.classList.toggle('terrarium', on);
  byId('wake').classList.toggle('hidden', !on);
  if (on && app.world?.mode === 'terrarium' && app.speed < 2) app.speed = 2;
}

function toast(app, text) {
  const t = byId('toast');
  t.textContent = text;
  t.classList.remove('hidden');
  app.toastUntil = performance.now() + 3500;
}

async function saveAs(app, name, extra) {
  if (!app.world) return;
  try {
    await storeSave(name, app.world, extra);
    toast(app, `Saved as "${name}".`);
    refreshPanel(app, true);
  } catch (e) {
    toast(app, `Could not save here: ${e.message}. Use Export instead.`);
  }
}

/** A branch saves "the road not taken" and keeps playing, so two futures can be compared later. */
async function branch(app) {
  if (!app.world) return;
  const copy = cloneWorld(app.world);
  const name = `Branch at day ${Math.floor(copy.tick / 600)} (${new Date().toLocaleTimeString()})`;
  try {
    await storeSave(name, copy, { parent: app.world.seed });
    toast(app, `Branched. "${name}" is saved, and you can load it to try another way.`);
    refreshPanel(app, true);
  } catch (e) {
    toast(app, `Could not store the branch: ${e.message}`);
  }
}

function loadText(app, text) {
  try {
    const world = deserialiseWorld(text);
    installWorld(app, world, world.mode);
    toast(app, 'Loaded.');
    return true;
  } catch (e) {
    toast(app, e.message);
    return false;
  }
}

async function loadNamed(app, name) {
  try {
    loadText(app, await loadSaveText(name));
  } catch (e) {
    toast(app, e.message);
  }
}

function exportSave(app) {
  if (!app.world) return;
  const blob = new Blob([serialiseWorld(app.world)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `formicary-day-${Math.floor(app.world.tick / 600)}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** Runs as many sim ticks as the speed asks for and the frame budget allows. */
function advance(app, dtMs) {
  const world = app.world;
  if (!world || app.paused) {
    app.measuredSpeed = 0;
    return;
  }
  const want = (TICKS_PER_SECOND * app.speed * dtMs) / 1000;
  app.tickDebt = Math.min(app.tickDebt + want, TICKS_PER_SECOND * app.speed * MAX_STEPS_BEHIND);
  const budget = app.timelapse ? TIMELAPSE_BUDGET_MS : FRAME_BUDGET_MS;
  const start = performance.now();
  let done = 0;
  while (app.tickDebt >= 1) {
    stepWorld(world);
    if (app.parallel) stepWorld(app.parallel.world);
    app.tickDebt -= 1;
    done++;
    if ((done & 3) === 0 && performance.now() - start > budget) break;
  }
  const rate = done / Math.max(1e-3, dtMs / 1000) / TICKS_PER_SECOND;
  app.measuredSpeed += (rate - app.measuredSpeed) * 0.1;
}

function frame(app, now) {
  requestAnimationFrame((t) => frame(app, t));
  const dt = Math.min(250, now - (app.lastFrame ?? now));
  app.lastFrame = now;
  app.fps += (1000 / Math.max(1, dt) - app.fps) * 0.05;
  if (!app.world) return;
  advance(app, dt);
  adaptQuality(app.renderer, app.fps);
  app.renderer.simDaysPerSecond = (app.measuredSpeed * TICKS_PER_SECOND) / TICKS_PER_DAY;
  renderFrame(app.renderer, app.world);
  renderParallelView(app);
  updateAudio(app.audio, app.world, app.renderer.view);
  if (now - app.lastHud > HUD_PERIOD_MS) {
    app.lastHud = now;
    renderHud(app);
    renderMinimap(app);
    renderFastForward(app);
    renderGoalStrip(app);
    renderInspector(app);
    renderHint(app);
  }
  if (now - app.lastPanel > PANEL_PERIOD_MS) {
    app.lastPanel = now;
    refreshPanel(app, false);
  }
  if (app.toastUntil && now > app.toastUntil) {
    app.toastUntil = 0;
    byId('toast').classList.add('hidden');
  }
  if (now - app.lastAutosave > AUTOSAVE_MS) {
    app.lastAutosave = now;
    if (!app.paused && app.world.tick > 600) {
      storeSave('Autosave', app.world).catch(() => {});
    }
  }
}
