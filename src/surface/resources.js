// Food lying in the world. Ants only ever take from here, and the world's own ledger tracks
// every unit that appears or decays, so nothing can arrive in the nest from nowhere.
import { FOOD_TYPES } from '../data/food.js';
import { TICKS_PER_DAY } from '../data/constants.js';

/** How far beyond its edge a resource can be smelled, in cells. */
const SMELL_MARGIN = 7;

export function addResource(world, kind, x, y, amount, extra = {}) {
  const type = FOOD_TYPES[kind];
  const r = {
    id: world.nextResourceId++,
    kind,
    x,
    y,
    amount,
    max: amount,
    quality: type.quality,
    load: type.load,
    radius: extra.radius ?? type.radius,
    carry: type.carry,
    spoil: type.spoil,
    regen: extra.regen ?? type.regen,
    minCarriers: type.minCarriers ?? 0,
    carriers: 0,
    moved: 0,
    visits: 0,
    lastVisit: -1,
    bornAt: world.tick,
    discoveredBy: 0,
    herd: extra.herd ?? 0,
    tended: 0,
    placed: extra.placed ?? false,
  };
  world.resources.push(r);
  world.foodWorld.created += amount;
  world.cache.resDirty = true;
  return r;
}

/** Rebuild the cell lookup. A cell holds index + 1 of a resource, or 0. */
export function refreshResourceGrid(world) {
  const { surface, resources, cache } = world;
  const { w, h } = surface;
  if (!cache.resAt) {
    cache.resAt = new Int32Array(w * h);
    cache.resHalo = new Int32Array(w * h);
  }
  cache.resAt.fill(0);
  cache.resHalo.fill(0);
  for (let k = 0; k < resources.length; k++) {
    const r = resources[k];
    const reach = r.radius + SMELL_MARGIN;
    const x0 = Math.max(0, Math.floor(r.x - reach));
    const x1 = Math.min(w - 1, Math.ceil(r.x + reach));
    const y0 = Math.max(0, Math.floor(r.y - reach));
    const y1 = Math.min(h - 1, Math.ceil(r.y + reach));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - r.x;
        const dy = y + 0.5 - r.y;
        const d2 = dx * dx + dy * dy;
        if (d2 <= reach * reach) cache.resHalo[y * w + x] = k + 1;
        if (d2 <= r.radius * r.radius) cache.resAt[y * w + x] = k + 1;
      }
    }
  }
  cache.resDirty = false;
}

/** Takes up to `want` from a resource. Returns what was actually taken. */
export function takeFromResource(world, r, want) {
  const got = Math.min(want, r.amount);
  r.amount -= got;
  r.visits++;
  r.lastVisit = world.tick;
  world.foodWorld.harvested += got;
  return got;
}

/** Daily-ish upkeep: spoilage, regrowth and removal of what is finished. */
export function stepResources(world) {
  if (world.tick % 30 !== 0) return;
  const dt = 30 / TICKS_PER_DAY;
  const list = world.resources;
  let write = 0;
  for (let k = 0; k < list.length; k++) {
    const r = list[k];
    if (r.spoil > 0) {
      const lost = r.amount * r.spoil * dt;
      r.amount -= lost;
      world.foodWorld.decayed += lost;
    }
    if (r.regen > 0 && r.amount < r.max) {
      const gain = Math.min(r.regen * dt, r.max - r.amount);
      r.amount += gain;
      world.foodWorld.created += gain;
    }
    if (r.amount < 0.02 && r.regen === 0) {
      world.foodWorld.decayed += r.amount;
      world.chronicleEvents.push({
        type: 'sourceGone',
        kind: r.kind,
        x: r.x,
        y: r.y,
        visits: r.visits,
        id: r.id,
        tick: world.tick,
      });
      world.cache.resDirty = true;
      continue;
    }
    list[write++] = r;
  }
  list.length = write;
}
