// The opening screen: new game, campaign, terrarium, and loading.
import { SCENARIOS } from '../data/campaign.js';
import { DESIGN_TRAITS, SPECIES, designSpecies } from '../data/species.js';
import { byId, clear, el } from './dom.js';

function randomSeed() {
  return Math.floor(Math.random() * 1000000);
}

/** Sliders for each trait. The metabolism figure updates live, which is the point of the thing. */
function speciesEditor(app, seed, fail) {
  const choices = {};
  const cost = el('span', { class: 'note' });
  const update = () => {
    const d = designSpecies(choices);
    cost.textContent = `Every ant will burn food at ${Math.round(d.burn * 100)}% of the usual rate.`;
  };
  const rows = DESIGN_TRAITS.map((t) => {
    const out = el('span', {}, '');
    const input = el('input', {
      type: 'range',
      min: String(t.min),
      max: String(t.max),
      step: '0.05',
      value: String(SPECIES.player[t.key]),
      'aria-label': t.label,
      on: {
        input: (e) => {
          choices[t.key] = Number(e.target.value);
          out.textContent = e.target.value;
          update();
        },
      },
    });
    out.textContent = String(SPECIES.player[t.key]);
    return el(
      'div',
      { class: 'slider', title: t.text },
      el('label', {}, el('span', {}, t.label), out),
      input,
    );
  });
  const name = el('input', {
    type: 'text',
    placeholder: 'Name your species',
    'aria-label': 'Species name',
    maxLength: 40,
  });
  update();
  return el(
    'details',
    {},
    el(
      'summary',
      { style: { cursor: 'pointer' } },
      'Choose its traits. Every advantage has a cost.',
    ),
    el('div', { class: 'row', style: { margin: '6px 0' } }, name),
    ...rows,
    el(
      'div',
      { class: 'row' },
      cost,
      el(
        'button',
        {
          'data-start': 'designed',
          on: {
            click: () =>
              app
                .newGame({
                  seed: seed(),
                  mode: 'sandbox',
                  species: { ...choices, name: name.value },
                })
                .catch(fail),
          },
        },
        'Found this colony',
      ),
    ),
  );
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
      el('h2', {}, 'Design a species'),
      speciesEditor(app, seed, fail),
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
