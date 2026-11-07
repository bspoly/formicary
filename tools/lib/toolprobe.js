// Do the tools do what they say in the short run? Each is tried on bare ground with plenty of food, so
// the only thing that differs is the tool. This asks a narrower question than the bot does.
import { T_DIG, T_FORAGE, T_GUARD, T_NURSE } from '../../src/data/constants.js';
import { issue } from '../../src/player/commands.js';
import { runTicks, stepWorld } from '../../src/sim/step.js';
import { createWorld } from '../../src/sim/world.js';

const SEEDS = 6;
const DAY = 600;
const DAYS_3 = 3 * DAY;
const REPAINT_EVERY = 300;
const median = (a) => [...a].sort((p, q) => p - q)[a.length >> 1];

function calm(seed, foods, workers = 120) {
  const w = createWorld({
    seed,
    flat: true,
    rivals: 0,
    start: 'established',
    workers,
    nestSite: { x: 128, y: 128 },
    flags: { hazards: false, weather: false, ecology: false, rivals: false },
    foods,
  });
  w.weather.temp = 22;
  w.weather.meanTemp = 22;
  return w;
}

function paintRun(seed, painted) {
  const w = calm(seed, [{ kind: 'seed', x: 238, y: 128, amount: 9000 }]);
  let first = -1;
  for (let t = 0; t < DAYS_3; t++) {
    if (painted && t % REPAINT_EVERY === 0) {
      for (let k = 1; k <= 36; k++) {
        issue(w, { type: 'paint', field: 'attract', x: 128 + k * 3, y: 128, r: 2, amount: 3 });
      }
    }
    stepWorld(w);
    if (first < 0 && w.colonies[0].ledger.foraged > 0) first = t;
  }
  return { first: first < 0 ? DAYS_3 : first, got: w.colonies[0].ledger.foraged };
}

/**
 * A colony that already uses a near pile, whose trail leaves the door the way the paint does. The
 * paint goes on past it to a pile nobody has found. Returns loads taken from that far pile in a day.
 */
function pastKnownRun(seed, painted) {
  const w = calm(seed, [
    { kind: 'seed', x: 160, y: 128, amount: 9000 },
    { kind: 'seed', x: 200, y: 172, amount: 9000 },
  ]);
  runTicks(w, 2 * DAY);
  const far = w.resources.find((r) => r.x === 200);
  const before = far.visits;
  if (painted) {
    const n = Math.ceil(Math.hypot(far.x - 128, far.y - 128) / 3);
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const x = 128 + (far.x - 128) * t;
      const y = 128 + (far.y - 128) * t;
      issue(w, { type: 'paint', field: 'attract', x, y, r: 2, amount: 3 });
    }
  }
  runTicks(w, DAY);
  return far.visits - before;
}

function noGoRun(seed, painted) {
  const w = calm(seed, [{ kind: 'seed', x: 170, y: 128, amount: 9000 }]);
  for (let t = 0; t < DAYS_3; t++) {
    if (painted && t % REPAINT_EVERY === 0) {
      for (let y = 100; y <= 156; y += 3) {
        issue(w, { type: 'paint', field: 'nogo', x: 150, y, r: 3, amount: 6 });
      }
    }
    stepWorld(w);
  }
  return w.colonies[0].ledger.foraged;
}

function sliderRun(seed, task, value) {
  const foods = [
    { kind: 'seed', x: 158, y: 128, amount: 9000 },
    { kind: 'seed', x: 98, y: 128, amount: 9000 },
  ];
  const w = calm(seed, foods, 200);
  if (task >= 0) issue(w, { type: 'policy', task, value });
  runTicks(w, 600);
  const sum = { forage: 0, guard: 0, nurse: 0, dig: 0 };
  let n = 0;
  for (let t = 0; t < DAYS_3; t += 60) {
    runTicks(w, 60);
    const b = w.colonies[0].counts.byTask;
    sum.forage += b[T_FORAGE];
    sum.guard += b[T_GUARD];
    sum.nurse += b[T_NURSE];
    sum.dig += b[T_DIG];
    n++;
  }
  return {
    forage: sum.forage / n,
    guard: sum.guard / n,
    nurse: sum.nurse / n,
    dig: sum.dig / n,
    got: w.colonies[0].ledger.foraged,
  };
}

const seeds = (base) => Array.from({ length: SEEDS }, (_, k) => base + k);

/** Markdown lines for BOT.md. */
export function toolProbeReport() {
  const lines = [
    '',
    '## In the short run',
    '',
    `Each tool tried alone on bare ground with plenty of food, ${SEEDS} seeds, medians.`,
    '',
    '| Experiment | Without | With |',
    '| --- | --- | --- |',
  ];
  const plain = seeds(100).map((s) => paintRun(s, false));
  const brushed = seeds(100).map((s) => paintRun(s, true));
  const medianOf = (rows, key) => median(rows.map((r) => r[key]));
  lines.push(
    `| Painted trail to food 110 cells away: ticks until the first load | ${medianOf(plain, 'first')} | ${medianOf(brushed, 'first')} |`,
    `| The same: food home in 3 days | ${Math.round(medianOf(plain, 'got'))} | ${Math.round(medianOf(brushed, 'got'))} |`,
    `| Painted trail past a pile the colony uses, to one it has not found: loads from that one in a day | ${median(seeds(150).map((s) => pastKnownRun(s, false)))} | ${median(seeds(150).map((s) => pastKnownRun(s, true)))} |`,
    `| No-go line across the route to food: food home in 3 days | ${Math.round(median(seeds(200).map((s) => noGoRun(s, false))))} | ${Math.round(median(seeds(200).map((s) => noGoRun(s, true))))} |`,
  );
  lines.push(
    '',
    '| Slider, 200 workers over 3 days | Foragers | Guards | Nurses | Diggers | Food home |',
    '| --- | --- | --- | --- | --- | --- |',
  );
  const CASES = [
    ['Everything at 100%', -1, 1],
    ['Foraging at 300%', T_FORAGE, 3],
    ['Foraging at 30%', T_FORAGE, 0.3],
    ['Guarding at 300%', T_GUARD, 3],
    ['Nursing at 300%', T_NURSE, 3],
    ['Digging at 300%', T_DIG, 3],
  ];
  for (const [label, task, value] of CASES) {
    const rows = seeds(300).map((s) => sliderRun(s, task, value));
    const cell = (key) => Math.round(medianOf(rows, key));
    lines.push(
      `| ${label} | ${cell('forage')} | ${cell('guard')} | ${cell('nurse')} | ${cell('dig')} | ${cell('got')} |`,
    );
  }
  return lines;
}
