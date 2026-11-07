/* global window */
// npm run grow [adults] [minutes]: the definition of done. Double-clicks index.html in a real browser,
// starts a lone queen and leaves the game running on its own loop until she has a thriving colony.
// It fails on any console error, exception or network call. Nothing here calls the sim directly.
process.env.PLAYWRIGHT_BROWSERS_PATH = '0';
const { chromium } = await import('playwright');
import { mkdirSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join } from 'node:path';

const targetAdults = Number(process.argv[2] ?? 300);
const minutes = Number(process.argv[3] ?? 25);
const OUT = fileURLToPath(new URL('../playtest-out/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const SPEED_KEY = '7';
const POLL_MS = 15000;

const errors = [];
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 800 } });
const page = await context.newPage();
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`exception: ${e.message}\n${e.stack}`));
page.on('request', (r) => {
  const u = r.url();
  if (!u.startsWith('file:') && !u.startsWith('blob:') && !u.startsWith('data:')) {
    errors.push(`network call: ${u}`);
  }
});

await page.goto(pathToFileURL(fileURLToPath(new URL('../index.html', import.meta.url))).href);
await page.click('[data-start="sandbox"]');
await page.waitForFunction(() => !!window.__formicary?.world, null, { timeout: 60000 });
await page.keyboard.press(SPEED_KEY);
await page.evaluate(() => {
  window.__formicary.paused = false;
});

const summary = () =>
  page.evaluate(() => {
    const a = window.__formicary;
    const c = a.world.colonies[0];
    return {
      tick: a.world.tick,
      adults: c.counts.workers + c.counts.soldiers,
      queens: c.counts.queens,
      brood: c.counts.eggs + c.counts.larvae + c.counts.pupae,
      chambers: c.nest.chambers.filter((r) => r.state === 'ready').length,
      fps: Math.round(a.fps),
      lastError: a.lastError ?? null,
    };
  });

const start = Date.now();
let s = await summary();
let firstWorkers = null;
while (s.adults < targetAdults && Date.now() - start < minutes * 60000 && !errors.length) {
  await page.waitForTimeout(POLL_MS);
  s = await summary();
  if (s.adults > 0 && firstWorkers === null) firstWorkers = s.tick;
  console.log(
    `day ${Math.floor(s.tick / 600)}: ${s.adults} adults, ${s.queens} queen, ${s.brood} brood, ${s.chambers} chambers, ${s.fps}fps`,
  );
  if (s.lastError) errors.push(`game loop: ${s.lastError}`);
  if (s.queens === 0 && s.adults === 0) errors.push('the colony died');
}

await page.evaluate(() => {
  window.__formicary.paused = true;
});
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, '40-grown-surface.png') });
await page.keyboard.press('v');
await page.waitForTimeout(500);
await page.screenshot({ path: join(OUT, '41-grown-nest.png') });
await browser.close();

console.log(
  `Lone queen to ${s.adults} adults in ${Math.round((Date.now() - start) / 1000)}s of real time, ${Math.floor(s.tick / 600)} game days. First worker on day ${Math.floor((firstWorkers ?? 0) / 600)}.`,
);
if (s.adults < targetAdults) errors.push(`only reached ${s.adults} adults`);
if (errors.length) {
  console.log(`Problems: ${errors.length}`);
  for (const e of errors.slice(0, 20)) console.log(` - ${e}`);
  process.exitCode = 1;
} else {
  console.log('No console errors, no exceptions, no network calls.');
}
