// Where the colony digs. No plan exists anywhere in the colony. A digger with nothing to do looks
// at the most pressing unmet need it can sense, samples places nearby, and marks the best one.
// Others find the mark through the frontier map, and a nest that looks designed slowly appears.
import {
  CH_FUNGUS,
  CH_GRAVE,
  CH_GUARD,
  CH_HIBERNATE,
  CH_NURSERY,
  CH_QUEEN,
  CH_STORE,
  CH_TUNNEL,
  CH_WASTE,
  AUTUMN,
  SOIL_AIR,
  SOIL_HARDNESS,
  SOIL_STONE,
  SOIL_WET,
  SUMMER,
} from '../data/constants.js';
import { rand } from '../sim/rng.js';
import { seasonOf } from '../sim/time.js';
import { addChamber, chamberArea, hasChamber, openCell } from './nest.js';
import { openPlannedEntrance } from '../player/commands.js';

/** Items of each kind that one cell of the right chamber can comfortably hold. */
const BROOD_PER_CELL = 2.2;
const FOOD_PER_CELL = 2.5;
const ADULTS_PER_CELL = 1.6;
const WASTE_PER_CELL = 3;
const MIN_NEED = 0.75;
const MAX_DIG_NEED = 1;

/** Preferred depth for each chamber type. Stores near the surface are dry, nurseries warm. */
const IDEAL_DEPTH = {
  [CH_QUEEN]: 34,
  [CH_NURSERY]: 22,
  [CH_STORE]: 16,
  [CH_FUNGUS]: 40,
  [CH_WASTE]: 28,
  [CH_GRAVE]: 14,
  [CH_GUARD]: 6,
  [CH_HIBERNATE]: 62,
};

const CANDIDATES = 40;
const ROUTE_ATTEMPTS = 6;
const MAX_OPEN_SITES = 3;
/** If a marked spot is impossible (stone, say), the diggers try close by before giving up. */
const MARK_NUDGES = [
  [0, 0],
  [3, 0],
  [-3, 0],
  [0, 3],
  [0, -3],
  [5, 3],
  [-5, 3],
  [5, -3],
  [-5, -3],
];
const CHAMBER_MARGIN = 3;
const MAX_TUNNEL_LENGTH = 70;
const WATER_TABLE_AVOID = 80;
const TRAFFIC_BONUS = 0.02;
const TRAFFIC_BONUS_MAX = 8;

/** The colony's unmet needs by chamber type. Greater than 1 means overcrowded. */
export function chamberNeeds(world, colony) {
  const nest = colony.nest;
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  const brood = c.eggs + c.larvae + c.pupae;
  const food = colony.stores.dry + colony.stores.wet;
  const season = seasonOf(world.tick);
  const needs = {};

  const nursery = chamberArea(nest, CH_NURSERY);
  needs[CH_NURSERY] = nursery
    ? brood / (nursery * BROOD_PER_CELL)
    : brood > 3 && adults >= 8
      ? 1.5
      : 0;

  const store = chamberArea(nest, CH_STORE);
  needs[CH_STORE] = store ? food / (store * FOOD_PER_CELL) : food > 12 && adults >= 12 ? 1.2 : 0;

  const hibernate = chamberArea(nest, CH_HIBERNATE);
  const wantHib = season === SUMMER || season === AUTUMN;
  needs[CH_HIBERNATE] = hibernate
    ? wantHib
      ? adults / (hibernate * ADULTS_PER_CELL * 3)
      : 0
    : wantHib && adults > 20
      ? 1.1
      : 0;

  const waste = chamberArea(nest, CH_WASTE);
  needs[CH_WASTE] = waste ? colony.waste / (waste * WASTE_PER_CELL) : adults > 40 ? 0.9 : 0;

  needs[CH_GRAVE] = hasChamber(nest, CH_GRAVE) ? 0 : adults > 80 ? 0.8 : 0;
  needs[CH_GUARD] = hasChamber(nest, CH_GUARD) ? 0 : adults > 150 && colony.alarmEver ? 0.85 : 0;
  needs[CH_FUNGUS] = hasChamber(nest, CH_FUNGUS)
    ? 0
    : colony.substrateSeen > 8 && adults > 30
      ? 1
      : 0;

  // Adults need somewhere to be. An overcrowded nest pushes outward, into general rooms.
  let area = 0;
  for (const ch of nest.chambers) if (ch.state === 'ready') area += ch.dug;
  needs[CH_HIBERNATE] = Math.max(
    needs[CH_HIBERNATE],
    (adults / Math.max(1, area * ADULTS_PER_CELL * 4)) * 0.9,
  );
  return needs;
}

/** Writes colony.digNeed, the raw signal behind the digging stimulus. */
export function updateDigNeed(world, colony) {
  const needs = chamberNeeds(world, colony);
  let top = 0;
  for (const k in needs) if (needs[k] > top) top = needs[k];
  const open = colony.nest.sites.length;
  const marks = colony.nest.marks.length;
  colony.digNeed =
    Math.min(MAX_DIG_NEED, Math.max(0, top - 0.5)) + (open ? 0.5 : 0) + (marks ? 0.7 : 0);
  colony.chamberNeeds = needs;
}

function nearestAir(nest, x, y, radius) {
  const { w, h, soil } = nest;
  let best = -1;
  let bestD = Infinity;
  for (let cy = Math.max(0, y - radius); cy <= Math.min(h - 1, y + radius); cy++) {
    for (let cx = Math.max(0, x - radius); cx <= Math.min(w - 1, x + radius); cx++) {
      if (soil[cy * w + cx] !== SOIL_AIR) continue;
      const d = (cx - x) * (cx - x) + (cy - y) * (cy - y);
      if (d < bestD) {
        bestD = d;
        best = cy * w + cx;
      }
    }
  }
  return best;
}

/** Cells of a straight digging route. Returns null if it runs into stone or another chamber. */
function routeCells(nest, x0, y0, x1, y1, ownerId) {
  const { w, soil, plan, chamberId } = nest;
  const out = [];
  let x = x0;
  let y = y0;
  let guard = 0;
  while ((x !== x1 || y !== y1) && guard++ < 400) {
    if (Math.abs(y1 - y) >= Math.abs(x1 - x)) y += Math.sign(y1 - y);
    else x += Math.sign(x1 - x);
    const i = y * w + x;
    if (soil[i] === SOIL_STONE) return null;
    if (soil[i] === SOIL_AIR) continue;
    if (chamberId[i] > 0 && chamberId[i] !== ownerId) return null;
    if (plan[i] > 0 && plan[i] !== ownerId) return null;
    out.push(i);
  }
  return out;
}

function scoreSite(world, nest, type, cx, cy, rx, ry) {
  const { w, h, soil, plan } = nest;
  if (cx - rx < 3 || cx + rx >= w - 3 || cy - ry < 3 || cy + ry >= h - 3) return -Infinity;
  let hardness = 0;
  let cells = 0;
  for (let y = cy - ry - CHAMBER_MARGIN; y <= cy + ry + CHAMBER_MARGIN; y++) {
    for (let x = cx - rx - CHAMBER_MARGIN; x <= cx + rx + CHAMBER_MARGIN; x++) {
      const i = y * w + x;
      const dx = (x - cx) / (rx + CHAMBER_MARGIN);
      const dy = (y - cy) / (ry + CHAMBER_MARGIN);
      if (dx * dx + dy * dy > 1) continue;
      if (plan[i] > 0 || soil[i] === SOIL_AIR) return -Infinity;
      const ex = (x - cx) / rx;
      const ey = (y - cy) / ry;
      if (ex * ex + ey * ey > 1) continue;
      if (soil[i] === SOIL_STONE || soil[i] === SOIL_WET) return -Infinity;
      hardness += SOIL_HARDNESS[soil[i]];
      cells++;
    }
  }
  const air = nearestAir(nest, cx, cy, 34);
  if (air < 0) return -Infinity;
  const ax = air % w;
  const ay = Math.floor(air / w);
  const run = Math.abs(ax - cx) + Math.abs(ay - cy);
  if (run > MAX_TUNNEL_LENGTH) return -Infinity;
  const ideal = IDEAL_DEPTH[type] ?? 25;
  let score = -Math.abs(cy - ideal) * 0.9;
  score -= (hardness / Math.max(1, cells)) * 5;
  score -= run * 0.4;
  // Ants extend what they already use: a room beside a busy tunnel is cheap to reach and to serve.
  score += Math.min(TRAFFIC_BONUS_MAX, nest.traffic[air] * TRAFFIC_BONUS);
  if (cy > WATER_TABLE_AVOID) score -= 30;
  if (type === CH_WASTE || type === CH_GRAVE) {
    // Keep the dead and the dirty away from the brood.
    const nursery = nest.chambers.find((c) => c.type === CH_NURSERY);
    if (nursery) score += Math.min(30, Math.abs(cx - nursery.cx)) * 0.5;
  }
  score += rand(world.rng) * 9;
  return score;
}

function chamberSize(world, colony, type) {
  const adults = colony.counts.workers + colony.counts.soldiers;
  const scale = Math.min(2.2, 1 + adults / 900);
  const baseRx = type === CH_GUARD ? 4 : type === CH_HIBERNATE ? 9 : 7;
  const baseRy = type === CH_GUARD ? 2 : 3;
  const rx = Math.round(baseRx * scale + rand(world.rng) * 2);
  return { rx, ry: Math.round(baseRy * Math.sqrt(scale)) + (rand(world.rng) < 0.5 ? 1 : 0) };
}

/** Commits a chamber plan: tunnel from the nearest air, then an ellipse of cells to clear. */
function planChamber(world, colony, type, cx, cy, rx, ry, fromMark) {
  const nest = colony.nest;
  const { w, h, soil, plan } = nest;
  const air = nearestAir(nest, cx, cy, 40);
  if (air < 0) return null;
  const chamber = addChamber(nest, type, cx, cy, rx, ry);
  const route = routeCells(nest, air % w, Math.floor(air / w), cx, cy, chamber.id);
  if (!route) {
    nest.chambers.pop();
    return null;
  }
  const site = { chamberId: chamber.id, remaining: 0 };
  const ellipse = [];
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const i = y * w + x;
      if (soil[i] === SOIL_STONE || soil[i] === SOIL_AIR) continue;
      ellipse.push(i);
    }
  }
  for (const i of route) {
    if (plan[i] === 0) {
      plan[i] = chamber.id;
      site.remaining++;
    }
  }
  for (const i of ellipse) {
    if (plan[i] === 0) {
      plan[i] = chamber.id;
      site.remaining++;
    }
    chamber.cells.push(i);
  }
  chamber.createdAt = world.tick;
  chamber.fromMark = fromMark;
  nest.sites.push(site);
  nest.dirty = true;
  world.chronicleEvents.push({
    type: 'chamberPlanned',
    chamberType: type,
    x: cx,
    y: cy,
    fromMark,
    tick: world.tick,
  });
  return chamber;
}

/** Marks a straight tunnel for digging. Used for player tunnels and ventilation shafts. */
export function planTunnel(world, colony, x0, y0, x1, y1, isVent) {
  const nest = colony.nest;
  const chamber = addChamber(nest, CH_TUNNEL, x1, y1, 1, 1);
  const start = nearestAir(nest, x0, y0, 40);
  if (start < 0) {
    nest.chambers.pop();
    return null;
  }
  const route = routeCells(nest, start % nest.w, Math.floor(start / nest.w), x1, y1, chamber.id);
  if (!route || !route.length) {
    nest.chambers.pop();
    return null;
  }
  const site = { chamberId: chamber.id, remaining: 0 };
  for (const i of route) {
    if (nest.plan[i] === 0) {
      nest.plan[i] = chamber.id;
      site.remaining++;
    }
  }
  chamber.createdAt = world.tick;
  chamber.fromMark = true;
  chamber.isVent = isVent;
  nest.sites.push(site);
  nest.dirty = true;
  return chamber;
}

function processMark(world, colony) {
  const nest = colony.nest;
  const mark = nest.marks.shift();
  if (!mark) return false;
  if (mark.kind === 'chamber') {
    const { rx, ry } = chamberSize(world, colony, mark.type);
    for (const [dx, dy] of MARK_NUDGES) {
      if (scoreSite(world, nest, mark.type, mark.x + dx, mark.y + dy, rx, ry) === -Infinity)
        continue;
      if (planChamber(world, colony, mark.type, mark.x + dx, mark.y + dy, rx, ry, true))
        return true;
    }
    world.chronicleEvents.push({ type: 'markFailed', chamberType: mark.type, tick: world.tick });
    return false;
  }
  if (mark.kind === 'tunnel')
    return !!planTunnel(world, colony, mark.x, mark.y, mark.x1, mark.y1, false);
  if (mark.kind === 'vent') return !!planTunnel(world, colony, mark.x, mark.y, mark.x, 0, true);
  return false;
}

/**
 * Called by a digger that found no open work. It considers the player's marks first, since those
 * are chemical suggestions on the ground, then the colony's own most pressing need.
 */
export function proposeSite(world, colony) {
  const nest = colony.nest;
  if (nest.marks.length && processMark(world, colony)) return true;
  if (nest.sites.length >= MAX_OPEN_SITES) return false;
  const needs = colony.chamberNeeds ?? chamberNeeds(world, colony);
  let type = -1;
  let top = MIN_NEED;
  const underway = new Set(
    nest.sites.map((s) => nest.chambers.find((c) => c.id === s.chamberId)?.type),
  );
  for (const k in needs) {
    if (needs[k] > top && !underway.has(Number(k))) {
      top = needs[k];
      type = Number(k);
    }
  }
  if (type < 0) return false;
  const { rx, ry } = chamberSize(world, colony, type);
  const scored = [];
  for (let n = 0; n < CANDIDATES; n++) {
    const cx = Math.floor(rand(world.rng) * (nest.w - 8)) + 4;
    const cy = Math.floor(rand(world.rng) * (nest.h - 8)) + 4;
    const score = scoreSite(world, nest, type, cx, cy, rx, ry);
    if (score !== -Infinity) scored.push({ score, cx, cy });
  }
  scored.sort((a, b) => b.score - a.score || a.cy - b.cy || a.cx - b.cx);
  // The best site may have no clear route to it, so fall back on the next few.
  for (const s of scored.slice(0, ROUTE_ATTEMPTS)) {
    if (planChamber(world, colony, type, s.cx, s.cy, rx, ry, false)) return true;
  }
  return false;
}

/** Bookkeeping after a planned cell has been opened. */
export function onCellDug(world, colony, i) {
  const nest = colony.nest;
  const id = nest.plan[i];
  nest.plan[i] = 0;
  openCell(nest, i);
  const chamber = nest.chambers.find((c) => c.id === id);
  if (!chamber) return;
  const site = nest.sites.find((s) => s.chamberId === id);
  if (chamber.type !== CH_TUNNEL) {
    const dx = (i % nest.w) - chamber.cx;
    const dy = Math.floor(i / nest.w) - chamber.cy;
    const ex = dx / chamber.rx;
    const ey = dy / chamber.ry;
    if (ex * ex + ey * ey <= 1) {
      nest.chamberId[i] = id;
      chamber.dug++;
    }
    if (chamber.state === 'digging' && chamber.dug >= chamber.cells.length * 0.7) {
      chamber.state = 'ready';
      chamber.readyAt = world.tick;
      world.chronicleEvents.push({
        type: 'chamberReady',
        chamberType: chamber.type,
        x: chamber.cx,
        y: chamber.cy,
        fromMark: chamber.fromMark,
        tick: world.tick,
      });
    }
  }
  if (site) {
    site.remaining--;
    if (site.remaining <= 0) {
      nest.sites.splice(nest.sites.indexOf(site), 1);
      if (chamber.newEntrance) openPlannedEntrance(world, colony, chamber);
      if (chamber.isVent && !chamber.done) {
        chamber.done = true;
        nest.vents.push({ x: chamber.cx, tick: world.tick });
      }
      if (chamber.type === CH_TUNNEL) chamber.state = 'ready';
    }
  }
}

/** Abandons a site whose cells can no longer be reached, so diggers do not wait for it forever. */
export function cancelSite(nest, chamberId) {
  nest.plan.forEach((v, i) => {
    if (v === chamberId) nest.plan[i] = 0;
  });
  const k = nest.sites.findIndex((s) => s.chamberId === chamberId);
  if (k >= 0) nest.sites.splice(k, 1);
  nest.dirty = true;
}
