// Heatmaps and the subtle always-on overlays: scent, water, mound. They are small images, drawn
// scaled up with smoothing, which is much cheaper than drawing cells.

/** The player's own marks: attractant, and repellent or no-go. */
export const PAINT_COLOUR = [140, 255, 200];
export const REPEL_COLOUR = [190, 120, 255];

export const HEATMAPS = {
  none: { label: 'Off' },
  food: {
    label: 'Food trail',
    ramp: [255, 190, 60],
    read: (w) => w.colonies[0].fields.food.a,
    max: 18,
  },
  home: {
    label: 'Home trail',
    ramp: [90, 170, 255],
    read: (w) => w.colonies[0].fields.home.a,
    max: 18,
  },
  alarm: { label: 'Alarm', ramp: [255, 70, 50], read: (w) => w.fields.alarm.a, max: 14 },
  recruit: {
    label: 'Recruitment',
    ramp: [255, 120, 220],
    read: (w) => w.colonies[0].fields.recruit.a,
    max: 14,
  },
  danger: { label: 'Danger', ramp: [210, 60, 160], read: (w) => w.fields.danger.a, max: 14 },
  death: { label: 'Death scent', ramp: [180, 200, 150], read: (w) => w.fields.death.a, max: 14 },
  territory: {
    label: 'Territory',
    ramp: [120, 240, 170],
    read: (w) => w.colonies[0].fields.identity.a,
    max: 6,
  },
  brush: { label: 'Your brush', ramp: PAINT_COLOUR, read: (w) => w.fields.attract.a, max: 12 },
  traffic: { label: 'Ant traffic', ramp: [255, 245, 170], traffic: true, max: 6 },
  foodmap: { label: 'Food on the ground', ramp: [120, 220, 80], foodmap: true, max: 40 },
  height: {
    label: 'Ground height',
    ramp: [215, 195, 255],
    read: (w) => w.surface.elevation,
    max: 0.75,
  },
};

export const NEST_HEATMAPS = {
  none: { label: 'Off' },
  temperature: {
    label: 'Temperature',
    nest: 'temp',
    low: [50, 90, 220],
    high: [240, 80, 50],
    min: 0,
    max: 32,
  },
  humidity: {
    label: 'Humidity',
    nest: 'hum',
    low: [190, 150, 90],
    high: [60, 150, 240],
    min: 0,
    max: 1,
  },
  moisture: {
    label: 'Soil moisture',
    nest: 'moist',
    low: [170, 130, 80],
    high: [40, 110, 210],
    min: 0,
    max: 1,
  },
  traffic: {
    label: 'Traffic',
    nest: 'traffic',
    low: [40, 30, 20],
    high: [255, 240, 150],
    min: 0,
    max: 60,
  },
  queen: { label: 'Queen scent', field: 'queen', ramp: [250, 230, 120], max: 14 },
  brood: { label: 'Brood scent', field: 'brood', ramp: [250, 180, 170], max: 14 },
};

const TRAIL_MAX_ALPHA = 105;
/** The player's paint shows wherever ants could still follow it (see PAINT_FOLLOW_MIN). */
const BRUSH_SHOWN_FROM = 0.2;
const BRUSH_BASE_ALPHA = 18;
const BRUSH_ALPHA_PER_UNIT = 14;
const BRUSH_MAX_ALPHA = 120;

export function makeOverlay(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx, img: ctx.createImageData(w, h) };
}

export function paintSurfaceHeatmap(overlay, world, name) {
  const def = HEATMAPS[name];
  const px = overlay.img.data;
  const s = world.surface;
  const n = s.w * s.h;
  px.fill(0);
  if (!def || name === 'none') {
    overlay.ctx.putImageData(overlay.img, 0, 0);
    return;
  }
  let data = null;
  if (def.traffic) {
    data = new Float32Array(n);
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === 0 && A.colony[i] === 0)
        data[(A.y[i] | 0) * s.w + (A.x[i] | 0)] += 1;
    }
  } else if (def.foodmap) {
    data = new Float32Array(n);
    for (const r of world.resources) {
      const reach = r.radius + 4;
      for (let y = Math.max(0, Math.floor(r.y - reach)); y <= Math.min(s.h - 1, r.y + reach); y++) {
        for (
          let x = Math.max(0, Math.floor(r.x - reach));
          x <= Math.min(s.w - 1, r.x + reach);
          x++
        ) {
          data[y * s.w + x] += r.amount;
        }
      }
    }
  } else {
    data = def.read(world);
  }
  const [r, g, b] = def.ramp;
  const k = 255 / def.max;
  for (let i = 0; i < n; i++) {
    const v = data[i];
    if (v <= 0.02) continue;
    const j = i * 4;
    px[j] = r;
    px[j + 1] = g;
    px[j + 2] = b;
    const a = 30 + v * k;
    px[j + 3] = a > 215 ? 215 : a;
  }
  overlay.ctx.putImageData(overlay.img, 0, 0);
}

function brushPixel(px, j, colour, v) {
  px[j] = colour[0];
  px[j + 1] = colour[1];
  px[j + 2] = colour[2];
  const a = BRUSH_BASE_ALPHA + v * BRUSH_ALPHA_PER_UNIT;
  px[j + 3] = a > BRUSH_MAX_ALPHA ? BRUSH_MAX_ALPHA : a;
}

/**
 * Water, mounds, the player's paint and a whisper of food trail, always shown. Paint is shown
 * without a heatmap because a stroke that leaves no mark looks like a tool that did nothing.
 */
export function paintGroundOverlay(overlay, world) {
  const px = overlay.img.data;
  const s = world.surface;
  const food = world.colonies[0].fields.food.a;
  const paint = world.fields.attract.a;
  const repel = world.fields.repel.a;
  const n = s.w * s.h;
  for (let i = 0; i < n; i++) {
    const j = i * 4;
    if (s.water[i] > 0) {
      const bridged = s.bridge[i] !== -1;
      px[j] = bridged ? 120 : 74;
      px[j + 1] = bridged ? 100 : 118;
      px[j + 2] = bridged ? 70 : 150;
      px[j + 3] = bridged ? 180 : 190;
    } else if (s.mound[i] > 0) {
      const m = s.mound[i];
      px[j] = 96;
      px[j + 1] = 70;
      px[j + 2] = 44;
      px[j + 3] = Math.min(230, 70 + m * 18);
    } else if (repel[i] > BRUSH_SHOWN_FROM) {
      brushPixel(px, j, REPEL_COLOUR, repel[i]);
    } else if (paint[i] > BRUSH_SHOWN_FROM) {
      brushPixel(px, j, PAINT_COLOUR, paint[i]);
    } else {
      const f = food[i];
      if (f > 0.15) {
        px[j] = 235;
        px[j + 1] = 200;
        px[j + 2] = 130;
        // Faint where one ant passed, plain where hundreds did: the trail network should read as
        // shapes when zoomed out, without a heatmap.
        const a = 12 + f * 7;
        px[j + 3] = a > TRAIL_MAX_ALPHA ? TRAIL_MAX_ALPHA : a;
      } else {
        px[j + 3] = 0;
      }
    }
  }
  overlay.ctx.putImageData(overlay.img, 0, 0);
}

export function paintNestHeatmap(overlay, nest, name) {
  const def = NEST_HEATMAPS[name];
  const px = overlay.img.data;
  px.fill(0);
  if (!def || name === 'none') {
    overlay.ctx.putImageData(overlay.img, 0, 0);
    return;
  }
  const n = nest.w * nest.h;
  if (def.field) {
    const data = nest.fields[def.field].a;
    const [r, g, b] = def.ramp;
    for (let i = 0; i < n; i++) {
      const v = data[i];
      if (v <= 0.02) continue;
      const j = i * 4;
      px[j] = r;
      px[j + 1] = g;
      px[j + 2] = b;
      px[j + 3] = Math.min(230, 40 + (v / def.max) * 255);
    }
  } else {
    const data = nest[def.nest];
    for (let i = 0; i < n; i++) {
      const t = Math.max(0, Math.min(1, (data[i] - def.min) / (def.max - def.min)));
      const j = i * 4;
      px[j] = def.low[0] + (def.high[0] - def.low[0]) * t;
      px[j + 1] = def.low[1] + (def.high[1] - def.low[1]) * t;
      px[j + 2] = def.low[2] + (def.high[2] - def.low[2]) * t;
      px[j + 3] = nest.soil[i] === 0 ? 210 : 110;
    }
  }
  overlay.ctx.putImageData(overlay.img, 0, 0);
}
