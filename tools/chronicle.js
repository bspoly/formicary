// npm run chronicle [seeds] [days]: scores the variety of the diary and prints samples to read.
import { runParallel } from './lib/parallel.js';
import { scoreEntries } from './lib/varietyscore.js';

const seeds = Number(process.argv[2] ?? 12);
const days = Number(process.argv[3] ?? 130);
const jobs = [];
for (let k = 0; k < seeds; k++) jobs.push({ seed: 7000 + k, days });
const results = await runParallel(new URL('./lib/chroniclerun.js', import.meta.url).href, jobs);

let totalScore = 0;
const shapes = new Map();
for (const r of results) {
  const s = scoreEntries(r.entries);
  totalScore += s.score;
  for (const [shape, n] of s.commonShapes) shapes.set(shape, (shapes.get(shape) ?? 0) + n);
  console.log(
    `seed ${r.seed}: ${s.entries} entries, score ${s.score.toFixed(1)}, unique ${(s.uniqueShare * 100).toFixed(0)}%, top opener ${(s.topOpenerShare * 100).toFixed(0)}%, repeated phrases ${(s.repeatShare * 100).toFixed(0)}%, repeats in a row ${s.adjacentSame}`,
  );
}
console.log(`\nMean variety score: ${(totalScore / results.length).toFixed(1)} of 100\n`);
console.log('Most common sentence shapes across all runs:');
for (const [shape, n] of [...shapes.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12))
  console.log(`  ${n}x  ${shape}`);
console.log('\nA sample diary:\n');
for (const line of results[0].dated.slice(0, 70)) console.log(line);
