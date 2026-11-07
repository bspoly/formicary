// The kind of world a new colony starts in. Everything here becomes ordinary world params, which are
// saved with the colony, so the same seed and the same options always grow the same colony.
import { MAX_RIVALS } from './constants.js';
import { SWEEP_RESULTS, SWEEP_SEEDS, SWEEP_YEARS } from './sweepResults.js';
import { TUNABLES, defaultParams } from './tunables.js';

export const WORLD_PRESETS = [
  {
    id: 'gentle',
    label: 'Gentle',
    text: 'More food, milder winters, fewer predators, and one quiet neighbour.',
    rivals: 1,
    params: {
      resourceAbundance: 1.4,
      hazardRate: 0.5,
      predatorStrength: 0.7,
      rivalAggression: 0.5,
      rivalGrowth: 0.7,
      winterSeverity: 0.7,
      rainFrequency: 0.8,
    },
  },
  {
    id: 'standard',
    label: 'Standard',
    text: 'The world the game was tuned for, with two neighbours.',
    rivals: 2,
    params: {},
  },
  {
    id: 'harsh',
    label: 'Harsh',
    text: 'Less food, hard winters, more storms and predators, and three hostile neighbours.',
    rivals: 3,
    params: {
      resourceAbundance: 0.75,
      hazardRate: 1.6,
      predatorStrength: 1.3,
      rivalAggression: 1.6,
      rivalGrowth: 1.3,
      winterSeverity: 1.3,
      rainFrequency: 1.3,
    },
  },
];

export const CUSTOM_PRESET = 'custom';
export const DEFAULT_WORLD_CHOICE = { preset: 'standard', rivals: 2, params: {} };

/** Below this share of test colonies surviving, a setting earns a warning. 3 of 4 is mostly noise. */
const WARN_BELOW_SURVIVAL = 0.75;
/** Ranges this wide read better on a log scale, the same rule the sweep uses to pick its points. */
const LOG_RANGE_RATIO = 20;
export const SLIDER_STEPS = 1000;

export const presetById = (id) => WORLD_PRESETS.find((p) => p.id === id);

export function choiceFromPreset(id) {
  const p = presetById(id) ?? presetById(DEFAULT_WORLD_CHOICE.preset);
  return { preset: p.id, rivals: p.rivals, params: { ...p.params } };
}

export function cleanWorldChoice(raw) {
  const c = raw && typeof raw === 'object' ? raw : {};
  const custom = c.preset === CUSTOM_PRESET;
  if (!custom && !presetById(c.preset)) return choiceFromPreset(DEFAULT_WORLD_CHOICE.preset);
  const fallback = choiceFromPreset(custom ? DEFAULT_WORLD_CHOICE.preset : c.preset);
  const rivals = Number.isInteger(c.rivals) ? c.rivals : fallback.rivals;
  const params = {};
  if (custom && c.params && typeof c.params === 'object') {
    const clean = defaultParams(c.params);
    for (const t of TUNABLES) if (clean[t.key] !== t.def) params[t.key] = clean[t.key];
  }
  return {
    preset: custom ? CUSTOM_PRESET : c.preset,
    rivals: Math.min(MAX_RIVALS, Math.max(0, rivals)),
    params: custom ? params : fallback.params,
  };
}

/** What createWorld needs from a choice. */
export function worldOptionsFrom(choice) {
  const c = cleanWorldChoice(choice);
  return { rivals: c.rivals, params: { ...c.params } };
}

const isLogScale = (t) => t.min > 0 && t.max / t.min > LOG_RANGE_RATIO;

export function sliderToValue(t, position) {
  const f = Math.min(1, Math.max(0, position / SLIDER_STEPS));
  return isLogScale(t) ? t.min * Math.pow(t.max / t.min, f) : t.min + (t.max - t.min) * f;
}

export function valueToSlider(t, value) {
  const v = Math.min(t.max, Math.max(t.min, value));
  const f = isLogScale(t)
    ? Math.log(v / t.min) / Math.log(t.max / t.min)
    : (v - t.min) / (t.max - t.min);
  return Math.round(f * SLIDER_STEPS);
}

/** foodEvap reads as "Food evap". The effect text under each slider says what it means. */
export function tunableLabel(key) {
  const words = key.replace(/([A-Z])/g, ' $1').toLowerCase();
  return words[0].toUpperCase() + words.slice(1);
}

/** What the sensitivity sweep saw near this value, if that was bad enough to mention. */
export function sweepWarning(key, value) {
  const points = SWEEP_RESULTS[key];
  if (!points?.length) return null;
  let nearest = points[0];
  for (const p of points) {
    if (Math.abs(p[0] - value) < Math.abs(nearest[0] - value)) nearest = p;
  }
  if (nearest[1] >= WARN_BELOW_SURVIVAL) return null;
  const alive = Math.round(nearest[1] * SWEEP_SEEDS);
  return `In testing near this value, ${alive} of ${SWEEP_SEEDS} colonies were alive after ${SWEEP_YEARS} years.`;
}
