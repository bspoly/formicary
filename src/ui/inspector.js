// Click an ant and read its small life.
// The frame and buttons are built once. Only the text changes while it is open, because replacing
// a button under the pointer several times a second makes clicks on it go missing.
import {
  BRUSH_FOLLOWING,
  BRUSH_NONE,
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

let parts = null;

function build(app, box) {
  const r = app.renderer;
  const title = el('h3', {});
  const facts = el('dl', {});
  const history = el('ol', {});
  const follow = el(
    'button',
    {
      on: {
        click: () => {
          r.follow = r.follow === r.selected ? -1 : r.selected;
        },
      },
    },
    'Follow',
  );
  const close = el(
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
  );
  clear(box);
  box.append(title, facts, history, el('div', { class: 'row' }, follow, close));
  parts = { title, facts, history, follow };
}

/** Which ant is selected is only true while its slot has not been reused for another ant. */
function selectedAnt(r, A) {
  const i = r.selected;
  if (i < 0) return -1;
  if (!A.alive[i] || A.gen[i] !== r.selectedGen) {
    r.selected = -1;
    if (r.follow === i) r.follow = -1;
    return -1;
  }
  return i;
}

export function renderInspector(app) {
  const box = byId('inspector');
  const r = app.renderer;
  const w = app.world;
  const A = w.ants;
  const i = selectedAnt(r, A);
  if (i < 0) {
    box.classList.add('hidden');
    return;
  }
  box.classList.remove('hidden');
  if (!parts) build(app, box);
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
    ['Health', `${Math.round((A.health[i] / Math.max(1e-6, A.maxHealth[i])) * 100)}%`],
  ];
  if (A.infection[i] > 0) rows.push(['Infection', `${Math.round(A.infection[i] * 100)}%`]);
  rows.push([
    'Remembers',
    A.memQ[i] > 0 ? `food at ${Math.round(A.memX[i])}, ${Math.round(A.memY[i])}` : 'no food site',
  ]);
  if (A.brush[i] !== BRUSH_NONE) {
    rows.push([
      'Your paint',
      A.brush[i] === BRUSH_FOLLOWING ? 'following it this trip' : 'passed it by this trip',
    ]);
  }
  const past = [];
  const base = i * HISTORY_LEN;
  for (let k = 0; k < HISTORY_LEN; k++) {
    const v = A.history[base + k];
    if (v > 0) past.push(v);
  }
  past.sort((a, b) => b - a);

  parts.title.textContent = `${CASTE_NAMES[A.caste[i]]} #${i}`;
  clear(parts.facts);
  parts.facts.append(...rows.flatMap(([a, b]) => [el('dt', {}, a), el('dd', {}, b)]));
  clear(parts.history);
  parts.history.append(
    ...past.map((v) => {
      const tick = Math.floor(v / 64);
      const code = v % 64;
      const what =
        code < NUM_TASKS ? `took up ${TASK_NAMES[code]}` : (STATE_NAMES[code - 32] ?? '');
      return el('li', {}, `Day ${Math.floor(tick / TICKS_PER_DAY)}: ${what}`);
    }),
  );
  const following = r.follow === i;
  parts.follow.classList.toggle('on', following);
  parts.follow.textContent = following ? 'Following' : 'Follow';
}
