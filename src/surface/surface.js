// The surface grids. Terrain generation is in terrain.js, this file holds shapes and helpers.
import { BLOCK_SOLID, TERRAIN_PERSIST, TERRAIN_SPEED, TR_BARRIER } from '../data/constants.js';

export function createSurface(w, h) {
  const n = w * h;
  return {
    w,
    h,
    terrain: new Uint8Array(n),
    elevation: new Float32Array(n),
    block: new Uint8Array(n),
    speed: new Float32Array(n).fill(1),
    persist: new Float32Array(n).fill(1),
    water: new Float32Array(n),
    mound: new Uint16Array(n),
    bridge: new Int32Array(n).fill(-1),
    moisture: 0.3,
    floodLevel: 0,
    hose: [],
  };
}

/** Sets a cell's terrain and keeps the derived maps in step. */
export function setTerrain(surface, i, type) {
  surface.terrain[i] = type;
  surface.speed[i] = TERRAIN_SPEED[type];
  surface.persist[i] = TERRAIN_PERSIST[type];
  if (TERRAIN_SPEED[type] === 0) surface.block[i] |= BLOCK_SOLID;
  else surface.block[i] &= ~BLOCK_SOLID;
}

export const isBarrier = (surface, i) => surface.terrain[i] === TR_BARRIER;

/** The nearest cell to (x, y), searching outward, for which `ok(index)` holds. */
export function nearestCell(surface, x, y, ok, maxRadius = 40) {
  const cx = Math.max(0, Math.min(surface.w - 1, Math.round(x)));
  const cy = Math.max(0, Math.min(surface.h - 1, Math.round(y)));
  for (let r = 0; r <= maxRadius; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= surface.w || ny >= surface.h) continue;
        if (ok(ny * surface.w + nx)) return { x: nx, y: ny };
      }
    }
  }
  return null;
}
