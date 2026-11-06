// Seeded RNG (sfc32). State is a plain array so it serialises with the world.
// All sim randomness must come from here. Lint and a test ban the browser's own random in sim code.

export function createRng(seed) {
  const r = { s: [0x9e3779b9, 0x243f6a88, 0xb7e15162, (seed | 0) ^ 0x5bd1e995] };
  for (let i = 0; i < 16; i++) nextU32(r);
  return r;
}

export function nextU32(r) {
  const s = r.s;
  const a = s[0];
  const b = s[1];
  const c = s[2];
  const d = s[3];
  const t = (((a + b) | 0) + d) | 0;
  s[3] = (d + 1) | 0;
  s[0] = b ^ (b >>> 9);
  s[1] = (c + (c << 3)) | 0;
  s[2] = ((c << 21) | (c >>> 11)) + t;
  s[2] |= 0;
  return t >>> 0;
}

/** Uniform float in [0, 1). */
export function rand(r) {
  return nextU32(r) / 4294967296;
}

/** Uniform float in [a, b). */
export function range(r, a, b) {
  return a + (b - a) * rand(r);
}

/** Uniform integer in [0, n). */
export function randInt(r, n) {
  return Math.floor(rand(r) * n);
}

export function chance(r, p) {
  return rand(r) < p;
}

/** Roughly normal, mean 0, sd about 1. Sum of uniforms is cheap and has no tails to clamp. */
export function gauss(r) {
  return (rand(r) + rand(r) + rand(r) + rand(r) - 2) * 1.732;
}

export function pick(r, list) {
  return list[randInt(r, list.length)];
}

export function pickWeighted(r, items, weightOf) {
  let total = 0;
  for (const it of items) total += weightOf(it);
  let t = rand(r) * total;
  for (const it of items) {
    t -= weightOf(it);
    if (t <= 0) return it;
  }
  return items[items.length - 1];
}

/** Derive an independent stream from a seed and a label. */
export function deriveRng(seed, label) {
  let h = seed | 0;
  for (let i = 0; i < label.length; i++) h = Math.imul(h ^ label.charCodeAt(i), 16777619);
  return createRng(h);
}
