// How bright the picture is. This never touches the sim: ants keep their hours whatever is drawn.
// A game day lasts 30 seconds at 1x and under half a second at 64x, so true day and night become a
// full-screen pulse at high speed. Accessibility guidance limits flashing to three times a second,
// and this comes close enough to treat as more than a matter of taste.
import { daylight } from '../sim/time.js';

/** Days per second where the steady mode starts to fade the cycle, and where it is entirely gone. */
const STEADY_FROM_DAYS_PER_S = 0.15;
const STEADY_FULL_DAYS_PER_S = 0.5;
const STEADY_LIGHT = 1;
const BLEND_EASE = 0.06;
const BLEND_SNAP = 0.001;
const WEATHER_FOLLOW_HIDDEN = 0.01;

/** How far the picture is from true time of day: 0 is true, 1 is steady daylight. */
export function targetBlend(mode, daysPerSecond) {
  if (mode === 'off') return 1;
  if (mode === 'full') return 0;
  const f =
    (daysPerSecond - STEADY_FROM_DAYS_PER_S) / (STEADY_FULL_DAYS_PER_S - STEADY_FROM_DAYS_PER_S);
  return Math.min(1, Math.max(0, f));
}

export function lightAt(tick, blend) {
  const actual = daylight(tick);
  return actual + (STEADY_LIGHT - actual) * blend;
}

/**
 * Weather changes daily and frost follows the temperature, so at high speed these pulse as well. How
 * quickly the picture follows them slows as the cycle is hidden, and the ants still feel it at once.
 */
export function shownWeather(shown, actual, blend) {
  const follow = 1 + (WEATHER_FOLLOW_HIDDEN - 1) * blend;
  return shown + (actual - shown) * follow;
}

/** Eases towards the target, so changing speed or setting is a fade and not one more flash. */
export function easeBlend(blend, target) {
  return Math.abs(target - blend) < BLEND_SNAP ? target : blend + (target - blend) * BLEND_EASE;
}
