// How knowledge of food moves through a colony. A forager coming home reports how good its trip was
// to whoever it touches. An ant setting out compares what it hears with what it remembers. This is
// the information side of trophallaxis and antennation, and works like the recruitment studied by
// Seeley in honey bees and by Detrain and Deneubourg in ants. Sampling one recent report per
// departure stands in for meeting one returning forager: nothing here reads a colony-wide "best".
import { BLOCK_SOLID, BRUSH_FOLLOWING, BRUSH_NONE } from '../data/constants.js';
import { rand } from '../sim/rng.js';
import { angleDiff, lineClear, senseAlong } from './move.js';

const REPORT_SLOTS = 16;
/** A report older than this is stale. The source may be gone, and word should die with it. */
const REPORT_LIFETIME = 900;
/** Fixed cost of a trip in ticks: handling at both ends, so that very short trips do not dominate. */
const TRIP_OVERHEAD = 20;
/** How much better a report must sound before an ant gives up a site it knows for itself. */
const SWITCH_MARGIN = 1.15;
/** Most ants heed what they hear on most departures, but not every time. */
const HEED_CHANCE = 0.7;
const DOOR_RING = 8;
const DOOR_DIRECTIONS = 12;
const DOOR_WEIGHTS = new Float64Array(DOOR_DIRECTIONS);
const DOOR_NO_TRAIL = 0.05;
/** A few restless ants ignore trail and memory. They are how anything new is ever found. */
const EXPLORE_CHANCE = 0.06;
const MEMORY_LEAN = 0.3;
const PAINT_CURIOSITY = 0.3;
const PAINT_NOTICED = 0.5;

/** Called when a laden forager reaches home. The value is food per tick spent, as the ant saw it. */
export function reportSite(world, i, colony) {
  const A = world.ants;
  const value = A.loadQ[i] / (A.tripLen[i] + TRIP_OVERHEAD);
  A.memV[i] = value;
  // Straight-line distance against what was actually walked. The charts panel plots this.
  colony.dayDirect =
    (colony.dayDirect ?? 0) + Math.hypot(A.memX[i] - A.homeX[i], A.memY[i] - A.homeY[i]);
  colony.dayWalked += A.tripLen[i];
  const entry = { x: A.memX[i], y: A.memY[i], q: A.memQ[i], v: value, t: world.tick };
  if (colony.reports.length < REPORT_SLOTS) colony.reports.push(entry);
  else colony.reports[colony.reportAt] = entry;
  colony.reportAt = (colony.reportAt + 1) % REPORT_SLOTS;
}

function listenForNews(world, i, colony) {
  const A = world.ants;
  const reports = colony.reports;
  if (!reports || !reports.length || rand(world.rng) >= HEED_CHANCE) return;
  const r = reports[Math.floor(rand(world.rng) * reports.length)];
  if (world.tick - r.t > REPORT_LIFETIME) return;
  const own = A.memQ[i] > 0 ? A.memV[i] : 0;
  if (r.v <= own * SWITCH_MARGIN) return;
  A.memX[i] = r.x;
  A.memY[i] = r.y;
  A.memQ[i] = r.q;
  A.memV[i] = r.v;
  colony.stats.recruited = (colony.stats.recruited ?? 0) + 1;
}

/** Reads a scent all round the door. Returns a heading chosen by the Deneubourg rule, or null. */
function headingFromScent(world, i, field, minimum) {
  const A = world.ants;
  const s = world.surface;
  const k = world.params.senseK;
  let total = 0;
  let scent = 0;
  for (let d = 0; d < DOOR_DIRECTIONS; d++) {
    const a = (d / DOOR_DIRECTIONS) * 2 * Math.PI;
    const c = senseAlong(field, s.block, s.w, s.h, A.x[i], A.y[i], a, DOOR_RING);
    scent += c;
    DOOR_WEIGHTS[d] = (k + c) * (k + c);
    total += DOOR_WEIGHTS[d];
  }
  if (scent < minimum) return null;
  let t = rand(world.rng) * total;
  let pick = 0;
  for (; pick < DOOR_DIRECTIONS - 1; pick++) {
    t -= DOOR_WEIGHTS[pick];
    if (t <= 0) break;
  }
  return (pick / DOOR_DIRECTIONS) * 2 * Math.PI;
}

/**
 * Paint near the door draws curious ants away from what they know. Each one that finds nothing
 * lowers the colony's trust in paint (see forager.js), so a trail that leads nowhere is soon
 * ignored, and one that leads to food is believed. This is the soft control the brush promises.
 */
function curiousAboutPaint(world, i, colony) {
  if (colony.id !== 0 || rand(world.rng) >= PAINT_CURIOSITY * (colony.brushTrust ?? 1))
    return false;
  const heading = headingFromScent(world, i, world.fields.attract.a, PAINT_NOTICED);
  if (heading === null) return false;
  world.ants.h[i] = heading;
  world.ants.memQ[i] = 0;
  world.ants.brush[i] = BRUSH_FOLLOWING;
  return true;
}

/** The moment a forager leaves: what does it know, what has it heard, and which way does it go? */
export function chooseDeparture(world, i, colony) {
  const A = world.ants;
  A.brush[i] = BRUSH_NONE;
  if (rand(world.rng) < EXPLORE_CHANCE * A.noise[i]) {
    // It has to let go of what it knows, or memory turns it straight back to the old site.
    A.memQ[i] = 0;
    A.h[i] = rand(world.rng) * 2 * Math.PI;
    return;
  }
  if (curiousAboutPaint(world, i, colony)) return;
  listenForNews(world, i, colony);
  const x = A.x[i];
  const y = A.y[i];
  if (A.memQ[i] > 0 && lineClear(world.surface, x, y, A.memX[i], A.memY[i], BLOCK_SOLID)) {
    A.h[i] = Math.atan2(A.memY[i] - y, A.memX[i] - x);
    return;
  }
  A.h[i] =
    headingFromScent(world, i, colony.fields.food.a, DOOR_NO_TRAIL) ??
    rand(world.rng) * 2 * Math.PI;
  // A site in mind with no straight way there: lean towards it, and let the trail do the rest.
  if (A.memQ[i] > 0) {
    A.h[i] += angleDiff(Math.atan2(A.memY[i] - y, A.memX[i] - x), A.h[i]) * MEMORY_LEAN;
  }
}
