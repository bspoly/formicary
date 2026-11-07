// Generative ambient sound, all synthesised. Wind, rain, soil, distant insects, plus small sounds
// that track what is going on. It only reads the world.
import { daylight } from '../sim/time.js';

const MASTER_GAIN = 0.5;
const CHIRP_MIN_S = 0.6;
const CHIRP_RANGE_S = 3;
const EVENT_THROTTLE_S = 0.12;

function noiseBuffer(ctx, seconds, brown) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else {
      d[i] = w;
    }
  }
  return buf;
}

export function createAudio() {
  return {
    ctx: null,
    muted: false,
    volume: 1,
    started: false,
    nextChirp: 0,
    lastEvent: 0,
    lastDeaths: 0,
    lastDug: 0,
    lastTick: 0,
  };
}

function loop(a, buffer, filterType, freq, q) {
  const src = a.ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = a.ctx.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = a.ctx.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(a.master);
  src.start();
  return { gain, filter };
}

/** Browsers only allow audio after a gesture, so this runs on the first click. */
export function resumeAudio(a) {
  if (a.started) {
    if (a.ctx.state === 'suspended') a.ctx.resume();
    return;
  }
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return;
  a.ctx = new Ctor();
  a.master = a.ctx.createGain();
  a.master.gain.value = soundLevel(a);
  a.master.connect(a.ctx.destination);
  const white = noiseBuffer(a.ctx, 2.5, false);
  const brown = noiseBuffer(a.ctx, 4, true);
  a.wind = loop(a, brown, 'bandpass', 420, 0.5);
  a.rain = loop(a, white, 'highpass', 2600, 0.3);
  a.soil = loop(a, brown, 'lowpass', 180, 0.8);
  a.started = true;
}

const soundLevel = (a) => (a.muted ? 0 : MASTER_GAIN * a.volume);

export function setSound(a, volume, muted) {
  a.volume = volume;
  a.muted = muted;
  if (a.master) a.master.gain.setTargetAtTime(soundLevel(a), a.ctx.currentTime, 0.1);
}

function blip(a, freq, duration, volume, type = 'sine', slide = 0.6) {
  const t = a.ctx.currentTime;
  const o = a.ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + duration);
  const g = a.ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  o.connect(g).connect(a.master);
  o.start(t);
  o.stop(t + duration + 0.02);
}

function chirp(a, night) {
  const base = night ? 3900 : 5200;
  const n = 2 + Math.floor(Math.random() * 3);
  for (let k = 0; k < n; k++) {
    const when = k * 0.09;
    const o = a.ctx.createOscillator();
    o.frequency.value = base + Math.random() * 400;
    const g = a.ctx.createGain();
    const t = a.ctx.currentTime + when;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.012, t + 0.015);
    g.gain.linearRampToValueAtTime(0, t + 0.05);
    o.connect(g).connect(a.master);
    o.start(t);
    o.stop(t + 0.07);
  }
}

export function updateAudio(a, world, view) {
  if (!a.started || a.muted) return;
  const t = a.ctx.currentTime;
  const w = world.weather;
  const below = view === 'nest';
  const windAmount = Math.min(1, Math.hypot(w.windX, w.windY));
  a.wind.gain.gain.setTargetAtTime(
    (below ? 0.02 : 0.05) + windAmount * (below ? 0.03 : 0.16),
    t,
    0.5,
  );
  a.wind.filter.frequency.setTargetAtTime(260 + windAmount * 500, t, 0.8);
  a.rain.gain.gain.setTargetAtTime(w.rain * (below ? 0.02 : 0.07), t, 0.4);
  // Under the ground there is a low hum of bodies, which grows with the colony and with alarm.
  const colony = world.colonies[0];
  const pop = colony.counts.workers + colony.counts.soldiers;
  const mood = colony.alarm;
  a.soil.gain.gain.setTargetAtTime(
    (below ? 0.14 : 0.04) * (0.5 + Math.min(1, pop / 1500)) + mood * 0.08,
    t,
    0.6,
  );
  a.soil.filter.frequency.setTargetAtTime(140 + mood * 160, t, 0.6);

  const light = daylight(world.tick);
  if (t > a.nextChirp && !below && w.rain < 0.3 && w.temp > 8) {
    chirp(a, light < 0.3);
    a.nextChirp = t + CHIRP_MIN_S + Math.random() * CHIRP_RANGE_S;
  }
  if (world.tick === a.lastTick) return;
  a.lastTick = world.tick;
  if (t - a.lastEvent < EVENT_THROTTLE_S) return;
  const dug = colony.stats.cellsDug;
  if (below && dug > a.lastDug) {
    blip(a, 140 + Math.random() * 90, 0.05, 0.05, 'triangle', 0.5);
    a.lastEvent = t;
  }
  a.lastDug = dug;
  const deaths = colony.deaths.reduce((s, v) => s + v, 0);
  if (deaths > a.lastDeaths && mood > 0.1) {
    blip(a, 700 + Math.random() * 500, 0.04, 0.035, 'square', 0.4);
    a.lastEvent = t;
  }
  a.lastDeaths = deaths;
  if (below && Math.random() < 0.002 && colony.counts.queens > 0) {
    blip(a, 90, 1.2, 0.03, 'sine', 1.1);
    a.lastEvent = t;
  }
}
