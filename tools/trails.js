// npm run trails: how close do ants get to the A* shortest path, on many random maps?
import { runTrailMap } from './lib/trailbench.js';

const maps = Number(process.argv[2] ?? 40);
const params = process.argv[3] ? JSON.parse(process.argv[3]) : {};
const rows = [];
const t0 = performance.now();
for (let seed = 1; seed <= maps; seed++) {
  const r = runTrailMap(seed, { params });
  if (r) rows.push(r);
}
const med = (k) => {
  const s = rows.map((r) => r[k]).sort((a, b) => a - b);
  return s[s.length >> 1];
};
const p90 = (k) => {
  const s = rows.map((r) => r[k]).sort((a, b) => a - b);
  return s[Math.floor(s.length * 0.9)];
};
for (const r of rows.slice(0, 12)) {
  console.log(
    `seed ${String(r.seed).padStart(3)} optimal ${r.optimal.toFixed(0).padStart(4)}  ` +
      `home x${r.homeRatio.toFixed(2)}  out x${r.outRatio.toFixed(2)}  ` +
      `trips ${String(r.trips).padStart(4)}  found @${r.firstFound}`,
  );
}
const within = (k, lim) => rows.filter((r) => r[k] <= lim).length;
console.log(`\nMaps: ${rows.length}, time ${((performance.now() - t0) / 1000).toFixed(1)}s`);
console.log(
  `Returning: median x${med('homeRatio').toFixed(3)}, p90 x${p90('homeRatio').toFixed(3)}, within 1.25: ${within('homeRatio', 1.25)}/${rows.length}`,
);
console.log(
  `Outbound:  median x${med('outRatio').toFixed(3)}, p90 x${p90('outRatio').toFixed(3)}, within 1.35: ${within('outRatio', 1.35)}/${rows.length}`,
);
console.log(
  `Median first discovery at tick ${med('firstFound')}, or x${(med('firstFound') / med('optimalTicks')).toFixed(1)} of the optimal walking time.`,
);
