// A chemical field: double-buffered grid with sleeping chunks.
//
// Between steps buffer `b` is all zeros and every non-zero cell of `a` lies in an active chunk.
// Stepping moves everything from a to b (clearing a as it goes) and swaps, so there is no
// separate clear pass and inactive parts of a large map cost nothing.
import { CHUNK } from '../data/constants.js';

/** Below this a cell is treated as empty. Removes chemical, so it can never create any. */
const SLEEP_EPS = 0.002;

export function createField(w, h, spec) {
  return {
    w,
    h,
    a: new Float32Array(w * h),
    b: new Float32Array(w * h),
    cw: Math.ceil(w / CHUNK),
    ch: Math.ceil(h / CHUNK),
    active: new Uint8Array(Math.ceil(w / CHUNK) * Math.ceil(h / CHUNK)),
    next: new Uint8Array(Math.ceil(w / CHUNK) * Math.ceil(h / CHUNK)),
    max: spec.max,
    interval: spec.interval,
  };
}

/** Adds chemical at a cell, clamped to the field's maximum. Non-finite or negative is ignored. */
export function deposit(f, x, y, amount) {
  if (!(amount > 0) || amount === Infinity) return;
  const cx = x | 0;
  const cy = y | 0;
  if (cx < 0 || cy < 0 || cx >= f.w || cy >= f.h) return;
  const i = cy * f.w + cx;
  const v = f.a[i] + amount;
  f.a[i] = v > f.max ? f.max : v;
  f.active[(cy >> 4) * f.cw + (cx >> 4)] = 1;
}

/** Nearest-cell sample. Off-map reads as zero. */
export function sample(f, x, y) {
  const cx = x | 0;
  const cy = y | 0;
  if (cx < 0 || cy < 0 || cx >= f.w || cy >= f.h) return 0;
  return f.a[cy * f.w + cx];
}

/** Sum over all cells. Used by tests and the chronicle, not per tick. */
export function totalOf(f) {
  let t = 0;
  for (let i = 0; i < f.a.length; i++) t += f.a[i];
  return t;
}

/**
 * One update step. `diff` is the fraction leaving each cell by diffusion. `evap` is the fraction
 * lost per step, before scaling. `block` (optional) has solid cells flagged with `blockMask`, and
 * flow into them stays at the source. `persist` (optional) divides evaporation per cell and `wet`
 * (optional) multiplies it where water stands. (wx, wy) in [-1, 1] bias the flow, modelling wind.
 *
 * The new value of each cell is a convex combination of old values, so the local maximum cannot
 * grow, and the sum can only fall. That is what the conservation tests assert.
 */
export function stepField(
  f,
  { diff, evap, block, blockMask = 1, persist, wet, wx = 0, wy = 0, sleepEps = SLEEP_EPS },
) {
  const { w, h, cw, ch, active } = f;
  const a = f.a;
  const b = f.b;
  const d = Math.min(0.8, Math.max(0, diff));
  const we = (0.25 + 0.2 * wx) * d;
  const ww = (0.25 - 0.2 * wx) * d;
  const ws = (0.25 + 0.2 * wy) * d;
  const wn = (0.25 - 0.2 * wy) * d;
  const keep = 1 - d;
  const next = f.next;
  next.fill(0);

  for (let cy = 0; cy < ch; cy++) {
    for (let cx = 0; cx < cw; cx++) {
      const c = cy * cw + cx;
      if (!active[c]) continue;
      const y0 = cy * CHUNK;
      const x0 = cx * CHUNK;
      const y1 = Math.min(h, y0 + CHUNK);
      const x1 = Math.min(w, x0 + CHUNK);
      for (let y = y0; y < y1; y++) {
        const row = y * w;
        for (let x = x0; x < x1; x++) {
          const i = row + x;
          const v = a[i];
          if (v === 0) continue;
          a[i] = 0;
          let e = evap;
          if (persist) e /= persist[i];
          if (wet && wet[i] > 0) e *= 6;
          const r = e >= 1 ? 0 : v * (1 - e);
          if (r <= sleepEps) continue;

          let stay = r * keep;
          if (d > 0) {
            if (x + 1 < w && !(block && block[i + 1] & blockMask)) {
              b[i + 1] += r * we;
              if (((x + 1) & 15) === 0) next[c + 1] = 1;
            } else stay += r * we;
            if (x > 0 && !(block && block[i - 1] & blockMask)) {
              b[i - 1] += r * ww;
              if ((x & 15) === 0) next[c - 1] = 1;
            } else stay += r * ww;
            if (y + 1 < h && !(block && block[i + w] & blockMask)) {
              b[i + w] += r * ws;
              if (((y + 1) & 15) === 0) next[c + cw] = 1;
            } else stay += r * ws;
            if (y > 0 && !(block && block[i - w] & blockMask)) {
              b[i - w] += r * wn;
              if ((y & 15) === 0) next[c - cw] = 1;
            } else stay += r * wn;
          }
          b[i] += stay;
          next[c] = 1;
        }
      }
    }
  }
  f.a = b;
  f.b = a;
  active.set(next);
}

/** Clear everything, in both buffers. */
export function clearField(f) {
  f.a.fill(0);
  f.b.fill(0);
  f.active.fill(0);
}

/** Multiply a rectangular area by a factor in [0, 1]. Rain, hoses and mowers use this. */
export function washArea(f, x, y, radius, factor) {
  const k = Math.max(0, Math.min(1, factor));
  const x0 = Math.max(0, Math.floor(x - radius));
  const x1 = Math.min(f.w - 1, Math.ceil(x + radius));
  const y0 = Math.max(0, Math.floor(y - radius));
  const y1 = Math.min(f.h - 1, Math.ceil(y + radius));
  const r2 = radius * radius;
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      const dx = cx - x;
      const dy = cy - y;
      if (dx * dx + dy * dy <= r2) f.a[cy * f.w + cx] *= k;
    }
  }
}
