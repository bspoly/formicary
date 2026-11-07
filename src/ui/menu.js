// The opening screen: new game, campaign, terrarium, and loading.
import { SCENARIOS } from '../data/campaign.js';
import { DESIGN_TRAITS, SPECIES, designSpecies } from '../data/species.js';
import { GROUP_ORDER, TUNABLES, defaultParams } from '../data/tunables.js';
import {
  CUSTOM_PRESET,
  MAP_SIZES,
  SLIDER_STEPS,
  WORLD_PRESETS,
  choiceFromPreset,
  mapById,
  presetById,
  rivalCapOfMap,
  sliderToValue,
  sweepWarning,
  tunableLabel,
  valueToSlider,
  worldOptionsFrom,
} from '../data/worldOptions.js';
import { byId, clear, el } from './dom.js';
import { showSettings } from './settings.js';

function randomSeed() {
  return Math.floor(Math.random() * 1000000);
}

const showNumber = (v) => String(Number(v.toPrecision(3)));

/** One slider for one tunable, with what it does and what the sweep saw near this value. */
function tunableRow(app, t, values, onChange) {
  const out = el('span', {});
  const warn = el('div', { class: 'warn' });
  const show = () => {
    out.textContent = showNumber(values[t.key]);
    warn.textContent = sweepWarning(t.key, values[t.key]) ?? '';
  };
  const input = el('input', {
    type: 'range',
    min: '0',
    max: String(SLIDER_STEPS),
    step: '1',
    value: String(valueToSlider(t, values[t.key])),
    'aria-label': tunableLabel(t.key),
    'data-tunable': t.key,
    on: {
      input: (e) => {
        values[t.key] = sliderToValue(t, Number(e.target.value));
        show();
        onChange();
      },
    },
  });
  show();
  return el(
    'div',
    { class: 'slider' },
    el('label', {}, el('span', {}, tunableLabel(t.key)), out),
    input,
    el('div', { class: 'note' }, t.effect),
    warn,
  );
}

/** Presets for most people, and every tunable in the simulation for anyone who wants them. */
function worldOptions(app) {
  const box = el('div', {});
  const note = el('div', { class: 'note' });
  const presetSel = el(
    'select',
    {
      'aria-label': 'World preset',
      'data-world': 'preset',
      on: {
        change: (e) => {
          if (e.target.value !== CUSTOM_PRESET)
            app.setPref('world', choiceFromPreset(e.target.value, app.prefs.world.map));
          draw();
        },
      },
    },
    WORLD_PRESETS.map((p) => el('option', { value: p.id }, p.label)),
    el('option', { value: CUSTOM_PRESET }, 'Custom'),
  );
  const rivalSel = el('select', {
    'aria-label': 'Rival colonies',
    'data-world': 'rivals',
    on: {
      change: (e) => {
        app.setPref('world', {
          ...app.prefs.world,
          preset: CUSTOM_PRESET,
          rivals: Number(e.target.value),
        });
        draw();
      },
    },
  });
  const mapNote = el('div', { class: 'note' });
  const mapSel = el(
    'select',
    {
      'aria-label': 'Map size',
      'data-world': 'map',
      on: {
        change: (e) => {
          const choice = app.prefs.world;
          const map = e.target.value;
          app.setPref(
            'world',
            choice.preset === CUSTOM_PRESET
              ? { ...choice, map }
              : choiceFromPreset(choice.preset, map),
          );
          draw();
        },
      },
    },
    MAP_SIZES.map((m) => el('option', { value: m.id }, `${m.label}, ${m.side} across`)),
  );
  const advanced = el('div', {});
  const details = el(
    'details',
    {},
    el('summary', { style: { cursor: 'pointer' } }, 'Advanced: every value in the simulation'),
    advanced,
  );

  function draw() {
    const choice = app.prefs.world;
    presetSel.value = choice.preset;
    mapSel.value = choice.map;
    mapNote.textContent = mapById(choice.map).text;
    clear(rivalSel);
    for (let k = 0; k <= rivalCapOfMap(choice.map); k++)
      rivalSel.append(el('option', { value: String(k) }, String(k)));
    rivalSel.value = String(choice.rivals);
    note.textContent =
      presetById(choice.preset)?.text ?? 'Your own world. Scenarios keep their own rules.';
    clear(advanced);
    const values = defaultParams(choice.params);
    const changed = () => {
      const params = {};
      for (const t of TUNABLES) if (values[t.key] !== t.def) params[t.key] = values[t.key];
      app.setPref('world', { ...app.prefs.world, preset: CUSTOM_PRESET, params });
      presetSel.value = CUSTOM_PRESET;
      note.textContent = 'Your own world. Scenarios keep their own rules.';
    };
    advanced.append(
      el(
        'p',
        { class: 'note' },
        'Warnings come from the sensitivity sweep, which ran each value alone, with four colonies. Combinations are untested, which is half the fun.',
      ),
    );
    for (const group of GROUP_ORDER) {
      advanced.append(el('h3', {}, group));
      for (const t of TUNABLES) {
        if (t.group === group) advanced.append(tunableRow(app, t, values, changed));
      }
    }
  }
  box.append(
    el('div', { class: 'row' }, el('b', {}, 'World'), presetSel),
    note,
    el('div', { class: 'row', style: { marginTop: '6px' } }, el('b', {}, 'Map size'), mapSel),
    mapNote,
    el(
      'div',
      { class: 'row', style: { margin: '6px 0' } },
      el('b', {}, 'Rival colonies'),
      rivalSel,
    ),
    details,
  );
  draw();
  return box;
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
                  ...worldOptionsFrom(app.prefs.world),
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
      el(
        'div',
        { class: 'row' },
        el('h2', {}, 'A new colony'),
        el(
          'button',
          { 'data-open-settings': 'menu', on: { click: () => showSettings(app, true) } },
          'Settings',
        ),
      ),
      el(
        'div',
        { class: 'choices' },
        start(
          'A lone queen',
          'Begin as the first day of a colony. Sandbox rules, all tools free.',
          () =>
            app
              .newGame({ seed: seed(), mode: 'sandbox', ...worldOptionsFrom(app.prefs.world) })
              .catch(fail),
          'sandbox',
        ),
        start(
          'An established colony',
          'Start with a working nest and sixty workers.',
          () =>
            app
              .newGame({
                seed: seed(),
                mode: 'sandbox',
                start: 'established',
                workers: 60,
                ...worldOptionsFrom(app.prefs.world),
              })
              .catch(fail),
          'established',
        ),
        start(
          'Terrarium',
          'No interface and no goals. Watch the colony run itself.',
          () =>
            app
              .newGame({ seed: seed(), mode: 'terrarium', ...worldOptionsFrom(app.prefs.world) })
              .catch(fail),
          'terrarium',
        ),
      ),
      el(
        'div',
        { class: 'row', style: { marginTop: '8px' } },
        el('span', { class: 'note' }, 'Seed: the same number grows the same world.'),
        seedInput,
      ),
      el('h2', {}, 'The world'),
      worldOptions(app),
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
