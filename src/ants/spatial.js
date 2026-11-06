// Linked-list spatial grids, rebuilt each tick. Not saved: they are pure caches.
import { LAYER_NEST, LAYER_SURFACE, SPATIAL_CELL } from '../data/constants.js';

export function buildSpatial(world) {
  const { ants: A, surface, cache } = world;
  const sw = (surface.w >> 1) + 1;
  const sh = (surface.h >> 1) + 1;
  if (!cache.spatialS) {
    cache.spatialS = new Int32Array(sw * sh);
    cache.spatialW = sw;
    cache.spatialH = sh;
    cache.spatialNext = new Int32Array(A.capacity);
    const nest = world.colonies.find((c) => c.nest)?.nest;
    cache.spatialNestW = nest ? (nest.w >> 1) + 1 : 1;
    cache.spatialNestH = nest ? (nest.h >> 1) + 1 : 1;
    cache.spatialN = new Int32Array(cache.spatialNestW * cache.spatialNestH);
  }
  const headS = cache.spatialS;
  const headN = cache.spatialN;
  const next = cache.spatialNext;
  const nw = cache.spatialNestW;
  headS.fill(-1);
  headN.fill(-1);
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    const layer = A.layer[i];
    if (layer === LAYER_SURFACE) {
      const c = ((A.y[i] / SPATIAL_CELL) | 0) * sw + ((A.x[i] / SPATIAL_CELL) | 0);
      next[i] = headS[c];
      headS[c] = i;
    } else if (layer === LAYER_NEST) {
      const c = ((A.y[i] / SPATIAL_CELL) | 0) * nw + ((A.x[i] / SPATIAL_CELL) | 0);
      next[i] = headN[c];
      headN[c] = i;
    }
  }
}

/**
 * Calls `fn(j)` for each living neighbour of ant i in its own layer within `radius`, stopping
 * early if fn returns true. Returns whether it stopped early.
 */
export function anyNeighbour(world, i, radius, fn) {
  const { ants: A, cache } = world;
  const surface = A.layer[i] === LAYER_SURFACE;
  const head = surface ? cache.spatialS : cache.spatialN;
  const gw = surface ? cache.spatialW : cache.spatialNestW;
  const gh = surface ? cache.spatialH : cache.spatialNestH;
  const next = cache.spatialNext;
  const x = A.x[i];
  const y = A.y[i];
  const r2 = radius * radius;
  const x0 = Math.max(0, ((x - radius) / SPATIAL_CELL) | 0);
  const x1 = Math.min(gw - 1, ((x + radius) / SPATIAL_CELL) | 0);
  const y0 = Math.max(0, ((y - radius) / SPATIAL_CELL) | 0);
  const y1 = Math.min(gh - 1, ((y + radius) / SPATIAL_CELL) | 0);
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      for (let j = head[cy * gw + cx]; j !== -1; j = next[j]) {
        if (j === i || !A.alive[j] || A.layer[j] !== A.layer[i]) continue;
        const dx = A.x[j] - x;
        const dy = A.y[j] - y;
        if (dx * dx + dy * dy <= r2 && fn(j)) return true;
      }
    }
  }
  return false;
}

/** Calls fn(j) for every living surface ant within radius of a point. */
export function forAntsNear(world, x, y, radius, fn) {
  const { ants: A, cache } = world;
  const head = cache.spatialS;
  const gw = cache.spatialW;
  const gh = cache.spatialH;
  const next = cache.spatialNext;
  const r2 = radius * radius;
  const x0 = Math.max(0, ((x - radius) / SPATIAL_CELL) | 0);
  const x1 = Math.min(gw - 1, ((x + radius) / SPATIAL_CELL) | 0);
  const y0 = Math.max(0, ((y - radius) / SPATIAL_CELL) | 0);
  const y1 = Math.min(gh - 1, ((y + radius) / SPATIAL_CELL) | 0);
  for (let cy = y0; cy <= y1; cy++) {
    for (let cx = x0; cx <= x1; cx++) {
      for (let j = head[cy * gw + cx]; j !== -1; j = next[j]) {
        if (!A.alive[j] || A.layer[j] !== LAYER_SURFACE) continue;
        const dx = A.x[j] - x;
        const dy = A.y[j] - y;
        if (dx * dx + dy * dy <= r2) fn(j);
      }
    }
  }
}
