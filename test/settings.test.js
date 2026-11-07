// Preferences, lighting and world options. The browser side is covered by the playtest.
import test from 'node:test';
import assert from 'node:assert/strict';
import fc from 'fast-check';
import { cleanPrefs, DEFAULT_PREFS, LIGHTING_MODES, QUALITY_MODES } from '../src/data/prefs.js';
import { TUNABLES } from '../src/data/tunables.js';
import {
  CUSTOM_PRESET,
  SLIDER_STEPS,
  WORLD_PRESETS,
  choiceFromPreset,
  cleanWorldChoice,
  sliderToValue,
  sweepWarning,
  tunableLabel,
  valueToSlider,
  worldOptionsFrom,
} from '../src/data/worldOptions.js';
import { SWEEP_RESULTS, SWEEP_SEEDS } from '../src/data/sweepResults.js';
import { MAX_RIVALS, TICKS_PER_DAY } from '../src/data/constants.js';
import { easeBlend, lightAt, shownWeather, targetBlend } from '../src/render/lighting.js';
import { daylight } from '../src/sim/time.js';
import { createWorld } from '../src/sim/world.js';
import { runTicks } from '../src/sim/step.js';
import { deserialiseWorld, serialiseWorld } from '../src/save/save.js';
import { checkInvariants } from './helpers.js';

const ids = (list) => list.map((m) => m.id);
const anything = fc.oneof(
  fc.anything(),
  fc.record({
    volume: fc.oneof(fc.double(), fc.constantFrom(NaN, Infinity, 'loud', null)),
    muted: fc.anything(),
    lighting: fc.oneof(fc.string(), fc.constantFrom('full', 'steady', 'off')),
    quality: fc.oneof(fc.string(), fc.constantFrom('auto', 'high', 'low')),
    hints: fc.anything(),
    world: fc.anything(),
  }),
);

test('whatever is in storage, preferences come out valid', () => {
  fc.assert(
    fc.property(anything, (raw) => {
      const p = cleanPrefs(raw);
      assert.ok(p.volume >= 0 && p.volume <= 1);
      assert.equal(typeof p.muted, 'boolean');
      assert.equal(typeof p.hints, 'boolean');
      assert.ok(ids(LIGHTING_MODES).includes(p.lighting));
      assert.ok(ids(QUALITY_MODES).includes(p.quality));
      assert.ok(p.world.rivals >= 0 && p.world.rivals <= MAX_RIVALS);
    }),
  );
});

test('with nothing stored, a player gets the defaults', () => {
  assert.deepEqual(cleanPrefs(null), {
    ...DEFAULT_PREFS,
    world: choiceFromPreset(DEFAULT_PREFS.world.preset),
  });
  assert.equal(DEFAULT_PREFS.lighting, 'steady', 'the game should not flicker unless asked to');
});

test('lighting off holds still at every hour and every speed', () => {
  const blend = targetBlend('off', 0);
  assert.equal(blend, 1);
  const first = lightAt(0, blend);
  for (let t = 0; t < TICKS_PER_DAY; t += 7) assert.equal(lightAt(t, blend), first);
  assert.equal(targetBlend('off', 3), 1);
});

test('lighting always on is the true time of day at every speed', () => {
  for (const speed of [0, 0.5, 3]) assert.equal(targetBlend('full', speed), 0);
  for (let t = 0; t < TICKS_PER_DAY; t += 7) assert.equal(lightAt(t, 0), daylight(t));
});

test('steady lighting is true at slow speeds and still at fast ones', () => {
  const daysPerSecond = (speed) => (speed * 20) / TICKS_PER_DAY;
  assert.equal(targetBlend('steady', daysPerSecond(1)), 0);
  assert.equal(targetBlend('steady', daysPerSecond(2)), 0);
  assert.equal(targetBlend('steady', daysPerSecond(64)), 1);
  let last = -1;
  for (const speed of [1, 2, 4, 8, 16, 32, 64]) {
    const b = targetBlend('steady', daysPerSecond(speed));
    assert.ok(b >= last, 'more speed never brings back more flicker');
    last = b;
  }
});

test('the light swing shrinks in step with the blend, and never leaves its range', () => {
  fc.assert(
    fc.property(fc.nat(100000), fc.double({ min: 0, max: 1, noNaN: true }), (tick, blend) => {
      const v = lightAt(tick, blend);
      assert.ok(v >= 0 && v <= 1);
    }),
  );
  const swing = (b) => {
    let lo = 1;
    let hi = 0;
    for (let t = 0; t < TICKS_PER_DAY; t += 5) {
      lo = Math.min(lo, lightAt(t, b));
      hi = Math.max(hi, lightAt(t, b));
    }
    return hi - lo;
  };
  assert.ok(swing(0) > 0.9, 'a real day and night');
  assert.ok(swing(0.5) < swing(0));
  assert.equal(swing(1), 0);
});

test('shown weather follows at once when the cycle shows, and slowly when it is hidden', () => {
  assert.equal(shownWeather(0, 1, 0), 1);
  const hidden = shownWeather(0, 1, 1);
  assert.ok(hidden > 0 && hidden < 0.05, 'a daily change of weather cannot pulse the screen');
});

test('a change of setting is a fade, and it arrives', () => {
  let b = 0;
  const steps = [];
  for (let k = 0; k < 400; k++) {
    b = easeBlend(b, 1);
    steps.push(b);
  }
  assert.ok(steps[0] < 0.2, 'not all at once');
  assert.equal(b, 1, 'and it does finish');
});

test('every world preset is inside the ranges of its tunables', () => {
  for (const preset of WORLD_PRESETS) {
    for (const key in preset.params) {
      const t = TUNABLES.find((x) => x.key === key);
      assert.ok(t, `${key} is a real tunable`);
      assert.ok(preset.params[key] >= t.min && preset.params[key] <= t.max, key);
    }
    assert.ok(preset.rivals >= 0 && preset.rivals <= MAX_RIVALS);
  }
});

test('the standard preset is exactly the world without any options', () => {
  const opts = worldOptionsFrom(choiceFromPreset('standard'));
  assert.deepEqual(opts.params, {});
  assert.equal(createWorld({ seed: 3 }).colonies.length, 3);
  assert.equal(createWorld({ seed: 3, ...opts }).colonies.length, 3);
});

test('world options reach the colony, and are saved with it', () => {
  const opts = worldOptionsFrom(choiceFromPreset('harsh'));
  const w = createWorld({ seed: 8, start: 'established', workers: 50, ...opts });
  assert.equal(w.params.winterSeverity, 1.3);
  assert.equal(w.colonies.length, 4);
  runTicks(w, 300);
  const back = deserialiseWorld(serialiseWorld(w));
  assert.equal(back.params.winterSeverity, 1.3);
  assert.equal(back.params.resourceAbundance, 0.75);
  checkInvariants(w, assert);
});

test('a custom world keeps what was changed and clamps what is impossible', () => {
  const c = cleanWorldChoice({
    preset: CUSTOM_PRESET,
    rivals: 99,
    params: { metabolism: 1e9, notReal: 5, hazardRate: 2 },
  });
  assert.equal(c.preset, CUSTOM_PRESET);
  assert.equal(c.rivals, MAX_RIVALS);
  assert.equal(c.params.hazardRate, 2);
  assert.equal(c.params.metabolism, TUNABLES.find((t) => t.key === 'metabolism').max);
  assert.equal(c.params.notReal, undefined);
});

test('an unknown preset falls back to the standard world', () => {
  assert.deepEqual(cleanWorldChoice({ preset: 'nope' }), choiceFromPreset('standard'));
  assert.deepEqual(cleanWorldChoice(7), choiceFromPreset('standard'));
});

test('sliders reach both ends of every tunable and round trip the default', () => {
  for (const t of TUNABLES) {
    assert.ok(Math.abs(sliderToValue(t, 0) - t.min) < 1e-9, t.key);
    assert.ok(Math.abs(sliderToValue(t, SLIDER_STEPS) - t.max) < 1e-6 * Math.max(1, t.max), t.key);
    const back = sliderToValue(t, valueToSlider(t, t.def));
    const scale = Math.max(t.def, (t.max - t.min) / SLIDER_STEPS);
    assert.ok(Math.abs(back - t.def) <= scale * 0.02, `${t.key}: ${back} against ${t.def}`);
  }
  assert.equal(tunableLabel('foodEvap'), 'Food evap');
});

test('sweep warnings use only what was measured', () => {
  for (const key in SWEEP_RESULTS) {
    assert.ok(
      TUNABLES.some((t) => t.key === key),
      `${key} is a real tunable`,
    );
    for (const [, survival] of SWEEP_RESULTS[key]) assert.ok(survival >= 0 && survival <= 1);
  }
  assert.equal(sweepWarning('notReal', 1), null);
  const dying = Object.entries(SWEEP_RESULTS).find(([, pts]) => pts.some((p) => p[1] < 0.5));
  if (dying) {
    const [key, pts] = dying;
    const low = pts.find((p) => p[1] < 0.5);
    const text = sweepWarning(key, low[0]);
    assert.match(text, new RegExp(`of ${SWEEP_SEEDS} colonies`));
  }
  const healthy = Object.entries(SWEEP_RESULTS).find(([, pts]) => pts.every((p) => p[1] === 1));
  if (healthy) assert.equal(sweepWarning(healthy[0], healthy[1][0][0]), null);
});
