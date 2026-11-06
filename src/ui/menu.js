// The opening screen: new game, campaign, terrarium, and loading.
import { SCENARIOS } from '../data/campaign.js';
import { byId, clear, el } from './dom.js';

function randomSeed() {
  return Math.floor(Math.random() * 1000000);
}

export function buildMenu(app) {
  const menu = byId('menu');
  clear(menu);
  const seedInput = el('input', {
    type: 'number',
    min: '0',
    value: String(randomSeed()),
    'aria-label': 'Seed',
    style: { maxWidth: '140px' },
  });
  const seed = () => {
    const v = Number(seedInput.value);
    return Number.isFinite(v) ? Math.floor(v) : randomSeed();
  };
  const fail = (e) => app.toast(`That did not work: ${e.message}`);
  const start = (label, text, onClick, id) =>
    el(
      'button',
      { 'data-start': id, on: { click: onClick } },
      el('b', {}, label),
      el('span', {}, text),
    );
  const fileInput = el('input', {
    type: 'file',
    accept: '.json,application/json',
    class: 'hidden',
    on: {
      change: (e) => {
        const f = e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => app.loadText(String(reader.result));
        reader.readAsText(f);
      },
    },
  });
  const resume = el(
    'button',
    { class: 'hidden', on: { click: () => showMenu(app, false) } },
    'Back to the colony',
  );
  app.ui = app.ui ?? {};
  app.ui.resume = resume;
  menu.append(
    el(
      'div',
      { class: 'card' },
      el('h1', {}, 'Formicary'),
      el(
        'p',
        { class: 'tag' },
        'Ants are simple. The colony is not. You are a gardener, not a general.',
      ),
      el('h2', {}, 'A new colony'),
      el(
        'div',
        { class: 'choices' },
        start(
          'A lone queen',
          'Begin as the first day of a colony. Sandbox rules, all tools free.',
          () => app.newGame({ seed: seed(), mode: 'sandbox' }).catch(fail),
          'sandbox',
        ),
        start(
          'An established colony',
          'Start with a working nest and sixty workers.',
          () =>
            app
              .newGame({ seed: seed(), mode: 'sandbox', start: 'established', workers: 60 })
              .catch(fail),
          'established',
        ),
        start(
          'Terrarium',
          'No interface and no goals. Watch the colony run itself.',
          () => app.newGame({ seed: seed(), mode: 'terrarium' }).catch(fail),
          'terrarium',
        ),
      ),
      el(
        'div',
        { class: 'row', style: { marginTop: '8px' } },
        el('span', { class: 'note' }, 'Seed: the same number grows the same world.'),
        seedInput,
      ),
      el('h2', {}, 'Scenarios'),
      el(
        'div',
        { class: 'choices' },
        SCENARIOS.map((s) =>
          start(s.title, s.goal, () => app.newScenario(s.id, seed()).catch(fail), s.id),
        ),
      ),
      el('h2', {}, 'Saved colonies'),
      el(
        'div',
        { class: 'row' },
        el('span', { class: 'note' }, 'Saves and branches are in the Saves tab of a running game.'),
        el(
          'span',
          {},
          resume,
          ' ',
          el('button', { on: { click: () => fileInput.click() } }, 'Import a file'),
          fileInput,
        ),
      ),
      el('div', { id: 'menu-saves', class: 'choices', style: { marginTop: '7px' } }),
    ),
  );
}

async function fillSaves(app) {
  const box = byId('menu-saves');
  clear(box);
  let saves = [];
  try {
    saves = await app.listSaves();
  } catch (e) {
    box.append(
      el(
        'span',
        { class: 'note' },
        'Saved games are not available in this browser mode. Export and Import still work.',
      ),
    );
    return;
  }
  saves.sort((a, b) => b.at - a.at);
  for (const s of saves.slice(0, 6)) {
    box.append(
      el(
        'button',
        { on: { click: () => app.loadNamed(s.name) } },
        el('b', {}, s.name),
        el('span', {}, `Day ${Math.floor(s.tick / 600)}`),
      ),
    );
  }
}

export function showMenu(app, on) {
  byId('menu').classList.toggle('hidden', !on);
  if (on) {
    app.wasPaused = app.paused;
    app.paused = true;
    app.ui?.resume?.classList.toggle('hidden', !app.world);
    fillSaves(app);
  }
}
