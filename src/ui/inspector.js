// Click an ant and read its small life.
import {
  CASTE_NAMES,
  HISTORY_LEN,
  NUM_TASKS,
  STATE_NAMES,
  TASK_NAMES,
  TICKS_PER_DAY,
} from '../data/constants.js';
import { byId, clear, el } from './dom.js';

const LOAD_NAMES = [
  'nothing',
  'seeds',
  'wet food',
  'leaf for the fungus',
  'soil',
  'waste',
  'a corpse',
  'brood',
];

export function renderInspector(app) {
  const box = byId('inspector');
  const r = app.renderer;
  const i = r.selected;
  const w = app.world;
  const A = w.ants;
  if (i < 0 || !A.alive[i]) {
    if (i >= 0) r.selected = -1;
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  clear(box);
  const colony = w.colonies[A.colony[i]];
  const days = A.age[i] / TICKS_PER_DAY;
  const life = A.life[i] / TICKS_PER_DAY;
  const rows = [
    ['Colony', colony.id === 0 ? 'yours' : colony.species.name],
    ['Job', TASK_NAMES[A.task[i]]],
    ['Doing', STATE_NAMES[A.state[i]]],
    ['Age', `${days.toFixed(1)} of ${life.toFixed(0)} days`],
    [
      'Carrying',
      A.load[i] > 0
        ? `${A.load[i].toFixed(1)} of ${LOAD_NAMES[A.loadType[i]]}`
        : LOAD_NAMES[A.loadType[i]],
    ],
    ['Crop', `${Math.round(A.crop[i] * 100)}%`],
    ['Health', `${Math.round(Math.min(1, A.health[i]) * 100)}%`],
  ];
  if (A.infection[i] > 0) rows.push(['Infection', `${Math.round(A.infection[i] * 100)}%`]);
  rows.push([
    'Remembers',
    A.memQ[i] > 0 ? `food at ${Math.round(A.memX[i])}, ${Math.round(A.memY[i])}` : 'no food site',
  ]);
  const history = [];
  const base = i * HISTORY_LEN;
  for (let k = 0; k < HISTORY_LEN; k++) {
    const v = A.history[base + k];
    if (v > 0) history.push(v);
  }
  history.sort((a, b) => b - a);
  const lines = history.map((v) => {
    const tick = Math.floor(v / 64);
    const code = v % 64;
    const what = code < NUM_TASKS ? `took up ${TASK_NAMES[code]}` : (STATE_NAMES[code - 32] ?? '');
    return el('li', {}, `Day ${Math.floor(tick / TICKS_PER_DAY)}: ${what}`);
  });
  box.append(
    el('h3', {}, `${CASTE_NAMES[A.caste[i]]} #${i}`),
    el(
      'dl',
      {},
      rows.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]),
    ),
    lines.length ? el('ol', {}, lines) : null,
    el(
      'div',
      { class: 'row' },
      el(
        'button',
        {
          class: r.follow === i ? 'on' : '',
          on: {
            click: () => {
              r.follow = r.follow === i ? -1 : i;
            },
          },
        },
        r.follow === i ? 'Following' : 'Follow',
      ),
      el(
        'button',
        {
          on: {
            click: () => {
              r.selected = -1;
              r.follow = -1;
            },
          },
        },
        'Close',
      ),
    ),
  );
}
