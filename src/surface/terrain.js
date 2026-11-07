// Procedural garden patch. Terrain is painted in layers: ground noise first, then features.
import {
  TR_BARE,
  TR_DIRT,
  TR_FLOWERS,
  TR_GRASS,
  TR_LITTER,
  TR_LOG,
  TR_PATH,
  TR_STONE,
  TR_TWIG,
  TR_WALL,
} from '../data/constants.js';
import { rand, range, randInt } from '../sim/rng.js';
import { valueNoise } from './noise.js';
import { setTerrain } from './surface.js';

const GRASS_LEVEL = 0.53;
const LITTER_LEVEL = 0.6;
const BARE_LEVEL = 0.4;
/** Foundresses avoid hollows. Only a long wet spell reaches this high, and then the nest floods. */
const NEST_MIN_ELEVATION = 0.44;
const TWIGS_MIN = 18;
const TWIGS_EXTRA = 14;
const TWIG_LENGTH_MIN = 5;
const TWIG_LENGTH_MAX = 14;
const TWIG_RADIUS = 0.7;

function paintDisc(s, cx, cy, r, type, wobble = 0, seed = 0) {
  const { w, h } = s;
  const R = r + wobble;
  for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(h - 1, Math.ceil(cy + R)); y++) {
    for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(w - 1, Math.ceil(cx + R)); x++) {
      const a = Math.atan2(y - cy, x - cx);
      const edge = r + wobble * (valueNoise(a * 2 + seed, seed, 2) * 2 - 1);
      if (Math.hypot(x - cx, y - cy) <= edge) setTerrain(s, y * w + x, type);
    }
  }
}

function paintCapsule(s, x0, y0, x1, y1, r, type) {
  const len = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(1, Math.ceil(len / Math.max(0.5, r * 0.5)));
  for (let k = 0; k <= n; k++) {
    const t = k / n;
    paintDisc(s, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, type);
  }
}

/** Creates the map. Returns the features other systems need to know about. */
export function generateTerrain(world) {
  const s = world.surface;
  const r = world.rng;
  const { w, h } = s;
  const off = rand(r) * 500;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      s.elevation[i] = valueNoise(x * 0.018 + off, y * 0.018 - off, 4);
      const g = valueNoise(x * 0.03 - off, y * 0.03 + off * 2, 4);
      const l = valueNoise(x * 0.05 + off * 3, y * 0.05 + off, 3);
      let t = TR_DIRT;
      if (g > GRASS_LEVEL) t = TR_GRASS;
      else if (g < BARE_LEVEL) t = TR_BARE;
      if (l > LITTER_LEVEL) t = TR_LITTER;
      setTerrain(s, i, t);
    }
  }

  // A worn path crossing the patch.
  const horizontal = rand(r) < 0.5;
  const pathPos = range(r, 0.2, 0.8) * (horizontal ? h : w);
  const pathDrift = range(r, -0.15, 0.15);
  for (let k = 0; k <= (horizontal ? w : h); k++) {
    const p = pathPos + pathDrift * k + Math.sin(k * 0.03 + off) * 6;
    if (horizontal) paintDisc(s, k, p, 4, TR_PATH);
    else paintDisc(s, p, k, 4, TR_PATH);
  }

  // Flower beds.
  const beds = [];
  for (let k = 0; k < 4; k++) {
    const b = { x: range(r, 20, w - 20), y: range(r, 20, h - 20), r: range(r, 9, 15) };
    paintDisc(s, b.x, b.y, b.r, TR_FLOWERS, 2, k + off);
    beds.push(b);
  }

  // A garden wall along one edge.
  const edge = randInt(r, 4);
  const thick = 5;
  for (let k = 0; k < (edge < 2 ? w : h); k++) {
    for (let t = 0; t < thick; t++) {
      const x = edge === 0 ? k : edge === 1 ? k : edge === 2 ? t : w - 1 - t;
      const y = edge === 0 ? t : edge === 1 ? h - 1 - t : k;
      setTerrain(s, y * w + x, TR_WALL);
    }
  }

  // Stones.
  const stoneCount = 7 + randInt(r, 7);
  for (let k = 0; k < stoneCount; k++) {
    paintDisc(
      s,
      range(r, 8, w - 8),
      range(r, 8, h - 8),
      range(r, 2.5, 7),
      TR_STONE,
      1.5,
      k * 3 + off,
    );
  }

  // A fallen log.
  const logA = rand(r) * Math.PI;
  const logX = range(r, 0.25, 0.75) * w;
  const logY = range(r, 0.25, 0.75) * h;
  const logL = range(r, 25, 45);
  const log = {
    x0: logX - Math.cos(logA) * logL,
    y0: logY - Math.sin(logA) * logL,
    x1: logX + Math.cos(logA) * logL,
    y1: logY + Math.sin(logA) * logL,
    r: range(r, 3, 5),
  };
  paintCapsule(s, log.x0, log.y0, log.x1, log.y1, log.r, TR_LOG);

  // Twigs: thin enough to be a minor nuisance, and a fine place to watch a trail bend.
  const twigCount = TWIGS_MIN + randInt(r, TWIGS_EXTRA);
  for (let k = 0; k < twigCount; k++) {
    const a = rand(r) * Math.PI;
    const len = range(r, TWIG_LENGTH_MIN, TWIG_LENGTH_MAX);
    const tx = range(r, 10, w - 10);
    const ty = range(r, 10, h - 10);
    paintCapsule(s, tx, ty, tx + Math.cos(a) * len, ty + Math.sin(a) * len, TWIG_RADIUS, TR_TWIG);
  }

  return { beds, log, wallEdge: edge };
}

/** A nest site: well away from the edges, on open ground, with room to walk around it. */
export function chooseNestSite(world, avoid = [], minDistance = 0) {
  const s = world.surface;
  const r = world.rng;
  const { w, h } = s;
  const free = (x, y, rad) => {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) return false;
        if (s.block[ny * w + nx]) return false;
      }
    }
    return true;
  };
  for (let attempt = 0; attempt < 500; attempt++) {
    const x = Math.floor(range(r, 0.15, 0.85) * w);
    const y = Math.floor(range(r, 0.15, 0.85) * h);
    if (!free(x, y, 5)) continue;
    if (s.elevation[y * w + x] < NEST_MIN_ELEVATION) continue;
    if (avoid.some((a) => Math.hypot(a.x - x, a.y - y) < minDistance)) continue;
    return { x, y };
  }
  for (let y = 10; y < h - 10; y++) {
    for (let x = 10; x < w - 10; x++) {
      if (free(x, y, 3) && !avoid.some((a) => Math.hypot(a.x - x, a.y - y) < minDistance / 2))
        return { x, y };
    }
  }
  return { x: w >> 1, y: h >> 1 };
}
