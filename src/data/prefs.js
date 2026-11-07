// Player preferences: how the game looks and sounds on this machine. None of these reach the sim,
// so they can change at any moment and two players with different settings still grow the same colony.
import { cleanWorldChoice, DEFAULT_WORLD_CHOICE } from './worldOptions.js';

export const LIGHTING_MODES = [
  {
    id: 'steady',
    label: 'Steady at high speed',
    text: 'Day and night show at normal speeds, and fade to steady daylight from about 8x, so that fast play does not flicker.',
  },
  {
    id: 'full',
    label: 'Always on',
    text: 'Day and night show at every speed. At the highest speeds the whole screen pulses about twice a second.',
  },
  {
    id: 'off',
    label: 'Off, always daylight',
    text: 'The picture stays in daylight. Ants still keep their own hours, because this only changes what you see.',
  },
];

export const QUALITY_MODES = [
  {
    id: 'auto',
    label: 'Automatic',
    text: 'Drops the decorative effects if the frame rate falls, and brings them back when it can.',
  },
  { id: 'high', label: 'High', text: 'Keeps every effect, even if the frame rate suffers.' },
  { id: 'low', label: 'Low', text: 'Leaves out the decorative effects. Nothing you need is lost.' },
];

export const DEFAULT_PREFS = {
  volume: 1,
  muted: false,
  lighting: 'steady',
  quality: 'auto',
  hints: true,
  minimap: true,
  world: DEFAULT_WORLD_CHOICE,
};

const oneOf = (list, v, fallback) => (list.some((m) => m.id === v) ? v : fallback);

/** Stored preferences come from outside the program, so nothing about them is trusted. */
export function cleanPrefs(raw) {
  const p = raw && typeof raw === 'object' ? raw : {};
  const volume = typeof p.volume === 'number' && Number.isFinite(p.volume) ? p.volume : 1;
  return {
    volume: Math.min(1, Math.max(0, volume)),
    muted: p.muted === true,
    lighting: oneOf(LIGHTING_MODES, p.lighting, DEFAULT_PREFS.lighting),
    quality: oneOf(QUALITY_MODES, p.quality, DEFAULT_PREFS.quality),
    hints: p.hints !== false,
    minimap: p.minimap !== false,
    world: cleanWorldChoice(p.world),
  };
}
