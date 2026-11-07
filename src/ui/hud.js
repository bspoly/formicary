// The top bar: date, weather, numbers, time controls and view switches.
import { dateString } from '../sim/time.js';
import { HEATMAPS, NEST_HEATMAPS } from '../render/heatmap.js';
import { byId, clear, el, fmt } from './dom.js';
import { showMenu } from './menu.js';
import { showSettings } from './settings.js';

const WEATHER_WORDS = {
  clear: 'clear',
  cloudy: 'cloudy',
  rain: 'rain',
  storm: 'storm',
  windy: 'windy',
  heatwave: 'heatwave',
  coldsnap: 'cold snap',
  drought: 'drought',
};

let stats;
const SPEEDS = [1, 2, 4, 8, 16, 32, 64];

export function buildHud(app) {
  const hud = byId('hud');
  clear(hud);
  stats = {
    date: el('span', { class: 'stat' }),
    weather: el('span', { class: 'stat' }),
    pop: el('span', { class: 'stat', title: 'Workers and soldiers' }),
    brood: el('span', { class: 'stat', title: 'Eggs, larvae and pupae' }),
    food: el('span', { class: 'stat', title: 'Food in store' }),
    speed: el('span', { class: 'stat', title: 'Actual simulation speed' }),
  };
  app.ui = app.ui ?? {};
  const pause = el(
    'button',
    { title: 'Pause or resume (space)', on: { click: () => (app.paused = !app.paused) } },
    'Pause',
  );
  const stepBtn = el('button', { title: 'Run one tick', on: { click: () => app.step() } }, 'Step');
  const speedSel = el(
    'select',
    {
      title: 'Speed',
      on: {
        change: (e) => {
          app.speed = Number(e.target.value);
          app.timelapse = false;
          app.paused = false;
        },
      },
    },
    SPEEDS.map((s) => el('option', { value: String(s) }, `${s}x`)),
  );
  const lapse = el(
    'button',
    {
      title: 'Timelapse: run as fast as the machine can, for watching seasons pass',
      on: {
        click: () => {
          app.timelapse = !app.timelapse;
          if (app.timelapse) {
            app.speed = 64;
            app.paused = false;
          }
        },
      },
    },
    'Timelapse',
  );
  const viewBtn = el(
    'button',
    { title: 'Switch view (V)', on: { click: () => switchView(app) } },
    'Nest view',
  );
  const heat = el('select', {
    title: 'Heatmap',
    'aria-label': 'Heatmap',
    on: {
      change: (e) => {
        if (app.renderer.view === 'surface') app.renderer.heatmap = e.target.value;
        else app.renderer.nestHeatmap = e.target.value;
      },
    },
  });
  const antEye = el(
    'button',
    {
      title: 'Ant-eye zoom: go right in close',
      on: {
        click: () => {
          const r = app.renderer;
          const cam = r.view === 'surface' ? r.camS : r.camN;
          cam.z = cam.z >= 14 ? (r.view === 'surface' ? 4 : 7) : 26;
        },
      },
    },
    'Ant eye',
  );
  const mute = el(
    'button',
    {
      title: 'Sound on or off',
      on: {
        click: () => {
          app.resumeAudio();
          app.setPref('muted', !app.prefs.muted);
        },
      },
    },
    'Sound on',
  );
  app.ui.mute = mute;
  const settings = el(
    'button',
    { 'data-open-settings': 'hud', on: { click: () => showSettings(app, true) } },
    'Settings',
  );
  const menu = el('button', { on: { click: () => showMenu(app, true) } }, 'Menu');
  hud.append(
    el('div', { class: 'bar' }, stats.date, stats.weather),
    el('div', { class: 'bar' }, stats.pop, stats.brood, stats.food),
    el('div', { class: 'bar' }, pause, stepBtn, speedSel, lapse, stats.speed),
    el('div', { class: 'bar' }, viewBtn, heat, antEye),
    el('div', { class: 'bar' }, mute, settings, menu),
  );
  app.ui.pause = pause;
  app.ui.speedSel = speedSel;
  app.ui.viewBtn = viewBtn;
  app.ui.heat = heat;
  app.ui.lapse = lapse;
  fillHeat(app);
}

function fillHeat(app) {
  const heat = app.ui.heat;
  clear(heat);
  const surface = app.renderer.view === 'surface';
  const list = surface ? HEATMAPS : NEST_HEATMAPS;
  for (const k in list)
    heat.append(el('option', { value: k }, k === 'none' ? 'Heatmap: off' : list[k].label));
  heat.value = surface ? app.renderer.heatmap : app.renderer.nestHeatmap;
}

export function switchView(app) {
  app.renderer.follow = -1;
  app.renderer.view = app.renderer.view === 'surface' ? 'nest' : 'surface';
  app.ui.viewBtn.textContent = app.renderer.view === 'surface' ? 'Nest view' : 'Surface view';
  fillHeat(app);
  app.refreshTools?.();
}

export function renderHud(app) {
  const w = app.world;
  if (!w) return;
  // The bar wraps on narrow screens, and the panels below it need to know how tall it is.
  const height = byId('hud').offsetHeight;
  if (height && height !== app.ui.hudHeight) {
    app.ui.hudHeight = height;
    document.documentElement.style.setProperty('--hud-h', `${height}px`);
  }
  const c = w.colonies[0].counts;
  const colony = w.colonies[0];
  stats.date.textContent = dateString(w.tick);
  stats.weather.textContent = `${Math.round(w.weather.temp)}°, ${WEATHER_WORDS[w.weather.kind] ?? w.weather.kind}`;
  stats.pop.textContent = `Ants ${fmt(c.workers + c.soldiers)}${c.queens ? '' : ', no queen'}`;
  stats.brood.textContent = `Brood ${fmt(c.eggs + c.larvae + c.pupae)}`;
  stats.food.textContent = `Food ${fmt(colony.stores.dry + colony.stores.wet)}`;
  stats.speed.textContent = app.paused ? 'paused' : `${app.measuredSpeed.toFixed(1)}x`;
  app.ui.pause.textContent = app.paused ? 'Play' : 'Pause';
  app.ui.pause.classList.toggle('on', app.paused);
  app.ui.lapse.classList.toggle('on', app.timelapse);
  if (document.activeElement !== app.ui.speedSel) app.ui.speedSel.value = String(app.speed);
  const expected = app.renderer.view === 'surface' ? 'Nest view' : 'Surface view';
  if (app.ui.viewBtn.textContent !== expected) {
    app.ui.viewBtn.textContent = expected;
    fillHeat(app);
    app.refreshTools?.();
  }
}
