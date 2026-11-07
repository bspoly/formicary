// npm run bench: the performance target is 60fps with 20,000 ants. This measures the simulation
// headless at several colony sizes, and with --render also real frames in Chromium.
// Use: node tools/bench.js [--render] [--write]. Profile with: node --cpu-prof tools/bench.js
/* global window */
import { writeFileSync } from 'node:fs';
import { createWorld } from '../src/sim/world.js';
import { stepWorld } from '../src/sim/step.js';

const WARMUP_TICKS = 200;
const MEASURE_TICKS = 300;
const SIZES = [1000, 5000, 20000];
const FRAME_BUDGET_MS = 1000 / 60;
const TICKS_PER_FRAME_AT_1X = 20 / 60;

function simBench(workers) {
  const t0 = performance.now();
  const world = createWorld({
    seed: 7,
    start: 'established',
    workers,
    rivals: 2,
    params: { resourceAbundance: 4 },
    flags: { hazards: false },
  });
  const created = performance.now() - t0;
  for (let k = 0; k < WARMUP_TICKS; k++) stepWorld(world);
  const t1 = performance.now();
  for (let k = 0; k < MEASURE_TICKS; k++) stepWorld(world);
  const ms = (performance.now() - t1) / MEASURE_TICKS;
  const A = world.ants;
  let surface = 0;
  for (let i = 0; i < A.top; i++) if (A.alive[i] && A.layer[i] === 0) surface++;
  return { workers, alive: A.count, surface, created, ms };
}

async function renderBench() {
  process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
  const { chromium } = await import('playwright');
  const { serve } = await import('./serve.js');
  const browser = await chromium.launch();
  const server = await serve(0);
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.evaluate(() => {
    const app = window.__formicary;
    return app.newGame({
      seed: 7,
      start: 'established',
      workers: 20000,
      rivals: 2,
      mode: 'terrarium',
      params: { resourceAbundance: 4 },
    });
  });
  await page.waitForFunction(() => window.__formicary.world?.ants.count > 19000, null, {
    timeout: 120000,
  });
  // Run to mid-morning, so that foragers have spread out over the map before anything is timed.
  await page.evaluate(() => {
    const app = window.__formicary;
    for (let k = 0; k < 420; k++) app.step();
  });
  const views = [
    ['surface, whole map', 'surface', 3],
    ['surface, mid zoom', 'surface', 7],
    ['surface, close', 'surface', 20],
    ['nest, whole', 'nest', 8],
    ['nest, close', 'nest', 18],
  ];
  const rows = [];
  for (const [label, view, zoom] of views) {
    const row = await page.evaluate(
      async ([v, z]) => {
        const app = window.__formicary;
        app.paused = false;
        app.speed = 1;
        app.setTerrarium(true);
        const r = app.renderer;
        r.view = v;
        if (v === 'surface') r.camS.z = z;
        else r.camN.z = z;
        const times = [];
        let last = performance.now();
        await new Promise((resolve) => {
          const tick = () => {
            const now = performance.now();
            times.push(now - last);
            last = now;
            if (times.length < 90) window.requestAnimationFrame(tick);
            else resolve();
          };
          window.requestAnimationFrame(tick);
        });
        times.sort((a, b) => a - b);
        return {
          medianFrame: times[times.length >> 1],
          p95Frame: times[Math.floor(times.length * 0.95)],
          drawn: r.drawnAnts,
          population: app.world.ants.count,
        };
      },
      [view, zoom],
    );
    rows.push({ label, ...row });
  }
  await browser.close();
  server.close();
  return { rows, errors };
}

const lines = ['# Performance', ''];
const sim = [];
for (const size of SIZES) {
  const r = simBench(size);
  sim.push(r);
  console.log(
    `${String(size).padStart(6)} workers: ${r.ms.toFixed(2)} ms per tick, ${r.surface} on the surface, created in ${r.created.toFixed(0)} ms`,
  );
}
lines.push('## Simulation, headless', '');
lines.push(
  `One tick per three frames at 1x, so the budget per tick at 1x is ${(FRAME_BUDGET_MS / TICKS_PER_FRAME_AT_1X).toFixed(0)} ms if nothing else ran.`,
  '',
);
lines.push(
  '| Workers | ms per tick | Highest speed that holds 60fps, with 8 ms left for drawing |',
);
lines.push('| --- | --- | --- |');
for (const r of sim) {
  const maxSpeed = (FRAME_BUDGET_MS - 8) / (r.ms * TICKS_PER_FRAME_AT_1X);
  lines.push(`| ${r.workers} | ${r.ms.toFixed(2)} | about ${maxSpeed.toFixed(1)}x |`);
}
lines.push('');

if (process.argv.includes('--render')) {
  const { rows, errors } = await renderBench();
  lines.push('## Rendering, 20,000 ants, Chromium headless at 1366 by 800', '');
  lines.push(
    'Frame times include the simulation at 1x. Headless Chromium draws canvas in software, so this is pessimistic against a laptop with a GPU.',
    '',
  );
  lines.push('| View | Ants drawn | Median frame, ms | 95th percentile, ms |');
  lines.push('| --- | --- | --- | --- |');
  for (const r of rows) {
    lines.push(
      `| ${r.label} | ${r.drawn} | ${r.medianFrame.toFixed(1)} | ${r.p95Frame.toFixed(1)} |`,
    );
    console.log(
      `${r.label.padEnd(22)} ${String(r.drawn).padStart(6)} drawn, median ${r.medianFrame.toFixed(1)} ms, p95 ${r.p95Frame.toFixed(1)} ms`,
    );
  }
  lines.push('');
  if (errors.length) console.log('Browser errors:', errors);
}
lines.push(
  '## What was found by profiling',
  '',
  '- The sim spends its time in neighbour queries, nest walking and per-ant upkeep. A Math.pow per ant per tick, for a value shared by the whole colony, was removed.',
  '- Rendering was dominated by drawing every ant in full whenever zoom allowed it. 4,600 detailed ants cost 90 ms a frame, against 9 ms for everything else on the surface put together. Level of detail now depends on how many ants are on screen as well as on zoom, and a per-ant gradient became a flat body and a highlight.',
  '- Past 8,000 visible ants, oriented dashes give way to plain rectangles. This took the crowded nest from about 40 ms to 16 ms a frame.',
  '- The renderer sheds three decorative full-screen effects if its own frame rate falls below 42, and restores them when it has headroom.',
  '- A Web Worker for the sim was not used. Sharing the world with the renderer without copying needs SharedArrayBuffer, which browsers refuse on file:// pages, and running by opening index.html is a hard requirement. The sim already costs under 2 ms per frame at 1x with 20,000 ants, so it would add little at normal speed. At high speeds the sim runs as fast as its frame budget allows, and the bar shows the speed actually reached.',
  '',
  '## What this does and does not show',
  '',
  'These numbers come from headless Chromium with no GPU, so every pixel is drawn in software on the CPU. The surface view at 20,000 ants runs at about 30 to 50fps here, depending on zoom, and the nest view at about 60fps. A laptop with a GPU should do better on the surface, where the remaining cost is image scaling and blending, but that has not been measured, so the 60fps target on the surface is not confirmed.',
  '',
);
if (process.argv.includes('--write')) {
  writeFileSync(new URL('../PERFORMANCE.md', import.meta.url), lines.join('\n') + '\n');
}
