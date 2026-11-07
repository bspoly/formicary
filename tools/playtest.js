/* global window, document, Event, requestAnimationFrame, localStorage */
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

const FLICKER_CUT = 3;
/** How much greener the ground must look under a fresh brush stroke, out of 255. */
const BRUSH_VISIBLE = 12;
const ANT_WAIT_TRIES = 40;
const ANT_WAIT_TICKS = 150;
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
/** The follow-cam can change the view by itself, so ask for a view rather than toggling. */
const setView = async (page, view) => {
  const now = await page.evaluate(() => window.__formicary.renderer.view);
  if (now !== view) await page.keyboard.press('v');
  await wait(page, 150);
};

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
try {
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
  await advance(page, 600 * 26 + 300); // Noon, so that the pictures are not all taken in the dark.
  await wait(page, 500);
  await shot(page, '04-surface-day26');
  await page.selectOption('select[aria-label="Heatmap"]', 'food');
  await wait(page, 500);
  await shot(page, '05-heatmap-food');
  await page.selectOption('select[aria-label="Heatmap"]', 'none');

  // Paint a trail. It must show at once, even paused, or the brush looks like it did nothing.
  await page.click('[data-tool="attract"]');
  const box = { x: 500, y: 300 };
  const greenAt = (p) =>
    page.evaluate(({ x, y }) => {
      const c = window.__formicary.renderer.canvas;
      const rect = c.getBoundingClientRect();
      const k = c.width / rect.width;
      const px = Math.round((x - rect.left) * k);
      const py = Math.round((y - rect.top) * k);
      return c.getContext('2d').getImageData(px, py, 1, 1).data[1];
    }, p);
  const mid = { x: box.x + 9 * 14, y: box.y + 9 * 3 };
  const greenBefore = await greenAt(mid);
  await page.mouse.move(box.x, box.y);
  await page.mouse.down();
  for (let k = 0; k < 18; k++) await page.mouse.move(box.x + k * 14, box.y + k * 3);
  await page.mouse.up();
  await wait(page, 300);
  await shot(page, '06-painted-trail');
  const greenAfter = await greenAt(mid);
  if (greenAfter - greenBefore < BRUSH_VISIBLE) {
    errors.push(`a painted stroke did not show: green ${greenBefore} then ${greenAfter}`);
  }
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
  // A young colony may have nobody outside right now. Wait for someone, rather than skip the check.
  const findAntOutside = () =>
    page.evaluate(() => {
      const app = window.__formicary;
      const A = app.world.ants;
      const r = app.renderer;
      const s = app.world.surface;
      // Near the map's edge the camera stops short, and the ant would not be mid-screen.
      const fits = (i) =>
        A.alive[i] &&
        A.layer[i] === 0 &&
        A.colony[i] === 0 &&
        A.x[i] > 45 &&
        A.y[i] > 30 &&
        A.x[i] < s.w - 45 &&
        A.y[i] < s.h - 30;
      // An ant following the paint, if there is one, so the inspector can be seen to say so.
      let pick = -1;
      for (let i = 0; i < A.top; i++) {
        if (fits(i) && (pick < 0 || A.brush[i] === 1)) pick = i;
        if (pick >= 0 && A.brush[pick] === 1) break;
      }
      if (pick < 0) return null;
      r.camS.x = A.x[pick];
      r.camS.y = A.y[pick];
      r.camS.z = 18;
      return { follower: A.brush[pick] === 1 };
    });
  let antScreen = await findAntOutside();
  for (let k = 0; k < ANT_WAIT_TRIES && !antScreen; k++) {
    await advance(page, ANT_WAIT_TICKS);
    antScreen = await findAntOutside();
  }
  if (!antScreen) errors.push('no ant ever came outside to inspect');
  await wait(page, 300);
  if (antScreen) {
    await page.mouse.click(683, 400);
    await wait(page, 400);
    await shot(page, '07-inspector-closeup');
    const visible = await page.isVisible('#inspector');
    if (!visible) errors.push('clicking an ant did not open the inspector');
    else {
      // The click picks whichever ant is nearest, which may not be the one the camera went to.
      const brush = await page.evaluate(() => {
        const app = window.__formicary;
        return app.world.ants.brush[app.renderer.selected];
      });
      const text = await page.textContent('#inspector');
      console.log(`inspected an ant whose paint state is ${brush}`);
      if (brush === 1 && !text.includes('following it this trip')) {
        errors.push('the inspector did not say the ant was following the paint');
      }
      if (brush === 0 && text.includes('Your paint')) {
        errors.push('the inspector spoke of paint for an ant that never met it');
      }
      await page.click('#inspector button:has-text("Follow")', { timeout: 3000 });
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
  await setView(page, 'nest');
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
  await setView(page, 'surface');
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
  await setView(page, 'nest');
  await wait(page, 600);
  await shot(page, '16-nest-established');
  await page.evaluate(() => {
    const r = window.__formicary.renderer;
    r.camN.z = 1;
  });
  await wait(page, 500);
  await shot(page, '17-nest-whole');
  await setView(page, 'surface');
  await page.evaluate(() => {
    const r = window.__formicary.renderer;
    r.camS.z = 1;
  });
  await wait(page, 500);
  await shot(page, '18-surface-whole');

  // Close-ups at noon: ant animation, cargo, brood, chamber contents, and every hazard sprite.
  await page.evaluate(() => {
    const app = window.__formicary;
    const A = app.world.ants;
    const r = app.renderer;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === 0 && A.colony[i] === 0 && A.load[i] > 0) {
        r.camS.x = A.x[i];
        r.camS.y = A.y[i];
        break;
      }
    }
    r.camS.z = 16;
  });
  await wait(page, 500);
  await shot(page, '22-closeup-surface');
  await page.evaluate(() => {
    const app = window.__formicary;
    const nest = app.world.colonies[0].nest;
    const room = nest.chambers.find((c) => c.type === 2 && c.state === 'ready') ?? nest.chambers[0];
    app.renderer.view = 'nest';
    app.renderer.camN.x = room.cx;
    app.renderer.camN.y = room.cy;
    app.renderer.camN.z = 18;
  });
  await wait(page, 700);
  await shot(page, '23-closeup-nursery');
  await page.evaluate(() => {
    const app = window.__formicary;
    const nest = app.world.colonies[0].nest;
    const room = nest.chambers.find((c) => c.type === 3 && c.state === 'ready') ?? nest.chambers[0];
    app.renderer.camN.x = room.cx;
    app.renderer.camN.y = room.cy;
    app.renderer.camN.z = 14;
  });
  await wait(page, 500);
  await shot(page, '24-closeup-store');
  await page.evaluate(() => {
    const app = window.__formicary;
    app.renderer.view = 'surface';
    app.renderer.camS.z = 5;
    const e = app.world.colonies[0].entrances[0];
    app.renderer.camS.x = Math.max(60, Math.min(190, e.x));
    app.renderer.camS.y = Math.max(50, Math.min(200, e.y));
    const keys = [
      'spider',
      'beetle',
      'lizard',
      'bird',
      'antlion',
      'mite',
      'fly',
      'spores',
      'pesticide',
      'hose',
    ];
    keys.forEach((k, n) => {
      const a = (n / keys.length) * 2 * Math.PI;
      app.debug.spawnHazard(app.world, k, e.x + Math.cos(a) * 38, e.y + Math.sin(a) * 28);
    });
  });
  await wait(page, 500);
  await shot(page, '25-hazards');
  await advance(page, 40);
  await wait(page, 300);
  await shot(page, '26-hazards-later');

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

  // Punishing the window: very small, very wide, resized repeatedly, and hidden then shown.
  for (const [width, height] of [
    [320, 240],
    [2000, 300],
    [500, 1400],
    [1366, 800],
  ]) {
    await page.setViewportSize({ width, height });
    await wait(page, 120);
  }
  await shot(page, '19b-after-resizing');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await wait(page, 500);
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
    window.__formicary.paused = false;
    window.__formicary.speed = 64;
  });
  await wait(page, 1500);
  await page.evaluate(() => {
    window.__formicary.paused = true;
    window.__formicary.speed = 1;
  });
  const after = await page.evaluate(() => window.__formicary.lastError ?? null);
  if (after) errors.push(`error after backgrounding: ${after}`);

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

  // A designed species, then a parallel colony running beside it.
  await page.click('button:has-text("Menu")');
  await wait(page);
  await page.click('summary:has-text("Choose its traits")');
  await page.locator('input[aria-label="Speed"]').fill('1.4');
  await page.fill('input[aria-label="Species name"]', 'Playtest racers');
  await shot(page, '27-species-editor');
  await page.click('[data-start="designed"]');
  await page.waitForFunction(() => window.__formicary.world?.colonies[0].species.designed, null, {
    timeout: 60000,
  });
  const designed = await page.evaluate(() => window.__formicary.world.colonies[0].species);
  if (designed.speed !== 1.4) errors.push(`designed speed was ${designed.speed}`);
  if (!(designed.burn > 1)) errors.push(`designed burn was ${designed.burn}`);
  await page.click('[data-tab="charts"]');
  await wait(page, 300);
  await advance(page, 600);
  // The charts redraw while the game runs, and a button that was rebuilt each time would lose clicks.
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('#panel button')].find((x) =>
      x.textContent.includes('parallel'),
    );
    b.dataset.same = 'yes';
    window.__formicary.paused = false;
  });
  await wait(page, 2500);
  const stable = await page.evaluate(() => {
    window.__formicary.paused = true;
    return !!document.querySelector('#panel button[data-same="yes"]');
  });
  if (!stable) errors.push('the charts tab rebuilt its button while the game ran');
  await page.click('button:has-text("Start a parallel colony")');
  await wait(page, 300);
  await advance(page, 600 * 3);
  const gap = await page.evaluate(() => {
    const a = window.__formicary;
    return a.parallel.world.tick - a.world.tick;
  });
  if (gap !== 0) errors.push(`the parallel colony drifted by ${gap} ticks`);
  if (!(await page.isVisible('#parallelBox'))) errors.push('no picture of the parallel colony');
  const brightness = await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                const c = document.getElementById('parallelView');
                const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
                let sum = 0;
                for (let k = 0; k < d.length; k += 4) sum += d[k] + d[k + 1] + d[k + 2];
                resolve(sum / (3 * c.width * c.height));
              }),
            ),
          ),
        );
      }),
  );
  if (brightness < 5) errors.push('the picture of the parallel colony is blank');
  await wait(page, 500);
  await shot(page, '28-parallel-colony');
  await page.click('button:has-text("Stop the parallel colony")');
  await wait(page, 300);
  if (await page.isVisible('#parallelBox'))
    errors.push('the parallel picture stayed after stopping');

  // Settings: the screen, and whether the day and night setting really stops the picture pulsing.
  await page.click('[data-open-settings="hud"]');
  await wait(page, 300);
  await shot(page, '30-settings');
  await page.click('[data-settings-done]');
  const pulse = async (mode) => {
    await page.evaluate((m) => window.__formicary.setPref('lighting', m), mode);
    return page.evaluate(
      () =>
        new Promise((resolve) => {
          const app = window.__formicary;
          app.paused = false;
          app.speed = 64;
          const small = document.createElement('canvas');
          small.width = 8;
          small.height = 8;
          const ctx = small.getContext('2d', { willReadFrequently: true });
          const levels = [];
          const started = performance.now();
          const SETTLE_MS = 2000;
          const SAMPLE_MS = 5000;
          const sample = () => {
            const t = performance.now() - started;
            if (t > SETTLE_MS) {
              ctx.drawImage(app.renderer.canvas, 0, 0, 8, 8);
              const d = ctx.getImageData(0, 0, 8, 8).data;
              let sum = 0;
              for (let k = 0; k < d.length; k += 4) sum += d[k] + d[k + 1] + d[k + 2];
              levels.push(sum / (3 * 64));
            }
            if (t < SETTLE_MS + SAMPLE_MS) requestAnimationFrame(sample);
            else {
              app.paused = true;
              app.speed = 1;
              // Slow change across seasons is fine. Flicker is how far brightness travels per
              // second, up and down, so a steady drift scores low and a pulse scores high.
              let travelled = 0;
              for (let k = 1; k < levels.length; k++)
                travelled += Math.abs(levels[k] - levels[k - 1]);
              resolve((travelled / SAMPLE_MS) * 1000);
            }
          };
          requestAnimationFrame(sample);
        }),
    );
  };
  await page.click('[data-tab="colony"]');
  const pulses = {};
  for (const mode of ['full', 'steady', 'off']) pulses[mode] = await pulse(mode);
  console.log(
    `Flicker at 64x, brightness levels travelled per second: always on ${pulses.full.toFixed(1)}, steady ${pulses.steady.toFixed(1)}, off ${pulses.off.toFixed(1)}`,
  );
  if (pulses.steady > pulses.full / FLICKER_CUT)
    errors.push('steady lighting still flickers at 64x');
  if (pulses.off > pulses.full / FLICKER_CUT)
    errors.push('lighting set to off still flickers at 64x');
  await page.evaluate(() => window.__formicary.setPref('lighting', 'steady'));

  // Preferences survive a reload, and a corrupt store cannot stop the game from starting.
  await page.evaluate(() => {
    window.__formicary.setPref('lighting', 'off');
    window.__formicary.setPref('volume', 0.4);
  });
  await page.reload();
  await wait(page, 500);
  const kept = await page.evaluate(() => ({ ...window.__formicary.prefs }));
  if (kept.lighting !== 'off' || kept.volume !== 0.4)
    errors.push(`preferences were not kept: ${JSON.stringify(kept)}`);
  await page.evaluate(() => localStorage.setItem('formicary.prefs', '{not json'));
  await page.reload();
  await wait(page, 500);
  const reset = await page.evaluate(() => window.__formicary.prefs.lighting);
  if (reset !== 'steady') errors.push('a corrupt preference store was not ignored');

  // World options: a preset and an advanced value reach the new colony.
  await page.selectOption('[data-world="preset"]', 'harsh');
  await shot(page, '31-world-options');
  await page.click('summary:has-text("Advanced")');
  await page.locator('[data-tunable="rainFrequency"]').fill('1000');
  await wait(page, 200);
  await shot(page, '32-world-advanced');
  const warned = await page.locator('#menu .warn').allTextContents();
  if (!warned.some((t) => t.trim())) errors.push('an extreme value earned no warning');
  await page.selectOption('[data-world="preset"]', 'harsh');
  await page.click('[data-start="established"]');
  await page.waitForFunction(() => !!window.__formicary.world, null, { timeout: 60000 });
  const params = await page.evaluate(() => window.__formicary.world.params);
  if (params.winterSeverity !== 1.3) errors.push('the world preset did not reach the new colony');
  await page.evaluate(() => window.__formicary.setPref('world', { preset: 'standard', rivals: 2 }));

  // Skipping the founding: it runs on the real loop, and stops by itself when there is news.
  await page.click('button:has-text("Menu")');
  await wait(page);
  await page.click('[data-start="sandbox"]');
  await page.waitForFunction(
    () => window.__formicary.world?.colonies[0].counts.workers === 0,
    null,
    {
      timeout: 60000,
    },
  );
  await wait(page, 500);
  await shot(page, '36-skip-button');
  if (!(await page.isVisible('#skip'))) errors.push('no skip button for a founding queen');
  await page.click('#skip');
  await page.waitForFunction(() => window.__formicary.world.colonies[0].counts.workers > 0, null, {
    timeout: 120000,
  });
  await wait(page, 600);
  const afterSkip = await page.evaluate(() => {
    const a = window.__formicary;
    a.paused = true;
    return { speed: a.speed, skipping: a.skipping };
  });
  if (afterSkip.speed !== 1 || afterSkip.skipping) errors.push('skipping did not stop by itself');
  if (await page.isVisible('#skip')) errors.push('the skip button stayed after the first worker');

  // A bigger map: it opens, the minimap shows, and clicking the minimap moves the view.
  await page.click('button:has-text("Menu")');
  await wait(page);
  await page.selectOption('[data-world="map"]', 'large');
  await shot(page, '33-map-options');
  await page.click('[data-start="established"]');
  await page.waitForFunction(() => window.__formicary.world?.surface.w === 512, null, {
    timeout: 60000,
  });
  await advance(page, 600);
  await wait(page, 500);
  if (!(await page.isVisible('#minimap'))) errors.push('no minimap on a large map');
  const camBefore = await page.evaluate(() => ({ ...window.__formicary.renderer.camS }));
  const mini = await page.locator('#minimap').boundingBox();
  await page.mouse.click(mini.x + mini.width - 12, mini.y + mini.height - 12);
  await wait(page, 300);
  const camAfter = await page.evaluate(() => ({ ...window.__formicary.renderer.camS }));
  if (camBefore.x === camAfter.x && camBefore.y === camAfter.y)
    errors.push('clicking the minimap did not move the view');
  await shot(page, '34-large-map');
  await page.evaluate(() => {
    window.__formicary.renderer.camS.z = 1;
  });
  await wait(page, 400);
  await shot(page, '35-large-map-whole');

  // The swarm, up close and running.
  await page.click('button:has-text("Menu")');
  await wait(page);
  await page.selectOption('[data-world="map"]', 'standard');
  await page.selectOption('[data-world="preset"]', 'standard');
  await page.click('[data-start="swarm"]');
  await page.waitForFunction(() => window.__formicary.world?.scenario?.id === 'swarm', null, {
    timeout: 60000,
  });
  await advance(page, 600 * 5);
  await wait(page, 500);
  await shot(page, '29-swarm');
  const strip = await page.locator('#goal').textContent();
  if (!strip.includes('Day') || !strip.includes('190')) errors.push(`goal strip said: ${strip}`);
  // Sealing the doors: the button, the plug, what it looks like, and back again.
  await page.click('[data-action="seal"]');
  const label = await page.locator('[data-action="seal"]').textContent();
  if (!label.includes('Open')) errors.push(`after sealing, the button said: ${label}`);
  await advance(page, 220);
  await wait(page, 300);
  const plug = await page.evaluate(() => window.__formicary.world.colonies[0].nest.doorPlug);
  if (plug !== 1) errors.push(`the doors did not seal: plug ${plug}`);
  await shot(page, '38-doors-sealed');
  await page.click('[data-action="seal"]');
  await advance(page, 220);
  const open = await page.evaluate(() => window.__formicary.world.colonies[0].nest.doorPlug);
  if (open !== 0) errors.push(`the doors did not open: plug ${open}`);
  if (await page.isVisible('[data-tool="food"]'))
    errors.push('Place food is offered in a scenario');
  await page.evaluate(() => {
    const a = window.__formicary;
    a.world.tick = 31 * 600;
    for (let k = 0; k < 130; k++) a.step();
  });
  await wait(page, 500);
  await page.click('[data-tab="goals"]');
  await wait(page, 300);
  await shot(page, '37-scenario-ended');
  const goalsText = await page.locator('#panel').textContent();
  const swarmStatus = await page.evaluate(() => window.__formicary.world.scenario.status);
  if (swarmStatus === 'lost' && !goalsText.includes('Next time'))
    errors.push('a lost scenario gave no hint');
} catch (e) {
  // A failed step should leave a picture of what the page looked like at the time.
  await page.screenshot({ path: join(OUT, 'failure.png') });
  errors.push(`the tour stopped: ${e.message}`);
}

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
