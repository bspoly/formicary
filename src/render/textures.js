// Procedural textures. All visuals are built from noise here, no images anywhere.
import {
  SOIL_AIR,
  SOIL_CLAY,
  SOIL_LOAM,
  SOIL_STONE,
  SOIL_TOP,
  SOIL_WET,
  TR_BARE,
  TR_BARRIER,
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
import { valueNoise } from '../surface/noise.js';

const EDGE_WOBBLE = 0.3;

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** A small repeatable hash, for per-pixel grain. */
function hash(x, y) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const PALETTE = {
  [TR_DIRT]: [106, 78, 52],
  [TR_GRASS]: [74, 104, 52],
  [TR_LITTER]: [112, 80, 44],
  [TR_BARE]: [134, 108, 80],
  [TR_PATH]: [158, 138, 108],
  [TR_FLOWERS]: [72, 92, 52],
  [TR_STONE]: [128, 124, 118],
  [TR_LOG]: [92, 62, 40],
  [TR_WALL]: [122, 84, 70],
  [TR_BARRIER]: [100, 92, 80],
  [TR_TWIG]: [98, 70, 44],
};

/** Distance from each cell to the nearest solid, in cells, capped. Used for soft shadows. */
function solidDistance(surface, cap) {
  const { w, h, block } = surface;
  const d = new Float32Array(w * h).fill(cap);
  for (let i = 0; i < d.length; i++) if (block[i] & 1) d[i] = 0;
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (x > 0) d[i] = Math.min(d[i], d[i - 1] + 1);
        if (y > 0) d[i] = Math.min(d[i], d[i - w] + 1);
      }
    }
    for (let y = h - 1; y >= 0; y--) {
      for (let x = w - 1; x >= 0; x--) {
        const i = y * w + x;
        if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
        if (y < h - 1) d[i] = Math.min(d[i], d[i + w] + 1);
      }
    }
  }
  return d;
}

/**
 * Renders the ground to an offscreen canvas at `scale` pixels per cell. Each pixel blends the
 * neighbouring terrain colours by a noisy offset, which breaks up the grid into organic edges.
 */
export function renderTerrain(surface, scale = 4) {
  const { w, h, terrain } = surface;
  const pw = w * scale;
  const ph = h * scale;
  const canvas = makeCanvas(pw, ph);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(pw, ph);
  const px = img.data;
  const shadowDist = solidDistance(surface, 6);
  for (let y = 0; y < ph; y++) {
    const row = y * pw * 4;
    for (let x = 0; x < pw; x++) {
      const fx = x / scale;
      const fy = y / scale;
      const warpX =
        (valueNoise(fx * 0.35, fy * 0.35, 2) - 0.5) * 3.2 +
        (valueNoise(fx * 1.7, fy * 1.7, 2) - 0.5) * 1.1;
      const warpY =
        (valueNoise(fx * 0.35 + 40, fy * 0.35 + 9, 2) - 0.5) * 3.2 +
        (valueNoise(fx * 1.7 + 7, fy * 1.7 + 3, 2) - 0.5) * 1.1;
      const cx = Math.max(0, Math.min(w - 1, (fx + warpX) | 0));
      const cy = Math.max(0, Math.min(h - 1, (fy + warpY) | 0));
      // Solid things stay close to their true outline, but not on the cell grid. Half a cell of
      // wobble is enough to hide the squares, and too little to mislead about where ants can walk.
      const edgeX = Math.max(0, Math.min(w - 1, (fx + warpX * EDGE_WOBBLE) | 0));
      const edgeY = Math.max(0, Math.min(h - 1, (fy + warpY * EDGE_WOBBLE) | 0));
      const solidNow = terrain[edgeY * w + edgeX];
      const isSolid =
        solidNow === TR_STONE ||
        solidNow === TR_LOG ||
        solidNow === TR_WALL ||
        solidNow === TR_BARRIER ||
        solidNow === TR_TWIG;
      const type = isSolid ? solidNow : terrain[cy * w + cx];
      const base = PALETTE[type];
      const grain = hash(x, y);
      const blotch = valueNoise(fx * 0.12, fy * 0.12, 3);
      const fine = valueNoise(fx * 1.3, fy * 1.3, 2);
      let k = 0.72 + blotch * 0.42 + (fine - 0.5) * 0.28 + (grain - 0.5) * 0.09;
      let r = base[0];
      let g = base[1];
      const b = base[2];
      if (type === TR_GRASS || type === TR_FLOWERS) {
        // Blade-like streaks.
        const streak = valueNoise(fx * 4.5, fy * 0.9, 2);
        k += (streak - 0.5) * 0.5;
        g += (streak - 0.5) * 40;
      } else if (type === TR_LITTER) {
        const leaf = valueNoise(fx * 0.8 + 11, fy * 0.8, 2);
        r += (leaf - 0.4) * 80;
        g += (leaf - 0.5) * 34;
        k += (valueNoise(fx * 3.1, fy * 3.1, 2) - 0.5) * 0.3;
      } else if (type === TR_STONE) {
        const crack = valueNoise(fx * 0.9, fy * 0.9, 3);
        k = 0.7 + crack * 0.55 + (grain - 0.5) * 0.08;
      } else if (type === TR_TWIG) {
        k = 0.75 + (valueNoise(fx * 2.4, fy * 2.4, 2) - 0.5) * 0.7;
      } else if (type === TR_LOG) {
        const bark = Math.sin((fx + fy) * 3.2 + valueNoise(fx * 0.5, fy * 0.5, 2) * 9);
        k = 0.65 + bark * 0.2 + (grain - 0.5) * 0.12;
      } else if (type === TR_WALL) {
        const brickY = (fy * 0.5) | 0;
        const brickX = ((fx * 0.25 + (brickY % 2) * 0.5) * 2) | 0;
        const mortar = (fy * 0.5) % 1 < 0.1 || (fx * 0.5 + (brickY % 2)) % 2 < 0.1;
        k = mortar ? 0.62 : 0.85 + hash(brickX, brickY) * 0.25 + (grain - 0.5) * 0.1;
      } else if (type === TR_PATH || type === TR_BARE) {
        k += (valueNoise(fx * 4.3, fy * 4.3, 2) - 0.5) * 0.16;
      }
      // Soft contact shadow on the ground around solids.
      const d = shadowDist[(fy | 0) * w + (fx | 0)];
      if (d > 0 && d < 5) k *= 0.62 + (d / 5) * 0.38;
      px[row + x * 4] = Math.min(255, Math.max(0, r * k));
      px[row + x * 4 + 1] = Math.min(255, Math.max(0, g * k));
      px[row + x * 4 + 2] = Math.min(255, Math.max(0, b * k));
      px[row + x * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  decorate(ctx, surface, scale);
  return canvas;
}

/** Small scatter that raises the detail: pebbles, flowers, grass tufts. */
function decorate(ctx, surface, scale) {
  const { w, h, terrain } = surface;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const type = terrain[y * w + x];
      const roll = hash(x * 3 + 1, y * 7 + 2);
      const px = (x + hash(x, y + 90)) * scale;
      const py = (y + hash(x + 90, y)) * scale;
      if (type === TR_FLOWERS && roll < 0.1) {
        const hues = ['#e9c3d3', '#f1e39d', '#bfa8e6', '#f4efe2', '#ef9f8c'];
        ctx.fillStyle = hues[Math.floor(hash(x, y + 5) * hues.length)];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * 2 * Math.PI;
          ctx.beginPath();
          ctx.arc(px + Math.cos(a) * 2.3, py + Math.sin(a) * 2.3, 1.6, 0, 6.3);
          ctx.fill();
        }
        ctx.fillStyle = '#d8a22e';
        ctx.beginPath();
        ctx.arc(px, py, 1.3, 0, 6.3);
        ctx.fill();
      } else if ((type === TR_GRASS || type === TR_FLOWERS) && roll < 0.8) {
        // Several curved blades per cell, so that grass stays grass when you zoom right in.
        for (let b = 0; b < 3; b++) {
          const lean = hash(x + b * 31, y * 3) - 0.5;
          const sx = px + (hash(x * 5, y + b) - 0.5) * scale;
          const sy = py + (hash(x, y * 5 + b) - 0.5) * scale;
          const shade = hash(x + b, y + b * 7);
          ctx.strokeStyle = `rgba(${70 + shade * 70},${110 + shade * 80},${40 + shade * 40},0.75)`;
          ctx.lineWidth = 0.7 + shade * 0.6;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(
            sx + lean * 3,
            sy - scale * 0.7,
            sx + lean * scale * 2.2,
            sy - scale * 1.3,
          );
          ctx.stroke();
        }
      } else if ((type === TR_DIRT || type === TR_BARE || type === TR_PATH) && roll < 0.06) {
        ctx.fillStyle = `rgba(${150 + roll * 500},${140 + roll * 400},${120 + roll * 300},0.7)`;
        ctx.beginPath();
        ctx.ellipse(px, py, 1.2 + roll * 12, 0.9 + roll * 8, roll * 20, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = 'rgba(30,20,10,0.25)';
        ctx.beginPath();
        ctx.ellipse(px + 0.6, py + 1, 1.2 + roll * 12, 0.7 + roll * 6, roll * 20, 0, 6.3);
        ctx.fill();
      } else if (type === TR_LITTER && roll < 0.2) {
        const leafHue = ['#7d4e22', '#94622b', '#a67532', '#5d3e1e', '#8d3f22'][
          Math.floor(hash(x, y) * 5)
        ];
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(roll * 40);
        ctx.fillStyle = leafHue;
        ctx.beginPath();
        ctx.ellipse(0, 0, 3 + roll * 12, 1.2 + roll * 5, 0, 0, 6.3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,20,5,0.5)';
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(3, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

const SOIL_COLOURS = {
  [SOIL_TOP]: [78, 56, 38],
  [SOIL_LOAM]: [104, 72, 46],
  [SOIL_CLAY]: [132, 88, 58],
  [SOIL_STONE]: [108, 104, 100],
  [SOIL_WET]: [62, 66, 70],
};

/**
 * A small tile of fine grain, laid over the ground at screen resolution when zoomed in. The ground
 * texture has a fixed size, so without this it dissolves into soft blur at macro range.
 */
export function makeGrainTile(size = 128) {
  const canvas = makeCanvas(size, size);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = 128 + (hash(x, y) - 0.5) * 90 + (hash(x >> 1, y >> 1) - 0.5) * 60;
      const j = (y * size + x) * 4;
      img.data[j] = v;
      img.data[j + 1] = v;
      img.data[j + 2] = v;
      img.data[j + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** The undisturbed soil, for the ant farm view. Rendered once, per nest. */
export function renderSoil(nest, scale = 6) {
  const { w, h, soil } = nest;
  const pw = w * scale;
  const ph = h * scale;
  const canvas = makeCanvas(pw, ph);
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(pw, ph);
  const px = img.data;
  for (let y = 0; y < ph; y++) {
    const row = y * pw * 4;
    for (let x = 0; x < pw; x++) {
      const fx = x / scale;
      const fy = y / scale;
      const warp = (valueNoise(fx * 0.3, fy * 0.3, 2) - 0.5) * 2.5;
      const cx = Math.max(0, Math.min(w - 1, (fx + warp) | 0));
      const cy = Math.max(0, Math.min(h - 1, (fy + warp) | 0));
      let t = soil[cy * w + cx];
      if (t === SOIL_AIR) t = cy < 12 ? SOIL_TOP : cy < 42 ? SOIL_LOAM : SOIL_CLAY;
      const base = SOIL_COLOURS[t];
      const grain = hash(x, y);
      const speck = hash((x / 2) | 0, (y / 2) | 0);
      const blotch = valueNoise(fx * 0.09, fy * 0.09, 3);
      let k = 0.72 + blotch * 0.38 + (grain - 0.5) * 0.16;
      if (speck > 0.965) k *= 1.32;
      if (speck < 0.025) k *= 0.62;
      if (t === SOIL_STONE) k = 0.68 + valueNoise(fx * 0.7, fy * 0.7, 3) * 0.55;
      // A faint horizontal strata, as you see through the glass of a real ant farm.
      k += Math.sin(fy * 0.8 + valueNoise(fx * 0.05, fy * 0.2, 2) * 6) * 0.025;
      px[row + x * 4] = Math.min(255, base[0] * k);
      px[row + x * 4 + 1] = Math.min(255, base[1] * k);
      px[row + x * 4 + 2] = Math.min(255, base[2] * k);
      px[row + x * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}
