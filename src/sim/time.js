// The calendar. Everything else asks here for season and daylight.
import { TICKS_PER_DAY, DAYS_PER_SEASON, DAYS_PER_YEAR, SEASON_NAMES } from '../data/constants.js';

export const dayOf = (tick) => Math.floor(tick / TICKS_PER_DAY);
export const yearOf = (tick) => Math.floor(dayOf(tick) / DAYS_PER_YEAR);
export const seasonOf = (tick) => Math.floor(dayOf(tick) / DAYS_PER_SEASON) % 4;
export const seasonName = (tick) => SEASON_NAMES[seasonOf(tick)];
export const dayOfSeason = (tick) => dayOf(tick) % DAYS_PER_SEASON;
export const dayFraction = (tick) => (tick % TICKS_PER_DAY) / TICKS_PER_DAY;
export const yearFraction = (tick) =>
  (tick % (TICKS_PER_DAY * DAYS_PER_YEAR)) / (TICKS_PER_DAY * DAYS_PER_YEAR);

/** 0 at night, 1 at noon. Day runs from fraction 0.25 to 0.75, with soft edges. */
export function daylight(tick) {
  const f = dayFraction(tick);
  const v = Math.sin((f - 0.25) * 2 * Math.PI);
  return Math.max(0, Math.min(1, v * 2 + 0.5));
}

export function dateString(tick) {
  return `Year ${yearOf(tick) + 1}, ${seasonName(tick)} day ${dayOfSeason(tick) + 1}`;
}
