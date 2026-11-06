// Weather: seasonal temperature, day and night, rain, wind, drought and flood.
import { BLOCK_WATER, TICKS_PER_DAY } from '../data/constants.js';
import { pickWeighted, rand } from '../sim/rng.js';
import { dayFraction, seasonOf, yearFraction } from '../sim/time.js';

const SEASON_MEAN = 14;
const SEASON_AMPLITUDE = 11;
/** The warmest moment of the year, as a fraction of the year. Spring is day 0 to 10 of 40. */
export const PEAK_FRACTION = 0.38;
const DIURNAL_AMPLITUDE = 4;
const SEA_LEVEL_BASE = 0.2;
const RAIN_LEVEL_GAIN = 0.1;
const ACCUM_MAX = 2.6;
const ACCUM_DRAIN_PER_DAY = 0.35;
const WATER_UPDATE = 30;

/** Weather options by season: [spring, summer, autumn, winter] weights. */
const KINDS = [
  { id: 'clear', w: [5, 7, 4, 4], rain: 0, wind: 0.15, dT: 1 },
  { id: 'cloudy', w: [3, 2, 4, 4], rain: 0, wind: 0.25, dT: -1 },
  { id: 'rain', w: [2.5, 1, 2.8, 1.5], rain: 0.55, wind: 0.35, dT: -2 },
  { id: 'storm', w: [0.6, 0.5, 0.8, 0.2], rain: 1, wind: 0.9, dT: -3 },
  { id: 'windy', w: [1, 0.6, 1.4, 1.2], rain: 0, wind: 1, dT: -1 },
  { id: 'heatwave', w: [0, 1, 0, 0], rain: 0, wind: 0.1, dT: 7 },
  { id: 'coldsnap', w: [0.4, 0, 0.5, 1.2], rain: 0, wind: 0.4, dT: -8 },
  { id: 'drought', w: [0, 0.6, 0.2, 0], rain: 0, wind: 0.2, dT: 3 },
];

export function createWeather() {
  return {
    kind: 'clear',
    temp: 10,
    meanTemp: 10,
    rain: 0,
    rainTarget: 0,
    windX: 0,
    windY: 0,
    windTargetX: 0,
    windTargetY: 0,
    dT: 0,
    accum: 0.6,
    waterLevel: 0,
    extraWater: 0,
  };
}

export function seasonalMean(world, frac) {
  const severity = world.params.winterSeverity;
  // Warmest at the spring-summer boundary plus a bit, coldest in the middle of winter.
  const wave = Math.cos((frac - PEAK_FRACTION) * 2 * Math.PI);
  const amp = wave < 0 ? SEASON_AMPLITUDE * severity : SEASON_AMPLITUDE;
  return SEASON_MEAN + amp * wave;
}

function chooseWeather(world) {
  const w = world.weather;
  const season = seasonOf(world.tick);
  const rainFreq = world.params.rainFrequency;
  const kind = pickWeighted(world.rng, KINDS, (k) =>
    k.rain > 0 ? k.w[season] * rainFreq : k.w[season],
  );
  w.kind = kind.id;
  w.rainTarget = kind.rain;
  w.dT = kind.dT;
  const a = rand(world.rng) * 2 * Math.PI;
  w.windTargetX = Math.cos(a) * kind.wind;
  w.windTargetY = Math.sin(a) * kind.wind;
  if (kind.id !== 'clear' && kind.id !== 'cloudy') {
    world.chronicleEvents.push({ type: 'weather', kind: kind.id, tick: world.tick });
  }
}

/** Water lies where the ground is lowest. As rain accumulates, hollows fill and spread. */
function updateWaterMap(world) {
  const s = world.surface;
  const level = SEA_LEVEL_BASE + RAIN_LEVEL_GAIN * world.weather.accum + world.weather.extraWater;
  world.weather.waterLevel = level;
  const n = s.w * s.h;
  const { elevation, water, block, bridge } = s;
  for (let i = 0; i < n; i++) {
    const below = elevation[i] < level;
    const wet = below ? 1 : 0;
    if (water[i] !== wet) {
      water[i] = wet;
      if (wet && bridge[i] === -1) block[i] |= BLOCK_WATER;
      else block[i] &= ~BLOCK_WATER;
    }
  }
  for (const h of s.hose) paintHose(s, h);
}

function paintHose(s, h) {
  const r = h.r;
  for (let y = Math.max(0, Math.floor(h.y - r)); y <= Math.min(s.h - 1, Math.ceil(h.y + r)); y++) {
    for (
      let x = Math.max(0, Math.floor(h.x - r));
      x <= Math.min(s.w - 1, Math.ceil(h.x + r));
      x++
    ) {
      const dx = x - h.x;
      const dy = y - h.y;
      if (dx * dx + dy * dy > r * r) continue;
      const i = y * s.w + x;
      s.water[i] = 1;
      if (s.bridge[i] === -1) s.block[i] |= BLOCK_WATER;
    }
  }
}

export function stepWeather(world) {
  const w = world.weather;
  const tick = world.tick;
  if (tick % TICKS_PER_DAY === 1) chooseWeather(world);
  w.rain += (w.rainTarget - w.rain) * 0.01;
  if (w.rain < 0.001) w.rain = 0;
  w.windX += (w.windTargetX - w.windX) * 0.01;
  w.windY += (w.windTargetY - w.windY) * 0.01;
  if (tick % WATER_UPDATE === 0) {
    const dt = WATER_UPDATE / TICKS_PER_DAY;
    w.accum = Math.min(ACCUM_MAX, w.accum + w.rain * 1.5 * dt - ACCUM_DRAIN_PER_DAY * dt);
    if (w.kind === 'drought') w.accum -= ACCUM_DRAIN_PER_DAY * dt;
    if (w.accum < 0) w.accum = 0;
    const s = world.surface;
    s.moisture = Math.min(1, s.moisture * 0.99 + w.rain * 0.03);
    for (let k = s.hose.length - 1; k >= 0; k--) if (s.hose[k].until < tick) s.hose.splice(k, 1);
    updateWaterMap(world);
    const diurnal = Math.cos((dayFraction(tick) - 0.5) * 2 * Math.PI);
    w.meanTemp = seasonalMean(world, yearFraction(tick)) + w.dT;
    w.temp = w.meanTemp + diurnal * DIURNAL_AMPLITUDE;
    const speedFromTemp = (w.temp - 2) / 14;
    world.activity = speedFromTemp < 0.3 ? 0.3 : speedFromTemp > 1 ? 1 : speedFromTemp;
  }
}
