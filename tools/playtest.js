/* global window, document */
// npm run playtest: drives the real game in Chromium and photographs every major screen.
// It fails if the browser console reports any error at all. Browsers live in node_modules.
process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
const { chromium } = await import('playwright');
import { mkdirSync, rmSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { serve } from './serve.js';

const OUT = fileURLToPath(new URL('../playtest-out/', import.meta.url));
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const errors = [];
const notes = [];
const shot = async (page, name) => {
  await page.screenshot({ path: join(OUT, `${name}.png`) });
  notes.push(name);
};

const browser = await chromium.launch();
const server = await serve(0);
const url = `http://127.0.0.1:${server.address().port}/index.html`;

function watch(page, label) {
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`${label} console: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`${label} exception: ${e.message}\n${e.stack}`));
  page.on('requestfailed', (r) => errors.push(`${label} failed request: ${r.url()}`));
  page.on('request', (r) => {
    const u = r.url();
    if (
      !u.startsWith('http://127.0.0.1') &&
      !u.startsWith('file:') &&
      !u.startsWith('blob:') &&
      !u.startsWith('data:')
    ) {
      errors.push(`${label} made a network call: ${u}`);
    }
  });
}

const advance = (page, ticks) =>
  page.evaluate((n) => {
    const app = window.__formicary;
    for (let k = 0; k < n; k++) app.step();
    app.paused = true;
  }, ticks);
const wait = (page, ms = 400) => page.waitForTimeout(ms);

// Part 1: opening index.html directly, as a player double-clicking it would.
{
  const context = await browser.newContext({ viewport: { width: 1366, height: 800 } });
  const page = await context.newPage();
  watch(page, 'file://');
  await page.goto(pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href);
  await wait(page);
  await shot(page, '00-file-menu');
  await page.click('[data-start="sandbox"]');
  await page.waitForFunction(
    () => window.__formicary.world && document.getElementById('menu').classList.contains('hidden'),
    null,
    { timeout: 60000 },
  );
  await wait(page, 800);
  await context.close();
}

// Part 2: the full tour, over HTTP.
const context = await browser.newContext({ viewport: { width: 1366, height: 800 } });
const page = await context.newPage();
watch(page, 'tour');
await page.goto(url);
await wait(page);
await shot(page, '01-menu');
await page.fill('input[aria-label="Seed"]', '4242');
await page.click('[data-start="sandbox"]');
await page.waitForFunction(
  () => window.__formicary.world && document.getElementById('menu').classList.contains('hidden'),
  null,
  { timeout: 60000 },
);
await wait(page, 600);
await shot(page, '02-surface-start');

// Onboarding: first experiment.
const hint = await page.textContent('#hint');
if (!hint.includes('Experiment 1')) errors.push('onboarding did not start');
await page.keyboard.press('v');
await wait(page, 500);
await shot(page, '03-nest-founding');
await page.keyboard.press('v');
await wait(page);

// Grow the colony quickly, with the sim running in big steps.
await advance(page, 600 * 26);
await wait(page, 500);
await shot(page, '04-surface-day26');
await page.selectOption('select[aria-label="Heatmap"]', 'food');
await wait(page, 500);
await shot(page, '05-heatmap-food');
await page.selectOption('select[aria-label="Heatmap"]', 'none');

// Paint a trail.
await page.click('[data-tool="attract"]');
const box = { x: 500, y: 300 };
await page.mouse.move(box.x, box.y);
await page.mouse.down();
for (let k = 0; k < 18; k++) await page.mouse.move(box.x + k * 14, box.y + k * 3);
await page.mouse.up();
await wait(page, 300);
await shot(page, '06-painted-trail');
const strokes = await page.evaluate(
  () =>
    window.__formicary.world.commands.length + (window.__formicary.world.stats.brushStrokes ?? 0),
);
await advance(page, 5);
if (!strokes) errors.push('painting did nothing');

// Food, barrier, inspect, follow.
await page.click('[data-tool="food"]');
await page.mouse.click(650, 420);
await page.click('[data-tool="barrier"]');
await page.mouse.move(520, 480);
await page.mouse.down();
await page.mouse.move(690, 480);
await page.mouse.up();
await advance(page, 120);
await page.click('[data-tool="inspect"]');
const antScreen = await page.evaluate(() => {
  const app = window.__formicary;
  const A = app.world.ants;
  const r = app.renderer;
  for (let i = 0; i < A.top; i++) {
    if (A.alive[i] && A.layer[i] === 0 && A.colony[i] === 0) {
      r.camS.x = A.x[i];
      r.camS.y = A.y[i];
      r.camS.z = 18;
      return true;
    }
  }
  return false;
});
await wait(page, 300);
if (antScreen) {
  await page.mouse.click(683, 400);
  await wait(page, 400);
  await shot(page, '07-inspector-closeup');
  const visible = await page.isVisible('#inspector');
  if (!visible) errors.push('clicking an ant did not open the inspector');
  else {
    await page.click('#inspector button:has-text("Follow")');
    await advance(page, 30);
    await wait(page, 300);
    await shot(page, '08-follow-cam');
    await page.click('#inspector button:has-text("Close")');
  }
}
await page.evaluate(() => {
  const r = window.__formicary.renderer;
  r.camS.z = 3;
});

// Panels.
for (const tab of ['colony', 'charts', 'chronicle', 'book', 'goals', 'saves']) {
  await page.click(`[data-tab="${tab}"]`);
  await wait(page, 300);
  await shot(page, `09-panel-${tab}`);
}
await page.click('[data-tab="colony"]');
await wait(page);
await page.locator('input[aria-label="Foraging"]').fill('3');
await advance(page, 10);
const bias = await page.evaluate(() => window.__formicary.world.colonies[0].policy.taskBias[3]);
if (bias !== 3) errors.push(`foraging slider gave ${bias}`);

// Nest planner.
await page.keyboard.press('v');
await wait(page);
await page.click('[data-tool="markChamber"]');
await page.mouse.click(760, 560);
await advance(page, 300);
await wait(page, 400);
await shot(page, '10-nest-planned');
await page.click('[data-tool="inspect"]');
await page.selectOption('select[aria-label="Heatmap"]', 'temperature');
await wait(page, 500);
await shot(page, '11-nest-heatmap');
await page.selectOption('select[aria-label="Heatmap"]', 'none');
await page.keyboard.press('v');
await wait(page);

// Interventions.
await page.click('button:has-text("Evacuate")');
await page.click('button:has-text("Nuptial flight")');
await page.click('[data-tool="expedition"]');
await page.mouse.click(800, 200);
await advance(page, 60);

// Saves and branches.
await page.click('[data-tab="saves"]');
await wait(page);
await page.fill('input[aria-label="Save name"]', 'Playtest save');
await page.click('#panel button:has-text("Save")');
await page.waitForFunction(
  () => document.getElementById('panel').textContent.includes('Playtest save'),
  null,
  { timeout: 20000 },
);
await page.click('button:has-text("Branch here")');
await wait(page, 1500);
await advance(page, 600 * 3);
const before = await page.evaluate(() => window.__formicary.world.tick);
await page.locator('.ency:has-text("Playtest save") button:has-text("Compare")').click();
await wait(page, 500);
await shot(page, '12-branch-compare');
await page.click('[data-tab="saves"]');
await wait(page, 500);
await page.locator('.ency:has-text("Playtest save") button:has-text("Load")').click();
await page.waitForFunction((t) => window.__formicary.world.tick < t, before, { timeout: 30000 });
await wait(page, 500);
await shot(page, '13-loaded-save');

// Terrarium mode and a long grow.
await page.keyboard.press('u');
await wait(page, 300);
await shot(page, '14-terrarium-ui-hidden');
await page.keyboard.press('u');
await advance(page, 600 * 60);
await wait(page, 600);
await shot(page, '15-surface-established');
await page.keyboard.press('v');
await wait(page, 600);
await shot(page, '16-nest-established');
await page.evaluate(() => {
  const r = window.__formicary.renderer;
  r.camN.z = 1;
});
await wait(page, 500);
await shot(page, '17-nest-whole');
await page.keyboard.press('v');
await page.evaluate(() => {
  const r = window.__formicary.renderer;
  r.camS.z = 1;
});
await wait(page, 500);
await shot(page, '18-surface-whole');

// Corrupt saves must be refused without harming the running game.
const refused = await page.evaluate(() => {
  const app = window.__formicary;
  const t = app.world.tick;
  const a = app.loadText('not json');
  const b = app.loadText('{"magic":"FORMICARY","version":1,"checksum":1,"body":"{}"}');
  return { a, b, same: app.world.tick === t };
});
if (refused.a || refused.b || !refused.same) errors.push('a corrupt save was accepted');

// Window resize and tablet size.
await page.setViewportSize({ width: 820, height: 1100 });
await wait(page, 500);
await shot(page, '19-tablet');
await page.setViewportSize({ width: 1366, height: 800 });

// Campaign.
await page.click('button:has-text("Menu")');
await wait(page);
await shot(page, '20-menu-with-saves');
await page.click('[data-start="rival"]');
await page.waitForFunction(() => window.__formicary.world?.scenario?.id === 'rival', null, {
  timeout: 60000,
});
await wait(page, 500);
await advance(page, 600 * 6);
await page.click('[data-tab="goals"]');
await wait(page, 400);
await shot(page, '21-scenario-goals');

await context.close();
await browser.close();
server.close();

console.log(`Screenshots: ${notes.length}, in playtest-out/`);
if (errors.length) {
  console.log(`Problems found: ${errors.length}`);
  for (const e of errors.slice(0, 40)) console.log(` - ${e}`);
  process.exitCode = 1;
} else {
  console.log('No console errors, no exceptions, no network calls.');
}
