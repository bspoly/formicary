// Drawing a single ant. Three levels of detail: a dot, a body, and a full ant with moving legs.
import {
  GYNE,
  L_BROOD,
  L_CORPSE,
  L_DRY,
  L_NONE,
  L_SOIL,
  L_SUBSTRATE,
  L_WASTE,
  L_WET,
  MALE,
  QUEEN,
  S_BRIDGE,
  S_DIG,
  S_DORMANT,
  S_FIGHT,
  S_FLEE,
  S_NURSE,
  S_NUPTIAL,
  S_RAID,
  S_REST,
  SOLDIER,
  T_DIG,
  T_FORAGE,
  T_GUARD,
  T_NURSE,
  T_SCOUT,
  T_UNDERTAKE,
} from '../data/constants.js';

const LOAD_COLOURS = {
  [L_DRY]: '#d9b36a',
  [L_WET]: '#e7cc5a',
  [L_SUBSTRATE]: '#77a250',
  [L_SOIL]: '#6d5033',
  [L_WASTE]: '#3b342a',
  [L_CORPSE]: '#1c1610',
  [L_BROOD]: '#f3ecd8',
};

const CONTACT_SHOW_TICKS = 16;
export const LOD_DOT = 1.8;
export const LOD_BODY = 5;

/** Colour of a task, used for flowing dots when zoomed out, so that traffic is readable. */
export function taskDotColour(A, i, base) {
  if (A.load[i] > 0) return LOAD_COLOURS[A.loadType[i]] ?? '#e7cc5a';
  const state = A.state[i];
  if (state === S_FIGHT || state === S_RAID) return '#e0523a';
  return base;
}

export const TASK_COLOURS = {
  [T_NURSE]: '#e8c7a0',
  [T_DIG]: '#a07a4d',
  [T_FORAGE]: '#2a1a12',
  [T_GUARD]: '#8e2c1d',
  [T_UNDERTAKE]: '#4a4a55',
  [T_SCOUT]: '#3e5c3a',
};

/** Draws a full-detail ant at the current transform origin, facing +x. Units are pixels per cell. */
function detailAnt(ctx, A, i, scale, base, tick) {
  const size = A.size[i];
  const s = scale * 0.32 * size;
  const caste = A.caste[i];
  const state = A.state[i];
  const moving = state !== S_REST && state !== S_DORMANT && state !== S_BRIDGE;
  const phase = moving ? tick * (state === S_FLEE ? 1.1 : 0.7) + i : i * 3;

  // A fighter lunges and pulls back. Mandibles open, so that a fight reads even when small.
  if (state === S_FIGHT) ctx.translate(Math.sin(tick * 0.9 + i) * s * 0.4, 0);
  const queen = caste === QUEEN || caste === GYNE;
  const headR = s * (caste === SOLDIER ? 0.85 : 0.6);
  const thoraxL = s * 0.7;
  const gasterR = s * (queen ? 1.55 : caste === MALE ? 0.65 : 0.95);

  // Soft ground shadow, which gives lift off the macro ground.
  ctx.fillStyle = 'rgba(10,6,2,0.28)';
  ctx.beginPath();
  ctx.ellipse(s * 0.12, s * 0.24, s * 2.2, s * 0.9, 0, 0, 6.3);
  ctx.fill();

  // Legs: three pairs, alternating tripod gait.
  ctx.strokeStyle = base;
  ctx.lineWidth = Math.max(0.5, s * 0.14);
  ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const hipX = s * (0.5 - k * 0.5);
    const tripod = k % 2 === 0 ? 1 : -1;
    const swing = Math.sin(phase) * tripod * s * 0.45;
    for (const side of [-1, 1]) {
      const sway = swing * side;
      const kneeX = hipX + (0.25 - k * 0.25) * s + sway * 0.6;
      const kneeY = side * s * 0.95;
      const footX = hipX + (0.65 - k * 0.65) * s + sway;
      const footY = side * s * 1.75;
      ctx.beginPath();
      ctx.moveTo(hipX, side * s * 0.12);
      ctx.lineTo(kneeX, kneeY);
      ctx.lineTo(footX, footY);
      ctx.stroke();
    }
  }

  // Gaster, petiole, thorax, head.
  const gasterX = -thoraxL - gasterR * 0.9;
  const gradient = ctx.createRadialGradient(
    gasterX + gasterR * 0.2,
    -gasterR * 0.3,
    0.2,
    gasterX,
    0,
    gasterR * 1.15,
  );
  gradient.addColorStop(0, shade(base, 1.9));
  gradient.addColorStop(1, base);
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(gasterX, 0, gasterR * 1.15, gasterR * 0.85, 0, 0, 6.3);
  ctx.fill();
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(-thoraxL * 0.72, 0, s * 0.22, s * 0.2, 0, 0, 6.3);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, 0, thoraxL, s * 0.42, 0, 0, 6.3);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(thoraxL + headR * 0.6, 0, headR, headR * 0.82, 0, 0, 6.3);
  ctx.fill();
  // Wings on virgin queens and males.
  if (caste === GYNE || caste === MALE) {
    ctx.fillStyle = 'rgba(235,235,225,0.32)';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(-s * 0.7, side * s * 0.6, s * 2.2, s * 0.6, side * 0.25, 0, 6.3);
      ctx.fill();
    }
  }

  // Antennae, moving a little as the ant feels its way.
  // Grooming and food sharing are done at very close quarters, antennae drumming.
  const touching = tick - A.contactTick[i] < CONTACT_SHOW_TICKS;
  const flick = Math.sin(tick * (touching ? 1.4 : 0.31) + i * 1.7) * s * (touching ? 0.55 : 0.3);
  const hx = thoraxL + headR * 1.3;
  ctx.lineWidth = Math.max(0.4, s * 0.09);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(hx - headR * 0.3, side * headR * 0.45);
    ctx.lineTo(hx + s * 0.35, side * (s * 0.7 + (side > 0 ? flick : -flick)));
    ctx.lineTo(hx + s * 1, side * (s * 0.5 + (side > 0 ? flick : -flick) * 0.5));
    ctx.stroke();
  }

  if (state === S_FIGHT) {
    ctx.strokeStyle = base;
    ctx.lineWidth = Math.max(0.6, s * 0.16);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx, side * headR * 0.4);
      ctx.lineTo(hx + s * 0.8, side * s * (0.55 + 0.25 * Math.sin(tick * 1.1 + i)));
      ctx.stroke();
    }
  }
  if (touching) {
    ctx.fillStyle = 'rgba(245,230,180,0.75)';
    ctx.beginPath();
    ctx.arc(hx + s * 0.75, 0, Math.max(0.5, s * 0.13), 0, 6.3);
    ctx.fill();
  }

  // Digging and nursing get a little head motion through the mandibles and cargo.
  const type = A.loadType[i];
  if (type !== L_NONE) {
    const colour = LOAD_COLOURS[type] ?? '#e7cc5a';
    const r = s * (type === L_CORPSE ? 0.8 : 0.62);
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(hx + s * 0.55, 0, r, r * 0.8, 0, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 0.5;
    ctx.stroke();
  }
  if (state === S_DIG || state === S_NURSE) {
    const bob = Math.sin(tick * 0.5 + i) * s * 0.25;
    ctx.fillStyle = 'rgba(190,160,110,0.55)';
    ctx.beginPath();
    ctx.arc(hx + s * 0.6 + bob, 0, s * 0.18, 0, 6.3);
    ctx.fill();
  }
}

const shadeCache = new Map();
function shade(hex, k) {
  const key = hex + k;
  let c = shadeCache.get(key);
  if (c) return c;
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) * k + 12);
  const g = Math.min(255, ((n >> 8) & 255) * k + 10);
  const b = Math.min(255, (n & 255) * k + 8);
  c = `rgb(${r | 0},${g | 0},${b | 0})`;
  shadeCache.set(key, c);
  return c;
}

/** Medium detail: three blobs, with cargo. Cheap, and still clearly an ant. */
function bodyAnt(ctx, A, i, scale, base) {
  const s = scale * 0.32 * A.size[i];
  const q = A.caste[i] === QUEEN || A.caste[i] === GYNE;
  ctx.fillStyle = base;
  ctx.beginPath();
  ctx.ellipse(-s * 1.2, 0, s * (q ? 1.5 : 0.95), s * (q ? 1 : 0.65), 0, 0, 6.3);
  ctx.ellipse(0, 0, s * 0.6, s * 0.35, 0, 0, 6.3);
  ctx.ellipse(s * 0.9, 0, s * 0.5, s * 0.42, 0, 0, 6.3);
  ctx.fill();
  const type = A.loadType[i];
  if (type !== L_NONE) {
    ctx.fillStyle = LOAD_COLOURS[type] ?? '#e7cc5a';
    ctx.beginPath();
    ctx.arc(s * 1.5, 0, s * 0.6, 0, 6.3);
    ctx.fill();
  }
}

/** Draws an ant at (px, py) with the current zoom. For large detail it sets its own transform. */
export function drawAnt(ctx, A, i, px, py, zoom, base, tick) {
  if (zoom >= LOD_BODY) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(A.h[i]);
    detailAnt(ctx, A, i, zoom, base, tick);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(A.h[i]);
    bodyAnt(ctx, A, i, zoom, base);
    ctx.restore();
  }
}

export const NUPTIAL_STATE = S_NUPTIAL;
