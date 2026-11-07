// The tabbed side panel: dashboard, charts, chronicle, encyclopedia, goals and saves.
import { ACHIEVEMENTS, DISCOVERIES, scenarioById } from '../data/campaign.js';
import { areKin } from '../colony/colony.js';
import { T_DIG, T_FORAGE, T_GUARD, T_NURSE, TASK_NAMES, TICKS_PER_DAY } from '../data/constants.js';
import { issue } from '../player/commands.js';
import { renderChartsPanel } from './charts.js';
import { byId, clear, el, fmt } from './dom.js';

const TABS = [
  ['colony', 'Colony'],
  ['charts', 'Charts'],
  ['chronicle', 'Chronicle'],
  ['book', 'Species'],
  ['goals', 'Goals'],
  ['saves', 'Saves'],
];

const SLIDERS = [
  { task: T_FORAGE, label: 'Foraging' },
  { task: T_NURSE, label: 'Nursing' },
  { task: T_DIG, label: 'Digging' },
  { task: T_GUARD, label: 'Defence' },
];

export function buildPanels(app) {
  const tabs = byId('tabs');
  clear(tabs);
  for (const [id, label] of TABS) {
    tabs.append(
      el(
        'button',
        {
          'data-tab': id,
          on: {
            click: () => {
              app.tab = id;
              refreshPanel(app, true);
            },
          },
        },
        label,
      ),
    );
  }
}

function slider(label, value, min, max, step, format, onInput) {
  const out = el('span', {}, format(value));
  return el(
    'div',
    { class: 'slider' },
    el('label', {}, el('span', {}, label), out),
    el('input', {
      type: 'range',
      min: String(min),
      max: String(max),
      step: String(step),
      value: String(value),
      'aria-label': label,
      on: {
        input: (e) => {
          const v = Number(e.target.value);
          out.textContent = format(v);
          onInput(v);
        },
      },
    }),
  );
}

const pct = (v) => `${Math.round(v * 100)}%`;

function colonyPanel(panel, app) {
  const w = app.world;
  const colony = w.colonies[0];
  const policy = colony.policy;
  panel.append(
    el('h4', {}, 'What the colony should care about'),
    el(
      'p',
      { class: 'note' },
      'These change how urgent each job feels. Ants still choose for themselves, so the colony drifts, it does not jump.',
    ),
    ...SLIDERS.map((s) =>
      slider(s.label, policy.taskBias[s.task], 0.1, 4, 0.1, pct, (v) =>
        issue(w, { type: 'policy', task: s.task, value: v }),
      ),
    ),
    slider('Soldiers among new adults', policy.soldierBias, 0, 4, 0.1, pct, (v) =>
      issue(w, { type: 'policy', soldierBias: v }),
    ),
    el('h4', {}, 'War'),
  );
  // Daughters are family. They will not fight, so they cannot be a target.
  const rivals = w.colonies.slice(1).filter((c) => !c.extinct && !areKin(w, w.colonies[0], c));
  if (!rivals.length) panel.append(el('p', { class: 'note' }, 'No rival colonies nearby.'));
  else {
    panel.append(
      el(
        'select',
        {
          'aria-label': 'War target',
          on: {
            change: (e) => {
              issue(w, { type: 'declareWar', target: Number(e.target.value) });
            },
          },
        },
        el('option', { value: '-1' }, 'At peace'),
        rivals.map((r) =>
          el(
            'option',
            { value: String(r.id), selected: policy.warTarget === r.id },
            r.species.name,
          ),
        ),
      ),
    );
  }
  app.ui.live = el('div', { id: 'liveCounts' });
  panel.append(el('h4', {}, 'Right now'), app.ui.live);
  updateLive(app);
}

function updateLive(app) {
  const box = app.ui.live;
  if (!box || !box.isConnected) return;
  const c = app.world.colonies[0].counts;
  const colony = app.world.colonies[0];
  clear(box);
  const row = (a, b) =>
    el('div', { class: 'row' }, el('span', { class: 'note' }, a), el('span', {}, b));
  box.append(
    row('Workers', fmt(c.workers)),
    row('Soldiers', fmt(c.soldiers)),
    row('Queens', c.queens),
    row('Winged young', c.gynes + c.males),
    row('Eggs, larvae, pupae', `${c.eggs}, ${c.larvae}, ${c.pupae}`),
    row('Dry food, wet food', `${fmt(colony.stores.dry)}, ${fmt(colony.stores.wet)}`),
    row('Fungus garden', fmt(colony.fungus.biomass + colony.fungus.substrate)),
    row('Waste in the nest', fmt(colony.waste)),
    row('Trust in your trails', pct(colony.brushTrust ?? 1)),
  );
  const plug = colony.nest?.doorPlug ?? 0;
  if (plug > 0) box.append(row('Doors', plug >= 1 ? 'sealed' : `plugged ${pct(plug)}`));
  const daughters = app.world.colonies.filter((d) => d.parent === 0 && !d.extinct);
  if (daughters.length) {
    const ants = daughters.reduce((sum, d) => sum + d.counts.workers + d.counts.soldiers, 0);
    box.append(row('Daughter colonies', `${daughters.length}, with ${fmt(ants)} ants`));
  }
  for (let t = 0; t < c.byTask.length; t++) {
    if (c.byTask[t] > 0) box.append(row(`  ${TASK_NAMES[t]}`, fmt(c.byTask[t])));
  }
}

function chroniclePanel(panel, app) {
  const entries = app.world.chronicle.entries;
  if (!entries.length) panel.append(el('p', { class: 'note' }, 'Nothing to report yet.'));
  for (let k = entries.length - 1; k >= Math.max(0, entries.length - 120); k--) {
    const e = entries[k];
    panel.append(
      el('div', { class: `entry${e.big ? ' big' : ''}` }, el('time', {}, e.date), e.text),
    );
  }
}

function bookPanel(panel, app) {
  const seen = Object.values(app.world.chronicle.seen);
  if (!seen.length)
    panel.append(
      el(
        'p',
        { class: 'note' },
        'As the colony meets other creatures, they will be described here.',
      ),
    );
  for (const s of seen) {
    panel.append(
      el(
        'div',
        { class: 'ency' },
        el('b', {}, s.title),
        s.latin ? el('em', {}, ` ${s.latin}`) : null,
        el('div', { class: 'note' }, s.text),
        el('div', { class: 'note' }, `First met: ${s.date}`),
      ),
    );
  }
}

function goalsPanel(panel, app) {
  const w = app.world;
  if (w.scenario) {
    const s = scenarioById(w.scenario.id);
    panel.append(
      el('h4', {}, 'Scenario'),
      el('b', {}, s.title),
      el('p', { class: 'note' }, s.blurb),
      el(
        'p',
        {},
        `Goal: ${s.goal}. `,
        w.scenario.status === 'won'
          ? 'Done.'
          : w.scenario.status === 'lost'
            ? 'Lost, though you may carry on.'
            : `${s.progress(w)}. Day ${Math.floor(w.tick / TICKS_PER_DAY)} of ${s.deadline}.`,
      ),
      w.scenario.status === 'lost' ? el('p', { class: 'note' }, `Next time: ${s.hint}`) : null,
    );
  }
  panel.append(
    el('h4', {}, 'Discoveries'),
    el(
      'p',
      { class: 'note' },
      'Nothing here can be bought. These appear when the colony starts doing them.',
    ),
  );
  const found = w.discoveries ?? {};
  const KINDS = {
    foraging: 'How it feeds',
    architecture: 'How it builds',
    defence: 'How it defends',
  };
  for (const kind in KINDS) {
    panel.append(el('div', { class: 'note', style: { marginTop: '6px' } }, KINDS[kind]));
    for (const d of DISCOVERIES.filter((x) => x.kind === kind)) {
      const has = found[d.id] !== undefined;
      panel.append(
        el(
          'div',
          { class: `ach${has ? ' got' : ''}` },
          el('span', { class: 'mark' }, has ? 'x' : ''),
          el(
            'span',
            {},
            el('b', {}, has ? d.title : 'Not yet seen'),
            has ? el('div', { class: 'note' }, d.text) : null,
          ),
        ),
      );
    }
  }
  panel.append(el('h4', {}, 'Achievements'));
  const got = w.achievements ?? {};
  for (const a of ACHIEVEMENTS) {
    panel.append(
      el(
        'div',
        { class: `ach${got[a.id] ? ' got' : ''}` },
        el('span', { class: 'mark' }, got[a.id] ? 'x' : ''),
        el('span', {}, el('b', {}, a.title), el('div', { class: 'note' }, a.text)),
      ),
    );
  }
}

async function savesPanel(panel, app) {
  const nameInput = el('input', {
    type: 'text',
    value: `Colony ${new Date().toLocaleString()}`,
    'aria-label': 'Save name',
  });
  panel.append(
    el('h4', {}, 'Save'),
    nameInput,
    el(
      'div',
      { class: 'row', style: { marginTop: '6px' } },
      el('button', { on: { click: () => app.saveAs(nameInput.value || 'Colony') } }, 'Save'),
      el(
        'button',
        { title: 'Keep a copy of this moment to come back to', on: { click: () => app.branch() } },
        'Branch here',
      ),
      el('button', { on: { click: () => app.exportSave() } }, 'Export'),
    ),
    el(
      'p',
      { class: 'note' },
      'A branch saves this exact moment. Load it later and try something else, then compare the two with Compare.',
    ),
    el('h4', {}, 'Saved'),
  );
  const list = el('div', {});
  panel.append(list);
  let saves = [];
  try {
    saves = await app.listSaves();
  } catch (e) {
    list.append(el('p', { class: 'note' }, 'Browser storage is unavailable. Export still works.'));
    return;
  }
  saves.sort((a, b) => b.at - a.at);
  if (!saves.length) list.append(el('p', { class: 'note' }, 'Nothing saved yet.'));
  for (const s of saves) {
    list.append(
      el(
        'div',
        { class: 'ency' },
        el('b', {}, s.name),
        el('div', { class: 'note' }, `Day ${Math.floor(s.tick / 600)}`),
        el(
          'div',
          { class: 'row' },
          el('button', { on: { click: () => app.loadNamed(s.name) } }, 'Load'),
          el(
            'button',
            { on: { click: () => app.compareWith({ name: s.name, history: s.history }) } },
            'Compare',
          ),
          el(
            'button',
            {
              on: {
                click: async () => {
                  await app.removeSave(s.name);
                  refreshPanel(app, true);
                },
              },
            },
            'Delete',
          ),
        ),
      ),
    );
  }
}

function drawCharts(app) {
  const compare = app.parallel
    ? { name: app.parallel.name, history: app.parallel.world.stats.history }
    : app.compare;
  clear(app.ui.chartBody);
  renderChartsPanel(app.ui.chartBody, app.world, compare);
}

/** `force` rebuilds the panel. Otherwise only panels that are safe to redraw while read update. */
export function refreshPanel(app, force) {
  if (!app.world) return;
  const panel = byId('panel');
  for (const b of byId('tabs').children) b.classList.toggle('on', b.dataset.tab === app.tab);
  const live = app.tab === 'chronicle' || app.tab === 'charts';
  if (!force) {
    if (app.tab === 'colony') {
      updateLive(app);
      return;
    }
    if (!live) return;
    if (app.tab === 'chronicle' && app.chronicleSeen === app.world.chronicle.entries.length) return;
  }
  const scroll = panel.scrollTop;
  if (!force && app.tab === 'charts' && app.ui.chartBody?.isConnected) {
    // Only the charts redraw. Rebuilding the button as well would lose a click that lands mid-redraw.
    drawCharts(app);
    panel.scrollTop = scroll;
    return;
  }
  clear(panel);
  if (app.tab === 'colony') colonyPanel(panel, app);
  else if (app.tab === 'charts') {
    app.ui.chartBody = el('div', {});
    panel.append(
      el(
        'button',
        { on: { click: () => (app.parallel ? app.stopParallel() : app.startParallel()) } },
        app.parallel ? 'Stop the parallel colony' : 'Start a parallel colony from here',
      ),
      app.ui.chartBody,
    );
    drawCharts(app);
  } else if (app.tab === 'chronicle') {
    chroniclePanel(panel, app);
    app.chronicleSeen = app.world.chronicle.entries.length;
  } else if (app.tab === 'book') bookPanel(panel, app);
  else if (app.tab === 'goals') goalsPanel(panel, app);
  else if (app.tab === 'saves') savesPanel(panel, app);
  panel.scrollTop = scroll;
}
