// Simulates one seeded colony and summarises it. Used by the viability and sweep tools.
import { createScenarioWorld } from '../../src/player/campaign.js';
import { createWorld } from '../../src/sim/world.js';
import { stepWorld } from '../../src/sim/step.js';
import { ledgerImbalance } from '../../src/colony/colony.js';
import { CHAMBER_NAMES, DAYS_PER_YEAR, TICKS_PER_DAY } from '../../src/data/constants.js';

export function checkHealth(world) {
  let bad = null;
  const A = world.ants;
  for (let i = 0; i < A.top; i++) {
    if (!A.alive[i]) continue;
    if (!Number.isFinite(A.x[i] + A.y[i] + A.crop[i] + A.health[i])) bad = `NaN in ant ${i}`;
  }
  for (const c of world.colonies) {
    if (!Number.isFinite(c.stores.dry + c.stores.wet)) bad = `NaN in stores of ${c.id}`;
    if (Math.abs(ledgerImbalance(world, c)) > 1e-3) bad = `ledger imbalance in ${c.id}`;
  }
  return bad;
}

/** Runs a colony and returns a summary. `opts` are passed to createWorld. */
export function simulate({ seed, years = 3, opts = {}, scenario }) {
  const world = scenario ? createScenarioWorld(scenario, seed) : createWorld({ seed, ...opts });
  const days = Math.round(years * DAYS_PER_YEAR);
  const t0 = performance.now();
  let error = null;
  const pops = [];
  let extinctDay = -1;
  let winterLows = [];
  let minStores = Infinity;
  let income = 0;
  let incomeDays = 0;
  for (let d = 0; d < days; d++) {
    for (let t = 0; t < TICKS_PER_DAY; t++) stepWorld(world);
    const row = world.stats.history.at(-1);
    pops.push(row.pop);
    if (
      row.pop === 0 &&
      row.queens === 0 &&
      extinctDay < 0 &&
      row.eggs + row.larvae + row.pupae === 0
    ) {
      extinctDay = d;
    }
    if (row.stores < minStores) minStores = row.stores;
    if (d >= days - DAYS_PER_YEAR) {
      income += row.income;
      incomeDays++;
    }
    if (d % 8 === 0 && !error) error = checkHealth(world);
    if (extinctDay >= 0 && opts.stopOnExtinct !== false) break;
    if ((d + 1) % DAYS_PER_YEAR === 0) winterLows.push(row.pop);
  }
  const colony = world.colonies[0];
  const nest = colony.nest;
  const ready = nest.chambers.filter((c) => c.state === 'ready' && c.type !== 9);
  const byType = {};
  for (const c of ready) byType[CHAMBER_NAMES[c.type]] = (byType[CHAMBER_NAMES[c.type]] ?? 0) + 1;
  const hist = world.stats.history;
  const last = hist.at(-1);
  const year1 = pops[Math.min(pops.length - 1, DAYS_PER_YEAR - 1)];
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  winterLows = winterLows.slice();
  return {
    seed,
    days: pops.length,
    extinctDay,
    pop: adults,
    peak: world.stats.peakPopulation,
    queens: c.queens,
    soldiers: c.soldiers,
    brood: c.eggs + c.larvae + c.pupae,
    stores: colony.stores.dry + colony.stores.wet,
    minStores: minStores === Infinity ? 0 : minStores,
    meanIncome: incomeDays ? income / incomeDays : 0,
    chambers: ready.length,
    area: last?.area ?? 0,
    byType,
    tasks: last?.tasks,
    territory: last?.territory ?? 0,
    year1,
    winterLows,
    deaths: Array.from(colony.deaths),
    rivalsAlive: world.colonies.slice(1).filter((r) => !r.extinct).length,
    thresholds: Array.from(colony.genome.thresholds),
    resistance: colony.genome.resistance,
    tandem: colony.stats.tandemRuns ?? 0,
    bridges: colony.stats.bridgeLinks ?? 0,
    groupCarries: colony.stats.groupCarries ?? 0,
    fungus: !!colony.discoveries.fungus,
    aphids: !!colony.discoveries.aphids,
    tripDays: pops,
    error,
    seconds: (performance.now() - t0) / 1000,
  };
}

export function runJob(job) {
  const r = simulate(job);
  if (!job.keepPops) delete r.tripDays;
  return { ...job.tag, ...r };
}
