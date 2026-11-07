// Draws all ants in one layer, picking a level of detail by zoom and by how many are on screen.
import { QUEEN, S_FIGHT, S_RAID, L_NONE, S_NUPTIAL } from '../data/constants.js';
import { SPECIES } from '../data/species.js';
import { drawAnt, LOD_BODY, LOD_DOT } from './antdraw.js';

/**
 * How much care each ant gets depends on how many are on screen as well as on zoom. Full ants with
 * legs cost about 20 microseconds each in software, bodies about 3, dashes less than 1, rectangles
 * less still. See PERFORMANCE.md.
 */
const MAX_DETAILED = 700;
const MAX_BODIES = 3000;
const MAX_DASHES = 8000;
const LADEN_COLOUR = '#e8c56a';
const FIGHT_COLOUR = '#e0523a';
const QUEEN_RING = 'rgba(255,220,130,0.55)';

const buckets = {
  capacity: 0,
  normal: [],
  laden: null,
  fight: null,
  ladenCount: 0,
  fightCount: 0,
};

function ensureBuckets(n, colonies) {
  if (buckets.capacity < n) {
    buckets.capacity = n;
    buckets.laden = new Int32Array(n);
    buckets.fight = new Int32Array(n);
    buckets.normal = [];
  }
  while (buckets.normal.length < colonies) buckets.normal.push(new Int32Array(buckets.capacity));
}

/** Colour of a colony's ants. A pale ant needs the sun on it to be seen, so it stays dark enough. */
function colonyColour(world, id) {
  const colony = world.colonies[id];
  return colony ? (SPECIES[colony.speciesId]?.colour ?? '#2a1a12') : '#2a1a12';
}

/**
 * Screen-space draw. `toX` and `toY` convert world cells to screen pixels and `cull` is a margin.
 * Returns how many ants were drawn.
 */
export function drawAntLayer(ctx, world, layer, view, tick, selected) {
  const A = world.ants;
  const { z, ox, oy, w, h } = view;
  const colonies = world.colonies.length;
  ensureBuckets(A.capacity, colonies);
  const counts = new Int32Array(colonies);
  let ladenCount = 0;
  let fightCount = 0;
  let visible = 0;
  const margin = 4 * z;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.layer[i] !== layer) continue;
    const sx = A.x[i] * z + ox;
    const sy = A.y[i] * z + oy;
    if (sx < -margin || sy < -margin || sx > w + margin || sy > h + margin) continue;
    visible++;
    const state = A.state[i];
    if (state === S_FIGHT || state === S_RAID) buckets.fight[fightCount++] = i;
    else if (A.loadType[i] !== L_NONE) buckets.laden[ladenCount++] = i;
    else buckets.normal[A.colony[i]][counts[A.colony[i]]++] = i;
  }

  // Ants are drawn a little smaller in the nest, where the tunnels would otherwise be too narrow.
  const az = z * (view.antScale ?? 1);
  const useDetail = z >= LOD_BODY && visible <= MAX_DETAILED;
  const useBody = !useDetail && z >= LOD_DOT && visible <= MAX_BODIES;
  if (useDetail) {
    for (let c = 0; c < colonies; c++) {
      const base = colonyColour(world, c);
      const list = buckets.normal[c];
      for (let k = 0; k < counts[c]; k++) {
        const i = list[k];
        drawAnt(ctx, A, i, A.x[i] * z + ox, A.y[i] * z + oy, az, base, tick);
      }
    }
    for (let k = 0; k < ladenCount; k++) {
      const i = buckets.laden[k];
      drawAnt(
        ctx,
        A,
        i,
        A.x[i] * z + ox,
        A.y[i] * z + oy,
        az,
        colonyColour(world, A.colony[i]),
        tick,
      );
    }
    for (let k = 0; k < fightCount; k++) {
      const i = buckets.fight[k];
      drawAnt(
        ctx,
        A,
        i,
        A.x[i] * z + ox,
        A.y[i] * z + oy,
        az,
        colonyColour(world, A.colony[i]),
        tick,
      );
    }
  } else if (useBody) {
    const body = az * 0.32;
    const drawGroup = (list, n, colour) => {
      if (!n) return;
      ctx.fillStyle = colour;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const i = list[k];
        const px = A.x[i] * z + ox;
        const py = A.y[i] * z + oy;
        const s = body * A.size[i];
        const c = Math.cos(A.h[i]);
        const d = Math.sin(A.h[i]);
        ctx.moveTo(px - c * s * 1.2 + s * 0.9, py - d * s * 1.2);
        ctx.ellipse(px - c * s * 1.2, py - d * s * 1.2, s * 0.9, s * 0.62, A.h[i], 0, 6.3);
        ctx.moveTo(px + c * s * 0.9 + s * 0.5, py + d * s * 0.9);
        ctx.ellipse(px + c * s * 0.9, py + d * s * 0.9, s * 0.52, s * 0.42, A.h[i], 0, 6.3);
        ctx.moveTo(px + s * 0.6, py);
        ctx.ellipse(px, py, s * 0.6, s * 0.34, A.h[i], 0, 6.3);
      }
      ctx.fill();
    };
    for (let c = 0; c < colonies; c++)
      drawGroup(buckets.normal[c], counts[c], colonyColour(world, c));
    drawGroup(buckets.laden, ladenCount, LADEN_COLOUR);
    drawGroup(buckets.fight, fightCount, FIGHT_COLOUR);
  } else {
    // Zoomed out: flowing dashes along each ant's heading. Traffic reads as streams of colour.
    // Past a point even dashes cost too much, and at that density nobody can see which way one ant
    // is facing anyway. Plain rectangles are several times cheaper to fill than lines are to stroke.
    const crowded = visible > MAX_DASHES;
    const dot = Math.max(1, z * 0.6);
    const len = Math.max(1, z * 0.9);
    const width = Math.max(1, z * 0.5);
    const stroke = (list, n, colour) => {
      if (!n) return;
      if (crowded) {
        ctx.fillStyle = colour;
        for (let k = 0; k < n; k++) {
          const i = list[k];
          ctx.fillRect(A.x[i] * z + ox, A.y[i] * z + oy, dot, dot);
        }
        return;
      }
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (let k = 0; k < n; k++) {
        const i = list[k];
        const px = A.x[i] * z + ox;
        const py = A.y[i] * z + oy;
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(A.h[i]) * len, py + Math.sin(A.h[i]) * len);
      }
      ctx.stroke();
    };
    for (let c = 0; c < colonies; c++) stroke(buckets.normal[c], counts[c], colonyColour(world, c));
    stroke(buckets.laden, ladenCount, LADEN_COLOUR);
    stroke(buckets.fight, fightCount, FIGHT_COLOUR);
  }

  // Queens and flyers are always worth finding.
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i] || A.layer[i] !== layer) continue;
    if (A.caste[i] === QUEEN || A.state[i] === S_NUPTIAL) {
      const px = A.x[i] * z + ox;
      const py = A.y[i] * z + oy;
      if (!useDetail && !useBody) {
        ctx.fillStyle = '#2a1a12';
        ctx.fillRect(px - z, py - z, z * 2, z * 2);
      }
      ctx.strokeStyle = QUEEN_RING;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(5, z * 1.6), 0, 6.3);
      ctx.stroke();
    }
  }

  if (selected >= 0 && A.alive[selected] && A.layer[selected] === layer) {
    const px = A.x[selected] * z + ox;
    const py = A.y[selected] * z + oy;
    ctx.strokeStyle = '#fff4c4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(7, z * 1.4), 0, 6.3);
    ctx.stroke();
  }
  return visible;
}
