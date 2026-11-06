// Surface locomotion and sensing: the parts of an ant that are the same whatever it is doing.
import { BLOCK_SOLID, BLOCK_WATER } from '../data/constants.js';
import { rand } from '../sim/rng.js';

// Lookup tables: heading is sampled every tick for every ant, and table reads are deterministic.
const TABLE_BITS = 12;
const TABLE_SIZE = 1 << TABLE_BITS;
const TABLE_MASK = TABLE_SIZE - 1;
const TABLE_SCALE = TABLE_SIZE / (2 * Math.PI);
const SIN = new Float32Array(TABLE_SIZE);
const COS = new Float32Array(TABLE_SIZE);
for (let i = 0; i < TABLE_SIZE; i++) {
  SIN[i] = Math.sin((i / TABLE_SIZE) * 2 * Math.PI);
  COS[i] = Math.cos((i / TABLE_SIZE) * 2 * Math.PI);
}

export const sinOf = (h) => SIN[(h * TABLE_SCALE) & TABLE_MASK];
export const cosOf = (h) => COS[(h * TABLE_SCALE) & TABLE_MASK];

/** Shortest signed angle from `from` to `to`, in [-pi, pi]. */
export function angleDiff(to, from) {
  let d = (to - from) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  else if (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

export function isBlocked(surface, x, y, mask) {
  const cx = x | 0;
  const cy = y | 0;
  if (x < 0 || y < 0 || cx >= surface.w || cy >= surface.h) return true;
  return (surface.block[cy * surface.w + cx] & mask) !== 0;
}

/** Straight-line clearance test, used for "can I just walk there?". */
export function lineClear(surface, x0, y0, x1, y1, mask = BLOCK_SOLID | BLOCK_WATER) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    if (isBlocked(surface, x0 + dx * t, y0 + dy * t, mask)) return false;
  }
  return true;
}

export const WALL_MEMORY = 24;
const WALL_TURN = 0.45;
const WALL_TRIES = 8;
/** While following a wall the ant leans back towards it, so it stays in contact round corners. */
const WALL_HUG = 0.1;
/** How far to each side an ant smells when deciding which way round an obstacle to go. */
const WALL_SNIFF = 5;
/** Fraction of the sensor angle an ant actually turns. Smaller means straighter trail walking. */
const STEER_FRACTION = 0.45;
const BELOW_CELL_EDGE = 0.999;

/**
 * Stores a checked position. Positions are Float32, and a double just below a cell boundary can
 * round up onto it, which would put the ant in the next cell without that cell being checked.
 */
export function placeAnt(A, i, x, y) {
  A.x[i] = x;
  A.y[i] = y;
  if ((A.x[i] | 0) !== (x | 0)) A.x[i] = (x | 0) + BELOW_CELL_EDGE;
  if ((A.y[i] | 0) !== (y | 0)) A.y[i] = (y | 0) + BELOW_CELL_EDGE;
}

/** Picks the way round an obstacle: towards the stronger scent if any, otherwise at random. */
function chooseWallSide(world, i, h, guide) {
  if (guide) {
    const A = world.ants;
    const w = world.surface.w;
    const hh = world.surface.h;
    const read = (sign) => {
      const a = h + sign * Math.PI * 0.5;
      const x = (A.x[i] + cosOf(a) * WALL_SNIFF) | 0;
      const y = (A.y[i] + sinOf(a) * WALL_SNIFF) | 0;
      return x >= 0 && y >= 0 && x < w && y < hh ? guide[y * w + x] : 0;
    };
    const left = read(-1);
    const right = read(1);
    if (left > right) return -1;
    if (right > left) return 1;
  }
  return rand(world.rng) < 0.5 ? -1 : 1;
}

/**
 * Moves one ant along its heading. On hitting something it turns the way it last turned until it
 * finds free ground, and `wall` counts down while the ant is committed to following the obstacle.
 * This is a small Bug algorithm: it stops the home vector steering the ant back into the wall.
 */
export function stepForward(world, i, speed, mask = BLOCK_SOLID | BLOCK_WATER, guide = null) {
  const A = world.ants;
  const s = world.surface;
  const h = A.h[i];
  const nx = A.x[i] + cosOf(h) * speed;
  const ny = A.y[i] + sinOf(h) * speed;
  if (!isBlocked(s, nx, ny, mask)) {
    placeAnt(A, i, nx, ny);
    A.tripLen[i] += speed;
    if (A.wall[i] > 0) {
      A.wall[i]--;
      A.h[i] = h - A.side[i] * WALL_HUG;
    }
    return true;
  }
  // Keep the same side for as long as the wall contact lasts. Choosing afresh at each touch makes
  // an ant dither in front of a long wall and never get round it.
  if (A.wall[i] === 0) {
    A.side[i] = chooseWallSide(world, i, h, guide);
    A.wallD[i] = Math.hypot(A.homeX[i] - A.x[i], A.homeY[i] - A.y[i]);
  }
  A.wall[i] = WALL_MEMORY;
  const side = A.side[i];
  for (let k = 1; k <= WALL_TRIES; k++) {
    const nh = h + side * k * WALL_TURN;
    const tx = A.x[i] + cosOf(nh) * speed;
    const ty = A.y[i] + sinOf(nh) * speed;
    if (!isBlocked(s, tx, ty, mask)) {
      A.h[i] = nh;
      placeAnt(A, i, tx, ty);
      A.tripLen[i] += speed;
      return true;
    }
  }
  // Boxed in on this side. Try the other way next time and stay put this tick.
  A.side[i] = -side;
  A.h[i] = h + Math.PI;
  return false;
}

/**
 * Steers along a chemical field using the Deneubourg choice function,
 * P(i) = (k + c_i)^2 / sum (k + c_j)^2. Returns the strongest concentration sensed, so the caller
 * can decide whether the ant is on a trail at all. Solid sensors read as nothing.
 */
export function steerByField(world, i, a, fw, fh, turnScale = 1) {
  const A = world.ants;
  const p = world.params;
  const x = A.x[i];
  const y = A.y[i];
  const h = A.h[i];
  const ang = p.senseAngle;
  const dist = p.senseDist;
  const k = p.senseK;

  const lx = (x + cosOf(h - ang) * dist) | 0;
  const ly = (y + sinOf(h - ang) * dist) | 0;
  const fx = (x + cosOf(h) * dist) | 0;
  const fy = (y + sinOf(h) * dist) | 0;
  const rx = (x + cosOf(h + ang) * dist) | 0;
  const ry = (y + sinOf(h + ang) * dist) | 0;
  const L = lx >= 0 && ly >= 0 && lx < fw && ly < fh ? a[ly * fw + lx] : 0;
  const F = fx >= 0 && fy >= 0 && fx < fw && fy < fh ? a[fy * fw + fx] : 0;
  const R = rx >= 0 && ry >= 0 && rx < fw && ry < fh ? a[ry * fw + rx] : 0;
  const best = L > F ? (L > R ? L : R) : F > R ? F : R;
  if (best <= 0) return 0;

  const wL = (k + L) * (k + L);
  const wF = (k + F) * (k + F);
  const wR = (k + R) * (k + R);
  const t = rand(world.rng) * (wL + wF + wR);
  const turn = ang * STEER_FRACTION * turnScale;
  if (t < wL) A.h[i] = h - turn;
  else if (t >= wL + wF) A.h[i] = h + turn;
  return best;
}
