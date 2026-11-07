// The tool palette. What is on offer changes with the view.
import {
  CHAMBER_NAMES,
  CH_FUNGUS,
  CH_GRAVE,
  CH_GUARD,
  CH_HIBERNATE,
  CH_NURSERY,
  CH_QUEEN,
  CH_STORE,
  CH_WASTE,
} from '../data/constants.js';
import { issue } from '../player/commands.js';
import { byId, clear, el } from './dom.js';

const SURFACE_TOOLS = [
  { id: 'inspect', label: 'Look', hint: 'Click an ant to follow its life. Drag to pan.' },
  { group: 'Scent' },
  {
    id: 'attract',
    label: 'Paint trail',
    hint: 'Paint attractant. Ants may follow, if it leads anywhere.',
  },
  { id: 'repel', label: 'Paint repellent', hint: 'Paint a smell ants will turn from.' },
  { id: 'nogo', label: 'No-go zone', hint: 'A strong, lasting repellent.' },
  { id: 'marker', label: 'Scent marker', hint: 'One strong dab of attractant, to mark a spot.' },
  { group: 'Interventions' },
  { id: 'food', label: 'Place food', hint: 'Drop a pile of seeds. Ants still have to find it.' },
  {
    id: 'barrier',
    label: 'Barrier',
    hint: 'Drag a line. Barriers will not land on an ant or a door.',
  },
  { id: 'unbarrier', label: 'Remove barrier', hint: 'Drag across a barrier to remove it.' },
  { id: 'plank', label: 'Bridge', hint: 'Drag a plank across water.' },
  {
    id: 'expedition',
    label: 'Expedition',
    hint: 'Click a far place. A scented road appears, and more scouts go out.',
  },
  {
    id: 'counter',
    label: 'Counter a pest',
    hint: 'Click near a pest. Small ones are cleared, large ones hurt.',
  },
  {
    id: 'entrance',
    label: 'New entrance',
    hint: 'Click where you want a new door. Diggers must cut it first.',
  },
];

const CHAMBER_TYPES = [
  CH_NURSERY,
  CH_STORE,
  CH_QUEEN,
  CH_HIBERNATE,
  CH_FUNGUS,
  CH_WASTE,
  CH_GRAVE,
  CH_GUARD,
];

const NEST_TOOLS = [
  { id: 'inspect', label: 'Look', hint: 'Click an ant to follow its life. Drag to pan.' },
  { group: 'Nest planner' },
  {
    id: 'markChamber',
    label: 'Mark a chamber',
    hint: 'Click where you would like a room. Diggers go there if they can spare the effort.',
  },
  {
    id: 'markTunnel',
    label: 'Mark a tunnel',
    hint: 'Drag from the nest to where the tunnel should go.',
  },
  {
    id: 'markVent',
    label: 'Ventilation shaft',
    hint: 'Click a spot. A shaft runs from there up to the surface.',
  },
  {
    id: 'markEntrance',
    label: 'New entrance',
    hint: 'Click a column of the nest. Diggers cut upward from there, and a second door opens.',
  },
  {
    id: 'relocate',
    label: 'Move the brood',
    hint: 'Click a chamber. Nurses will carry the brood there.',
  },
];

/** What the player last asked for. A paused game has not applied it yet, but the button should show it. */
function sealWanted(world) {
  if (!world) return false;
  const queued = [...world.commands].reverse().find((k) => k.type === 'sealDoors');
  return queued ? queued.shut === true : (world.colonies[0].nest?.sealOrder ?? false);
}

export function buildTools(app) {
  app.refreshTools = () => refresh(app);
  refresh(app);
}

function refresh(app) {
  const box = byId('tools');
  clear(box);
  const surface = app.renderer.view === 'surface';
  const list = surface ? SURFACE_TOOLS : NEST_TOOLS;
  if (!list.some((t) => t.id === app.tool)) app.tool = 'inspect';
  for (const t of list) {
    if (t.group) {
      box.append(el('h4', {}, t.group));
      continue;
    }
    if (t.id === 'food' && app.world?.rules?.placedFood === false) continue;
    box.append(
      el(
        'button',
        {
          class: app.tool === t.id ? 'on' : '',
          title: t.hint,
          'data-tool': t.id,
          on: {
            click: () => {
              app.tool = t.id;
              app.toast(t.hint);
              refresh(app);
            },
          },
        },
        t.label,
      ),
    );
  }
  if (!surface && app.tool === 'markChamber') {
    box.append(
      el(
        'select',
        {
          'aria-label': 'Chamber type',
          on: {
            change: (e) => {
              app.chamberType = Number(e.target.value);
            },
          },
        },
        CHAMBER_TYPES.map((t) =>
          el('option', { value: String(t), selected: t === app.chamberType }, CHAMBER_NAMES[t]),
        ),
      ),
    );
  }
  if (surface && (app.tool === 'attract' || app.tool === 'repel' || app.tool === 'nogo')) {
    box.append(
      el('label', { class: 'note' }, 'Brush size'),
      el('input', {
        type: 'range',
        min: '1',
        max: '14',
        value: String(app.brushSize),
        'aria-label': 'Brush size',
        on: {
          input: (e) => {
            app.brushSize = Number(e.target.value);
          },
        },
      }),
    );
  }
  box.append(el('h4', {}, 'Colony'));
  box.append(
    el(
      'button',
      {
        title: 'Encourage the colony to rear winged young, and release any that are ready',
        on: {
          click: () => {
            issue(app.world, { type: 'triggerNuptial' });
            app.toast(
              'The colony will favour winged young, and any that are ready may fly on a warm day.',
            );
          },
        },
      },
      'Nuptial flight',
    ),
    el(
      'button',
      {
        title: 'Raise the alarm and carry brood to the highest room',
        on: {
          click: () => {
            issue(app.world, { type: 'evacuate' });
            app.toast('Alarm raised. Nurses are moving the brood.');
          },
        },
      },
      'Evacuate',
    ),
    el(
      'button',
      {
        class: sealWanted(app.world) ? 'on' : '',
        title: 'Plug the doors against raiders and floods. Nothing goes out, and no food comes in.',
        'data-action': 'seal',
        on: {
          click: () => {
            const shut = !sealWanted(app.world);
            issue(app.world, { type: 'sealDoors', shut });
            app.toast(
              shut
                ? 'Workers are plugging the doors. Foragers can still get home, but nobody can leave until you open them.'
                : 'Workers are digging the doors out again.',
            );
            refresh(app);
          },
        },
      },
      sealWanted(app.world) ? 'Open the doors' : 'Seal the doors',
    ),
  );
}
