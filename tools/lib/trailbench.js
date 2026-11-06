// The trail efficiency benchmark, shared by the npm script and the regression test.
// A colony of foragers must find a path around random obstacles. We compare the length of the
// routes it settles on with the shortest route that A* can find on the same map.
import { createArena } from '../../src/sim/arena.js';
import { runTicks } from '../../src/sim/step.js';
import { createRng, rand, randInt } from '../../src/sim/rng.js';
import { astarLength } from './astar.js';

/** A random map of walls and blobs, with the nest and the food in opposite corners. */
export function randomMap(seed, w = 110, h = 110) {
  const r = createRng(seed * 7919 + 17);
  const blocked = new Uint8Array(w * h);
  const nest = { x: 12 + rand(r) * 8, y: 12 + rand(r) * 8 };
  const food = { x: w - 14 - rand(r) * 8, y: h - 14 - rand(r) * 8 };
  const clearOf = (x, y) =>
    Math.hypot(x - nest.x, y - nest.y) > 11 && Math.hypot(x - food.x, y - food.y) > 9;
  const blobs = 4 + randInt(r, 5);
  for (let b = 0; b < blobs; b++) {
    const cx = 18 + rand(r) * (w - 36);
    const cy = 18 + rand(r) * (h - 36);
    if (rand(r) < 0.5) {
      const rad = 5 + rand(r) * 9;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          if (Math.hypot(x - cx, y - cy) < rad && clearOf(x, y)) blocked[y * w + x] = 1;
        }
      }
    } else {
      const ang = rand(r) * Math.PI;
      const len = 14 + rand(r) * 26;
      for (let t = -len; t <= len; t += 0.5) {
        for (let o = -1.5; o <= 1.5; o += 0.5) {
          const x = Math.round(cx + Math.cos(ang) * t - Math.sin(ang) * o);
          const y = Math.round(cy + Math.sin(ang) * t + Math.cos(ang) * o);
          if (x >= 0 && y >= 0 && x < w && y < h && clearOf(x, y)) blocked[y * w + x] = 1;
        }
      }
    }
  }
  return { w, h, blocked, nest, food };
}

const median = (a) => {
  if (!a.length) return Infinity;
  const s = [...a].sort((p, q) => p - q);
  return s[s.length >> 1];
};

/** Runs one map. Returns route lengths relative to the A* optimum (1.0 is perfect). */
export function runTrailMap(seed, { ticks = 9000, antCount = 80, params = {} } = {}) {
  const map = randomMap(seed);
  const { w, h, blocked, nest, food } = map;
  const optimal = astarLength(w, h, (i) => blocked[i] === 1, nest.x, nest.y, food.x, food.y);
  if (optimal === Infinity) return null;
  const world = createArena({
    seed,
    w,
    h,
    solid: (x, y) => blocked[y * w + x] === 1,
    nest,
    foods: [{ kind: 'seed', x: food.x, y: food.y, amount: 1e7, radius: 2 }],
    antCount,
    params,
  });
  runTicks(world, ticks);
  const lateAfter = ticks * 0.7;
  const late = world.tripLog.filter((t) => t.tick > lateAfter);
  const home = late.filter((t) => t.kind === 'home').map((t) => t.len);
  const out = late.filter((t) => t.kind === 'out').map((t) => t.len);
  const firstOut = world.tripLog.find((t) => t.kind === 'out');
  const firstHome = world.tripLog.find((t) => t.kind === 'home');
  const adj = Math.max(1, optimal - 2.5);
  return {
    seed,
    optimal,
    homeRatio: median(home) / adj,
    outRatio: median(out) / adj,
    trips: home.length,
    firstFound: firstOut ? firstOut.tick : Infinity,
    firstDelivered: firstHome ? firstHome.tick : Infinity,
    optimalTicks: optimal / world.params.antSpeed,
  };
}
