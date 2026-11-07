// Small line charts on canvas. Each series has a colour, and a second data set can be overlaid
// for comparing branches.
import { DEATH_CAUSES } from '../data/constants.js';
import { el } from './dom.js';

const PAD = 4;

function line(ctx, values, w, h, max, colour, dash) {
  if (values.length < 2) return;
  ctx.strokeStyle = colour;
  ctx.lineWidth = 1.5;
  ctx.setLineDash(dash ? [4, 3] : []);
  ctx.beginPath();
  for (let k = 0; k < values.length; k++) {
    const x = PAD + (k / (values.length - 1)) * (w - 2 * PAD);
    const y = h - PAD - (values[k] / max) * (h - 2 * PAD);
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawLines(canvas, series) {
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth * dpr || 300;
  const h = canvas.clientHeight * dpr || 118;
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  let max = 1;
  for (const s of series) for (const v of s.values) if (v > max) max = v;
  ctx.strokeStyle = 'rgba(243,234,216,0.08)';
  ctx.beginPath();
  for (let k = 1; k < 4; k++) {
    ctx.moveTo(0, (h * k) / 4);
    ctx.lineTo(w, (h * k) / 4);
  }
  ctx.stroke();
  for (const s of series) line(ctx, s.values, w, h, max, s.colour, s.dash);
  ctx.fillStyle = 'rgba(243,234,216,0.55)';
  ctx.font = `${10 * dpr}px system-ui`;
  ctx.fillText(Math.round(max).toLocaleString(), PAD + 2, 11 * dpr);
}

/** Thin out long histories so that charts stay quick. */
function thin(rows, limit = 400) {
  if (rows.length <= limit) return rows;
  const step = rows.length / limit;
  const out = [];
  for (let k = 0; k < limit; k++) out.push(rows[Math.floor(k * step)]);
  return out;
}

const pick = (rows, f) => rows.map(f);

const DEATH_COLOURS = [
  '#b8ad98',
  '#d6a24a',
  '#c9463c',
  '#e2705a',
  '#7ca05a',
  '#5a8fc4',
  '#8d6a43',
  '#a0c4e0',
  '#6dbf8f',
  '#e0d060',
  '#6d6078',
  '#c9a0dc',
];

export const CHARTS = [
  {
    title: 'Population by caste',
    series: (rows) => [
      { label: 'Workers', colour: '#e2b264', values: pick(rows, (r) => r.workers) },
      { label: 'Soldiers', colour: '#e0705a', values: pick(rows, (r) => r.soldiers) },
      { label: 'Queens x10', colour: '#fff0a8', values: pick(rows, (r) => r.queens * 10) },
    ],
  },
  {
    title: 'Food',
    series: (rows) => [
      { label: 'In store', colour: '#d9b36a', values: pick(rows, (r) => r.stores) },
      { label: 'Income per day', colour: '#9ec97a', values: pick(rows, (r) => r.income) },
    ],
  },
  {
    title: 'Brood',
    series: (rows) => [
      { label: 'Eggs', colour: '#f8f4e6', values: pick(rows, (r) => r.eggs) },
      { label: 'Larvae', colour: '#e7cfa0', values: pick(rows, (r) => r.larvae) },
      { label: 'Pupae', colour: '#b98f58', values: pick(rows, (r) => r.pupae) },
    ],
  },
  {
    title: 'Who does what',
    series: (rows) => [
      {
        label: 'Forage',
        colour: '#e2b264',
        values: pick(rows, (r) => r.tasks.forage + r.tasks.scout),
      },
      { label: 'Nurse', colour: '#f1c9c0', values: pick(rows, (r) => r.tasks.nurse) },
      { label: 'Dig', colour: '#a07a4d', values: pick(rows, (r) => r.tasks.dig) },
      { label: 'Guard', colour: '#e0705a', values: pick(rows, (r) => r.tasks.guard) },
      { label: 'Rest', colour: '#7f8fa0', values: pick(rows, (r) => r.tasks.idle) },
    ],
  },
  {
    title: 'Deaths per day',
    series: (rows) =>
      DEATH_CAUSES.map((name, k) => ({
        label: name,
        colour: DEATH_COLOURS[k],
        values: pick(rows, (r) => r.deaths[k] ?? 0),
      })).filter((s) => s.values.some((v) => v > 0)),
  },
  {
    title: 'Trail efficiency: straight line against the route walked, in percent',
    series: (rows) => [
      {
        label: 'Efficiency',
        colour: '#ffbe3c',
        values: pick(rows, (r) => (r.trailEfficiency ?? 0) * 100),
      },
    ],
  },
  {
    title: 'Trail strength and territory',
    series: (rows) => [
      {
        label: 'Food trail (total chemical)',
        colour: '#ffbe3c',
        values: pick(rows, (r) => r.trailStrength),
      },
      { label: 'Territory (cells)', colour: '#78f0aa', values: pick(rows, (r) => r.territory) },
    ],
  },
];

export function renderChartsPanel(panel, world, compare) {
  const rows = thin(world.stats.history);
  const nodes = [];
  for (const c of CHARTS) {
    const canvas = el('canvas', { class: 'chart' });
    const series = c.series(rows);
    const legend = el(
      'div',
      { class: 'legend' },
      series.map((s) => el('span', {}, el('i', { style: { background: s.colour } }), s.label)),
    );
    nodes.push(el('h4', {}, c.title), canvas, legend);
    c._pending = { canvas, series };
  }
  if (compare && compare.history?.length) {
    const canvas = el('canvas', { class: 'chart' });
    const other = thin(compare.history);
    const series = [
      { label: 'This colony', colour: '#e2b264', values: pick(rows, (r) => r.pop) },
      { label: compare.name, colour: '#78c0f0', dash: true, values: pick(other, (r) => r.pop) },
    ];
    const legend = el(
      'div',
      { class: 'legend' },
      series.map((s) => el('span', {}, el('i', { style: { background: s.colour } }), s.label)),
    );
    nodes.unshift(el('h4', {}, 'Branch comparison: adults'), canvas, legend);
    panel.append(...nodes);
    drawLines(canvas, series);
  } else {
    panel.append(...nodes);
  }
  for (const c of CHARTS) drawLines(c._pending.canvas, c._pending.series);
}
