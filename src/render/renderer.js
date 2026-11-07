// The renderer. Reads the world, never writes to it. Two views share the same ant-drawing code.
import {
  SURFACE_H,
  SURFACE_W,
  CH_FUNGUS,
  CH_GRAVE,
  CH_NURSERY,
  CH_QUEEN,
  CH_STORE,
  CH_TUNNEL,
  CH_WASTE,
  CHAMBER_NAMES,
  EGG,
  LARVA,
  PUPA,
  TR_BARRIER,
} from '../data/constants.js';
import { drawAntLayer } from './antlayer.js';
import {
  makeOverlay,
  PAINT_COLOUR,
  paintGroundOverlay,
  paintNestHeatmap,
  paintSurfaceHeatmap,
  REPEL_COLOUR,
} from './heatmap.js';
import { easeBlend, lightAt, shownWeather, targetBlend } from './lighting.js';
import { drawHazard, drawResource } from './sprites.js';
import { makeGrainTile, renderSoil, renderTerrain } from './textures.js';

const TERRAIN_SCALE = 6;
const TERRAIN_MAX_PIXELS = 3072;
const NEST_ANT_SCALE = 0.72;
const PLAIN_BELOW_FPS = 42;
const FANCY_ABOVE_FPS = 57;
const PLAIN_AFTER_FRAMES = 45;
const FANCY_AFTER_FRAMES = 600;
const MIP_SMALLEST_SCALE = 1.5;
/** How much softer than one texel per pixel is acceptable. Above 1 trades crispness for speed. */
const MIP_SOFTNESS = 1;
const GRAIN_FROM_ZOOM = 7;
const GRAIN_ALPHA = 0.3;
const SOIL_SCALE = 6;
const OVERLAY_PERIOD_FRAMES = 8;
const HEAT_PERIOD_FRAMES = 12;
const AIR_PERIOD_FRAMES = 20;
const MIN_ZOOM = 1;
const MAX_ZOOM = 48;
const RAIN_DROPS = 170;
const SKY_HEIGHT_CELLS = 10;
const PENDING_DEFAULT_RADIUS = 3;
const PENDING_ALPHA = 0.35;

export function createRenderer(canvas) {
  return {
    canvas,
    ctx: canvas.getContext('2d', { alpha: false }),
    view: 'surface',
    camS: { x: 128, y: 128, z: 4 },
    camN: { x: 80, y: 30, z: 7 },
    heatmap: 'none',
    nestHeatmap: 'none',
    follow: -1,
    selected: -1,
    terrain: null,
    terrainWorld: null,
    soil: null,
    ground: null,
    heat: null,
    nestHeat: null,
    air: null,
    frame: 0,
    drops: [],
    terrarium: false,
    plain: false,
    slowFrames: 0,
    qualityMode: 'auto',
    lightingMode: 'steady',
    lightBlend: 0,
    shownRain: null,
    shownTemp: null,
    simDaysPerSecond: 0,
    width: canvas.width,
    height: canvas.height,
    dpr: 1,
    ghost: null,
    drawnAnts: 0,
  };
}

/** Big maps get a coarser ground picture, because the detail costs time and memory by the square. */
const terrainScaleFor = (surface) =>
  Math.min(TERRAIN_SCALE, Math.floor(TERRAIN_MAX_PIXELS / Math.max(surface.w, surface.h)));

/** Rebuilds the static textures for a new world. Expensive, so only on new game or load. */
export function attachWorld(r, world, opts = {}) {
  const scale = opts.terrainScale ?? terrainScaleFor(world.surface);
  r.terrain = makeMips(renderTerrain(world.surface, scale), scale);
  r.terrainWorld = world;
  r.terrainBarrierStamp = 0;
  const colony = world.colonies[0];
  r.soil = colony.nest ? renderSoil(colony.nest, SOIL_SCALE) : null;
  r.ground = makeOverlay(world.surface.w, world.surface.h);
  r.heat = makeOverlay(world.surface.w, world.surface.h);
  if (colony.nest) {
    r.nestHeat = makeOverlay(colony.nest.w, colony.nest.h);
    r.air = makeOverlay(colony.nest.w, colony.nest.h);
    paintAir(r, colony.nest);
  }
  const e = colony.entrances[0];
  r.camS.x = e.x;
  r.camS.y = e.y;
  // The opening view shows the same stretch of ground on every map. A bigger one is just further to go.
  const fit = Math.max(r.width / SURFACE_W, r.height / SURFACE_H);
  r.camS.z = Math.max(4, fit * 1.2);
  if (colony.nest) {
    r.camN.x = colony.nest.entrances[0].nx;
    r.camN.y = 22;
  }
  r.frame = 0;
  paintGroundOverlay(r.ground, world);
}

export function resizeRenderer(r, width, height, dpr) {
  r.dpr = dpr;
  r.canvas.width = Math.floor(width * dpr);
  r.canvas.height = Math.floor(height * dpr);
  r.width = r.canvas.width;
  r.height = r.canvas.height;
}

function clampCamera(r, world) {
  const s = world.surface;
  const cs = r.camS;
  const minS = Math.max(r.width / s.w, r.height / s.h);
  cs.z = Math.max(Math.max(MIN_ZOOM, minS), Math.min(MAX_ZOOM, cs.z));
  const halfW = r.width / cs.z / 2;
  const halfH = r.height / cs.z / 2;
  cs.x = Math.max(halfW, Math.min(s.w - halfW, cs.x));
  cs.y = Math.max(halfH, Math.min(s.h - halfH, cs.y));
  const nest = world.colonies[0].nest;
  if (nest) {
    const cn = r.camN;
    const totalH = nest.h + SKY_HEIGHT_CELLS;
    const minN = Math.max(r.width / nest.w, r.height / totalH);
    cn.z = Math.max(minN, Math.min(MAX_ZOOM, cn.z));
    const hw = r.width / cn.z / 2;
    const hh = r.height / cn.z / 2;
    cn.x = Math.max(hw, Math.min(nest.w - hw, cn.x));
    cn.y = Math.max(hh - SKY_HEIGHT_CELLS, Math.min(nest.h - hh, cn.y));
  }
}

/**
 * Full-screen blending is cheap on a GPU and slow without one, and which of those a player has
 * cannot be known in advance. So the renderer watches its own frame times, and sheds the three
 * purely decorative effects when it is struggling. The hysteresis stops it flickering between modes.
 */
export function adaptQuality(r, fps) {
  if (r.qualityMode !== 'auto') {
    r.plain = r.qualityMode === 'low';
    return;
  }
  if (fps < PLAIN_BELOW_FPS) r.slowFrames++;
  else if (fps > FANCY_ABOVE_FPS) r.slowFrames = Math.max(-FANCY_AFTER_FRAMES, r.slowFrames - 1);
  if (r.slowFrames > PLAIN_AFTER_FRAMES) {
    r.plain = true;
    r.slowFrames = 0;
  } else if (r.slowFrames <= -FANCY_AFTER_FRAMES) {
    r.plain = false;
    r.slowFrames = 0;
  }
}

/** Converts a screen position to world cells in the current view. */
export function screenToWorld(r, sx, sy, cam) {
  return {
    x: (sx - r.width / 2) / cam.z + cam.x,
    y: (sy - r.height / 2) / cam.z + cam.y,
  };
}

/**
 * A chain of ever smaller copies of the ground. Shrinking a large image to fit the screen, every
 * frame, costs far more than everything else on the surface put together.
 */
function makeMips(base, scale) {
  const levels = [{ canvas: base, scale }];
  let last = base;
  let s = scale;
  while (s > MIP_SMALLEST_SCALE) {
    s /= 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(last.width / 2);
    canvas.height = Math.ceil(last.height / 2);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(last, 0, 0, canvas.width, canvas.height);
    levels.push({ canvas, scale: s });
    last = canvas;
  }
  return levels;
}

/** Draws only the part of the ground on screen, from the smallest copy that is still sharp. */
function drawTerrain(ctx, r, world, view) {
  let level = r.terrain[0];
  for (const m of r.terrain) if (m.scale >= view.z / r.dpr / MIP_SOFTNESS) level = m;
  const s = world.surface;
  const x0 = Math.max(0, -view.ox / view.z);
  const y0 = Math.max(0, -view.oy / view.z);
  const x1 = Math.min(s.w, (view.w - view.ox) / view.z);
  const y1 = Math.min(s.h, (view.h - view.oy) / view.z);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(
    level.canvas,
    x0 * level.scale,
    y0 * level.scale,
    (x1 - x0) * level.scale,
    (y1 - y0) * level.scale,
    x0 * view.z + view.ox,
    y0 * view.z + view.oy,
    (x1 - x0) * view.z,
    (y1 - y0) * view.z,
  );
}

function drawGroundImage(ctx, r, img, world, view, alpha = 1, composite = 'source-over') {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = composite;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(img, view.ox, view.oy, world.surface.w * view.z, world.surface.h * view.z);
  ctx.restore();
}

function renderSurface(r, world) {
  const ctx = r.ctx;
  const cam = r.camS;
  const view = {
    z: cam.z,
    ox: r.width / 2 - cam.x * cam.z,
    oy: r.height / 2 - cam.y * cam.z,
    w: r.width,
    h: r.height,
  };
  drawTerrain(ctx, r, world, view);

  // Barriers change after the static terrain was rendered, so they are drawn on top.
  const s = world.surface;
  if (r.frame % OVERLAY_PERIOD_FRAMES === 0) paintGroundOverlay(r.ground, world);
  drawGroundImage(ctx, r, r.ground.canvas, world, view);
  drawGrain(r, ctx, view);
  drawBarriers(ctx, s, view);
  drawPendingStrokes(ctx, world, view);

  if (r.heatmap !== 'none') {
    if (r.frame % HEAT_PERIOD_FRAMES === 0) paintSurfaceHeatmap(r.heat, world, r.heatmap);
    drawGroundImage(ctx, r, r.heat.canvas, world, view);
  }

  ctx.save();
  ctx.translate(view.ox, view.oy);
  for (const res of world.resources) {
    const sx = res.x * view.z + view.ox;
    const sy = res.y * view.z + view.oy;
    const m = res.radius * view.z * 2;
    if (sx < -m || sy < -m || sx > r.width + m || sy > r.height + m) continue;
    drawResource(ctx, res, view.z, world.tick);
  }
  ctx.restore();

  drawEntrances(ctx, world, view);

  r.drawnAnts = drawAntLayer(ctx, world, 0, view, world.tick, r.selected);

  ctx.save();
  ctx.translate(view.ox, view.oy);
  for (const h of world.hazards) drawHazard(ctx, h, view.z, world.tick);
  ctx.restore();

  drawCorpses(ctx, world, view, 0);
  if (!r.terrarium) drawGhost(r, ctx, view);
  atmosphere(r, world);
}

/** Fine detail at macro range, fixed to the ground so that it pans with it. */
function drawGrain(r, ctx, view) {
  if (r.plain || view.z < GRAIN_FROM_ZOOM) return;
  r.grain = r.grain ?? ctx.createPattern(makeGrainTile(), 'repeat');
  r.grain.setTransform(new DOMMatrix().translate(view.ox, view.oy).scale(view.z / GRAIN_FROM_ZOOM));
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = Math.min(GRAIN_ALPHA, (view.z - GRAIN_FROM_ZOOM) * 0.1);
  ctx.fillStyle = r.grain;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.restore();
}

/**
 * Brush strokes reach the world at the start of the next tick. While the game is paused that is
 * never, so strokes not yet applied are drawn here, or painting a plan while paused shows nothing.
 */
function drawPendingStrokes(ctx, world, view) {
  for (const c of world.commands) {
    if (c.type !== 'paint' || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
    const r = Number.isFinite(c.r) ? c.r : PENDING_DEFAULT_RADIUS;
    const [red, green, blue] = c.field === 'attract' ? PAINT_COLOUR : REPEL_COLOUR;
    const x = c.x * view.z + view.ox;
    const y = c.y * view.z + view.oy;
    const radius = r * view.z;
    // Strongest in the middle and gone at the rim, as the deposit itself is, so the preview looks
    // like the wash it turns into rather than a row of beads.
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, `rgba(${red},${green},${blue},${PENDING_ALPHA})`);
    g.addColorStop(1, `rgba(${red},${green},${blue},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarriers(ctx, s, view) {
  const { w, h, terrain, bridge } = s;
  const z = view.z;
  const x0 = Math.max(0, Math.floor(-view.ox / z));
  const y0 = Math.max(0, Math.floor(-view.oy / z));
  const x1 = Math.min(w - 1, Math.ceil((view.w - view.ox) / z));
  const y1 = Math.min(h - 1, Math.ceil((view.h - view.oy) / z));
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      if (terrain[i] === TR_BARRIER) {
        ctx.fillStyle = '#6a6252';
        ctx.fillRect(x * z + view.ox, y * z + view.oy, z + 0.5, z + 0.5);
      } else if (bridge[i] === -2) {
        ctx.fillStyle = '#a3845a';
        ctx.fillRect(x * z + view.ox, y * z + view.oy + z * 0.15, z + 0.5, z * 0.7);
      }
    }
  }
}

function drawEntrances(ctx, world, view) {
  for (const c of world.colonies) {
    if (c.extinct) continue;
    for (const e of c.entrances) {
      if (e.open === false) continue;
      const x = e.x * view.z + view.ox;
      const y = e.y * view.z + view.oy;
      const size = Math.max(4, view.z * 1.6);
      const g = ctx.createRadialGradient(x, y, 0, x, y, size * 2.4);
      g.addColorStop(0, 'rgba(12,8,4,0.95)');
      g.addColorStop(0.4, 'rgba(36,24,14,0.85)');
      g.addColorStop(1, 'rgba(90,64,40,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, size * 2.4, 0, 6.3);
      ctx.fill();
      // A plug fills the hole with soil as it is built.
      const plug = c.nest?.doorPlug ?? 0;
      if (plug > 0) {
        ctx.fillStyle = `rgba(104,76,50,${plug})`;
        ctx.beginPath();
        ctx.arc(x, y, size * 1.1, 0, 6.3);
        ctx.fill();
      }
    }
  }
}

function drawCorpses(ctx, world, view, layer) {
  ctx.fillStyle = 'rgba(20,14,8,0.8)';
  const z = view.z;
  for (const b of world.corpses) {
    if (b.layer !== layer) continue;
    ctx.fillRect(b.x * z + view.ox - z * 0.35, b.y * z + view.oy - z * 0.2, z * 0.7, z * 0.4);
  }
}

function drawGhost(r, ctx, view) {
  const g = r.ghost;
  if (!g) return;
  const x = g.x * view.z + view.ox;
  const y = g.y * view.z + view.oy;
  ctx.save();
  ctx.lineWidth = 1.5 * r.dpr;
  ctx.strokeStyle = g.colour ?? 'rgba(255,255,255,0.75)';
  ctx.setLineDash([5 * r.dpr, 4 * r.dpr]);
  if (g.rx !== undefined) {
    ctx.beginPath();
    ctx.ellipse(x, y, g.rx * view.z, g.ry * view.z, 0, 0, 6.3);
    ctx.stroke();
  } else if (g.x1 !== undefined) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(g.x1 * view.z + view.ox, g.y1 * view.z + view.oy);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, (g.r ?? 2) * view.z, 0, 6.3);
    ctx.stroke();
  }
  ctx.restore();
}

/** Time of day, rain, and the macro lens: vignette plus soft focus at the top and bottom. */
function atmosphere(r, world) {
  const ctx = r.ctx;
  if (!r.plain) softFocus(r);
  const light = lightAt(world.tick, r.lightBlend);
  const w = world.weather;
  const dark = (1 - light) * 0.5 + r.shownRain * 0.14;
  if (dark > 0.01) {
    ctx.fillStyle = `rgba(18,24,56,${dark})`;
    ctx.fillRect(0, 0, r.width, r.height);
  }
  if (!r.plain && light > 0.1 && r.shownRain < 0.3 && dark < 0.2) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = `rgba(255,226,170,${0.26 * light})`;
    ctx.fillRect(0, 0, r.width, r.height);
    ctx.restore();
  }
  const temp = r.shownTemp;
  if (temp < 2) {
    ctx.fillStyle = `rgba(210,225,240,${Math.min(0.28, (2 - temp) * 0.03)})`;
    ctx.fillRect(0, 0, r.width, r.height);
  }
  if (w.rain > 0.05) drawRain(r, w);
  if (!r.vignette || r.vignetteW !== r.width || r.vignetteH !== r.height) {
    const g = ctx.createRadialGradient(
      r.width / 2,
      r.height / 2,
      Math.min(r.width, r.height) * 0.42,
      r.width / 2,
      r.height / 2,
      Math.max(r.width, r.height) * 0.75,
    );
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(10,6,2,0.52)');
    r.vignette = g;
    r.vignetteW = r.width;
    r.vignetteH = r.height;
  }
  ctx.fillStyle = r.vignette;
  ctx.fillRect(0, 0, r.width, r.height);
}

/** Shallow depth of field: redraws the screen's edges, downsampled and faded in. */
function softFocus(r) {
  const band = Math.floor(r.height * 0.16);
  if (!r.dof || r.dof.width !== r.width >> 3) {
    r.dof = document.createElement('canvas');
    r.dof.width = r.width >> 3;
    r.dof.height = band >> 2 || 1;
    r.dofCtx = r.dof.getContext('2d');
  }
  const d = r.dofCtx;
  const ctx = r.ctx;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  d.imageSmoothingEnabled = true;
  const steps = [
    { h: 1, a: 0.85 },
    { h: 0.6, a: 0.55 },
    { h: 0.3, a: 0.3 },
  ];
  d.drawImage(r.canvas, 0, 0, r.width, band, 0, 0, r.dof.width, r.dof.height);
  for (const s of steps) {
    ctx.globalAlpha = s.a;
    ctx.drawImage(r.dof, 0, 0, r.dof.width, r.dof.height * s.h, 0, 0, r.width, band * s.h);
  }
  d.drawImage(r.canvas, 0, r.height - band, r.width, band, 0, 0, r.dof.width, r.dof.height);
  for (const s of steps) {
    ctx.globalAlpha = s.a;
    const sh = r.dof.height * s.h;
    ctx.drawImage(
      r.dof,
      0,
      r.dof.height - sh,
      r.dof.width,
      sh,
      0,
      r.height - band * s.h,
      r.width,
      band * s.h,
    );
  }
  ctx.restore();
}

function drawRain(r, weather) {
  const ctx = r.ctx;
  const count = Math.floor(RAIN_DROPS * weather.rain);
  while (r.drops.length < count) {
    r.drops.push({
      x: Math.random() * r.width,
      y: Math.random() * r.height,
      l: 8 + Math.random() * 16,
    });
  }
  ctx.strokeStyle = 'rgba(200,220,240,0.35)';
  ctx.lineWidth = r.dpr;
  ctx.beginPath();
  for (let k = 0; k < count; k++) {
    const d = r.drops[k];
    d.y += d.l * 1.6;
    d.x += weather.windX * 8;
    if (d.y > r.height) {
      d.y = -d.l;
      d.x = Math.random() * r.width;
    }
    if (d.x > r.width) d.x = 0;
    if (d.x < 0) d.x = r.width;
    ctx.moveTo(d.x, d.y);
    ctx.lineTo(d.x + weather.windX * 4, d.y + d.l);
  }
  ctx.stroke();
}

function touchesAir(nest, i) {
  const { w, soil } = nest;
  const x = i % w;
  return (
    (x > 0 && soil[i - 1] === 0) ||
    (x < w - 1 && soil[i + 1] === 0) ||
    (i >= w && soil[i - w] === 0) ||
    (i + w < soil.length && soil[i + w] === 0)
  );
}

/** The air cells as a small image. Smoothing it up gives the tunnels soft, organic edges. */
function paintAir(r, nest) {
  const px = r.air.img.data;
  const n = nest.w * nest.h;
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    if (nest.soil[i] === 0) {
      const inChamber = nest.chamberId[i] > 0;
      const wet = nest.water[i];
      if (wet > 0.15) {
        px[j] = 44;
        px[j + 1] = 96;
        px[j + 2] = 142;
      } else if (inChamber) {
        px[j] = 58;
        px[j + 1] = 34;
        px[j + 2] = 20;
      } else {
        px[j] = 38;
        px[j + 1] = 24;
        px[j + 2] = 16;
      }
      px[j + 3] = 255;
    } else if (touchesAir(nest, i)) {
      // Soil touching air is drawn part dark. Tunnels are one cell wide in the sim, and this gives
      // them a believable width and an edge of shadow, as the eye expects of a hole in the earth.
      px[j] = 30;
      px[j + 1] = 19;
      px[j + 2] = 12;
      px[j + 3] = 130;
    } else if (nest.plan[i] > 0) {
      px[j] = 180;
      px[j + 1] = 140;
      px[j + 2] = 80;
      px[j + 3] = 34 + Math.min(1, nest.work[i]) * 150;
    } else {
      px[j + 3] = 0;
    }
  }
  r.air.ctx.putImageData(r.air.img, 0, 0);
}

const CHAMBER_GLOW = {
  [CH_QUEEN]: '255,190,110',
  [CH_NURSERY]: '255,206,150',
  [CH_STORE]: '240,190,110',
  [CH_FUNGUS]: '190,220,170',
  [CH_WASTE]: '140,120,90',
  [CH_GRAVE]: '150,150,170',
};

function renderNest(r, world) {
  const ctx = r.ctx;
  const colony = world.colonies[0];
  const nest = colony.nest;
  const cam = r.camN;
  const view = {
    z: cam.z,
    ox: r.width / 2 - cam.x * cam.z,
    oy: r.height / 2 - cam.y * cam.z,
    w: r.width,
    h: r.height,
    antScale: NEST_ANT_SCALE,
  };
  // Sky above ground, with the hour and the season in it.
  const light = lightAt(world.tick, r.lightBlend);
  const skyTop = view.oy - SKY_HEIGHT_CELLS * view.z;
  const g = ctx.createLinearGradient(0, skyTop, 0, view.oy);
  const sky = r.shownRain > 0.3 ? [110, 120, 130] : [132, 176, 214];
  const shadeSky = (k) =>
    `rgb(${(sky[0] * k + 16) | 0},${(sky[1] * k + 20) | 0},${(sky[2] * k + 42) | 0})`;
  g.addColorStop(0, shadeSky(0.25 + 0.7 * light));
  g.addColorStop(1, shadeSky(0.45 + 0.75 * light));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, r.width, view.oy + 1);
  // Grass line.
  ctx.fillStyle = '#4e6a35';
  ctx.fillRect(view.ox, view.oy - view.z * 0.7, nest.w * view.z, view.z * 1.1);
  if (nest.doorPlug > 0) {
    ctx.fillStyle = `rgba(104,76,50,${nest.doorPlug})`;
    for (const e of nest.entrances) {
      if (e.open) ctx.fillRect(view.ox + (e.nx % nest.w) * view.z, view.oy, view.z, view.z * 2);
    }
  }
  ctx.strokeStyle = '#5c7d3d';
  ctx.lineWidth = Math.max(1, view.z * 0.14);
  ctx.beginPath();
  for (let x = 0; x < nest.w; x += 0.33) {
    const sx = x * view.z + view.ox;
    if (sx < 0 || sx > r.width) continue;
    // Blade heights from a hash of the position. A plain sine here beats against the spacing.
    const roll = Math.sin(Math.floor(x * 3) * 12.9898) * 43758.5453;
    const blade = (roll - Math.floor(roll)) * view.z * 1.5 + view.z * 0.4;
    ctx.moveTo(sx, view.oy - view.z * 0.4);
    ctx.lineTo(
      sx + Math.sin(world.tick * 0.02 + x) * view.z * 0.2 * (1 + world.weather.windX),
      view.oy - blade,
    );
  }
  ctx.stroke();

  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(r.soil, view.ox, view.oy, nest.w * view.z, nest.h * view.z);

  if (r.frame % AIR_PERIOD_FRAMES === 0) paintAir(r, nest);
  ctx.drawImage(r.air.canvas, view.ox, view.oy, nest.w * view.z, nest.h * view.z);

  // Warm light in the rooms, which gives the glass-fronted ant farm look.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const c of nest.chambers) {
    if (c.state === 'collapsed' || c.type === CH_TUNNEL || !c.dug) continue;
    const cx = c.cx * view.z + view.ox;
    const cy = c.cy * view.z + view.oy;
    const rad = Math.max(c.rx, c.ry) * view.z * 1.25;
    const tint = CHAMBER_GLOW[c.type] ?? '220,170,120';
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    grad.addColorStop(0, `rgba(${tint},0.34)`);
    grad.addColorStop(1, `rgba(${tint},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, 6.3);
    ctx.fill();
  }
  ctx.restore();

  drawChamberContents(ctx, world, colony, nest, view);
  drawBrood(ctx, world, view);
  drawCorpses(ctx, world, view, 1);

  if (r.nestHeatmap !== 'none') {
    if (r.frame % HEAT_PERIOD_FRAMES === 0) paintNestHeatmap(r.nestHeat, nest, r.nestHeatmap);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(r.nestHeat.canvas, view.ox, view.oy, nest.w * view.z, nest.h * view.z);
    ctx.restore();
  }

  r.drawnAnts = drawAntLayer(ctx, world, 1, view, world.tick, r.selected);

  drawMarks(ctx, nest, view, r);
  if (!r.terrarium) {
    drawGhost(r, ctx, view);
    drawChamberLabels(ctx, nest, view, r);
  }

  // Night dims the sky, but the nest is its own place.
  ctx.fillStyle = `rgba(14,10,6,${0.1 + 0.08 * (1 - light)})`;
  ctx.fillRect(0, 0, r.width, r.height);
  const vg = ctx.createRadialGradient(
    r.width / 2,
    r.height / 2,
    Math.min(r.width, r.height) * 0.45,
    r.width / 2,
    r.height / 2,
    Math.max(r.width, r.height) * 0.72,
  );
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(8,4,2,0.55)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, r.width, r.height);
}

/** Stores look like stored food. The rooms show what the numbers mean. */
function drawChamberContents(ctx, world, colony, nest, view) {
  const z = view.z;
  const totalFood = colony.stores.dry + colony.stores.wet;
  const stores = nest.chambers.filter((c) => c.type === CH_STORE && c.state === 'ready');
  const waste = colony.waste;
  for (const c of nest.chambers) {
    if (c.state !== 'ready' || !c.cells.length) continue;
    let items = 0;
    let colour = null;
    if (c.type === CH_STORE) {
      items = Math.min(c.dug * 2, (totalFood / Math.max(1, stores.length)) * 0.5);
      colour = ['#d3a65e', '#c28a3d', '#e7c67f'];
    } else if (c.type === CH_FUNGUS) {
      items = Math.min(c.dug * 2, (colony.fungus.biomass + colony.fungus.substrate) * 2);
      colour = ['#d9d9c8', '#bcc4a4', '#eeeedc'];
    } else if (c.type === CH_WASTE) {
      items = Math.min(c.dug * 2, waste * 0.5);
      colour = ['#40362a', '#2f271e', '#54483a'];
    } else if (c.type === CH_GRAVE) {
      items = Math.min(c.dug, colony.stats.buried);
      colour = ['#2d241a', '#3a2f22', '#1d1610'];
    }
    if (!items) continue;
    // Items settle in the lower part of the room. Positions come from a hash, so they stay put.
    const count = Math.floor(items);
    for (let k = 0; k < count; k++) {
      const cell = c.cells[(k * 7919) % c.cells.length];
      if (nest.soil[cell] !== 0) continue;
      const x = (cell % nest.w) + 0.1 + ((k * 37) % 80) / 100;
      const y = Math.floor(cell / nest.w) + 0.2 + ((k * 91) % 60) / 100;
      if (y < c.cy - c.ry * 0.3) continue;
      ctx.fillStyle = colour[k % 3];
      ctx.beginPath();
      ctx.arc(x * z + view.ox, y * z + view.oy, Math.max(0.8, z * 0.17), 0, 6.3);
      ctx.fill();
    }
  }
}

function drawBrood(ctx, world, view) {
  const b = world.brood;
  const z = view.z;
  const size = Math.max(1, z * 0.22);
  const colours = { [EGG]: '#f8f4e6', [LARVA]: '#f1e2bd', [PUPA]: '#d8b88a' };
  for (const stage of [EGG, LARVA, PUPA]) {
    ctx.fillStyle = colours[stage];
    ctx.beginPath();
    for (let i = 0; i < b.top; i++) {
      if (!b.alive[i] || b.stage[i] !== stage || b.carried[i]) continue;
      const x = b.x[i] * z + view.ox;
      const y = b.y[i] * z + view.oy;
      if (x < -5 || y < -5 || x > view.w + 5 || y > view.h + 5) continue;
      const sx = stage === EGG ? size * 0.7 : stage === LARVA ? size * 1.15 : size * 1.5;
      ctx.moveTo(x + sx, y);
      ctx.ellipse(x, y, sx, sx * 0.62, i, 0, 6.3);
    }
    ctx.fill();
  }
}

function drawMarks(ctx, nest, view, r) {
  ctx.save();
  ctx.lineWidth = 1.5 * r.dpr;
  ctx.setLineDash([5 * r.dpr, 4 * r.dpr]);
  ctx.strokeStyle = 'rgba(160,240,190,0.9)';
  for (const m of nest.marks) {
    const x = m.x * view.z + view.ox;
    const y = m.y * view.z + view.oy;
    ctx.beginPath();
    if (m.kind === 'chamber') ctx.ellipse(x, y, 7 * view.z, 3 * view.z, 0, 0, 6.3);
    else if (m.kind === 'tunnel') {
      ctx.moveTo(x, y);
      ctx.lineTo(m.x1 * view.z + view.ox, m.y1 * view.z + view.oy);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x, view.oy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawChamberLabels(ctx, nest, view, r) {
  if (view.z < 5) return;
  ctx.save();
  ctx.font = `${Math.round(11 * r.dpr)}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  for (const c of nest.chambers) {
    if (c.type === CH_TUNNEL || !c.dug || c.state === 'collapsed') continue;
    const x = c.cx * view.z + view.ox;
    const y = (c.cy - c.ry - 1.2) * view.z + view.oy;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillText(CHAMBER_NAMES[c.type], x + r.dpr, y + r.dpr);
    ctx.fillStyle = 'rgba(255,238,205,0.85)';
    ctx.fillText(CHAMBER_NAMES[c.type], x, y);
  }
  ctx.restore();
}

export function renderFrame(r, world) {
  r.frame++;
  r.lightBlend = easeBlend(r.lightBlend, targetBlend(r.lightingMode, r.simDaysPerSecond));
  r.shownRain = shownWeather(r.shownRain ?? world.weather.rain, world.weather.rain, r.lightBlend);
  r.shownTemp = shownWeather(r.shownTemp ?? world.weather.temp, world.weather.temp, r.lightBlend);
  clampCamera(r, world);
  const A = world.ants;
  if (r.follow >= 0) {
    if (A.alive[r.follow]) {
      const layer = A.layer[r.follow];
      if (layer === 0) {
        r.camS.x += (A.x[r.follow] - r.camS.x) * 0.15;
        r.camS.y += (A.y[r.follow] - r.camS.y) * 0.15;
        if (r.view !== 'surface') r.view = 'surface';
      } else if (layer === 1) {
        r.camN.x += (A.x[r.follow] - r.camN.x) * 0.15;
        r.camN.y += (A.y[r.follow] - r.camN.y) * 0.15;
        if (r.view !== 'nest') r.view = 'nest';
      }
    } else {
      r.follow = -1;
    }
  }
  if (r.view === 'surface') renderSurface(r, world);
  else renderNest(r, world);
}
