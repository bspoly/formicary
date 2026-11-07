// The experiments behind npm run emergence. Each returns { id, pass, summary }.
import { createArena } from '../../src/sim/arena.js';
import { runTicks } from '../../src/sim/step.js';
import { createWorld } from '../../src/sim/world.js';
import { spawnHazard } from '../../src/surface/hazards.js';
import { addResource } from '../../src/surface/resources.js';
import { nearestCell, setTerrain } from '../../src/surface/surface.js';
import { addRivalColony } from '../../src/rivals/rivals.js';
import { killAnt } from '../../src/ants/death.js';
import { buildSpatial } from '../../src/ants/spatial.js';
import { deposit } from '../../src/pheromone/field.js';
import {
  D_COMBAT,
  D_PREDATOR,
  T_FORAGE,
  T_NURSE,
  TICKS_PER_DAY,
  TR_STONE,
  WORKER,
} from '../../src/data/constants.js';
import { astarLength } from './astar.js';
import { runTrailMap } from './trailbench.js';

const DAY = TICKS_PER_DAY;
const pct = (v) => `${Math.round(v * 100)}%`;
const median = (a) => {
  const s = [...a].sort((p, q) => p - q);
  return s.length ? s[s.length >> 1] : 0;
};

function calm(seed, workers, foods) {
  const w = createWorld({
    seed,
    flat: true,
    rivals: 0,
    start: 'established',
    workers,
    nestSite: { x: 128, y: 128 },
    flags: { hazards: false, weather: false, ecology: false, rivals: false },
    foods,
  });
  w.weather.temp = 22;
  w.weather.meanTemp = 22;
  return w;
}

const experiments = {
  shortestPath() {
    const rows = [];
    for (let seed = 1; seed <= 24; seed++) rows.push(runTrailMap(seed));
    const home = median(rows.map((r) => r.homeRatio));
    const out = median(rows.map((r) => r.outRatio));
    const near = rows.filter((r) => r.homeRatio < 1.25).length;
    return {
      pass: home < 1.2 && out < 1.3 && near >= 16,
      summary: `Median route x${home.toFixed(2)} of A* returning, x${out.toFixed(2)} outbound. ${near} of ${rows.length} maps within x1.25.`,
    };
  },
  doubleBridge() {
    let short = 0;
    let long = 0;
    for (const seed of [1, 2, 3]) {
      const world = createArena({
        seed,
        w: 120,
        h: 90,
        solid: (x, y) => x >= 58 && x <= 61 && !(y >= 44 && y <= 49) && !(y >= 2 && y <= 7),
        nest: { x: 20, y: 46 },
        foods: [{ x: 100, y: 46, amount: 1e6 }],
        antCount: 100,
      });
      const A = world.ants;
      for (let t = 0; t < 7000; t++) {
        runTicks(world, 1);
        if (t < 4000 || t % 10) continue;
        for (let i = 0; i < A.top; i++) {
          if (A.alive[i] && A.layer[i] === 0 && A.x[i] >= 58 && A.x[i] <= 61) {
            if (A.y[i] > 30) short++;
            else long++;
          }
        }
      }
    }
    const share = short / Math.max(1, short + long);
    return { pass: share > 0.8, summary: `${pct(share)} of traffic on the shorter branch.` };
  },
  obstacle() {
    const world = createArena({
      seed: 4,
      w: 120,
      h: 90,
      nest: { x: 20, y: 45 },
      foods: [{ x: 100, y: 45, amount: 1e6 }],
      antCount: 100,
    });
    runTicks(world, 3000);
    const rate = (from, to) =>
      world.tripLog.filter((t) => t.kind === 'home' && t.tick >= from && t.tick < to).length;
    const before = rate(2000, 3000);
    for (let y = 22; y <= 68; y++) {
      for (let x = 58; x <= 61; x++) {
        const i = y * 120 + x;
        setTerrain(world.surface, i, TR_STONE);
      }
    }
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.x[i] >= 58 && A.x[i] < 62 && A.y[i] >= 22 && A.y[i] < 69) {
        A.x[i] = 56;
      }
    }
    runTicks(world, 800);
    const after = rate(3000, 3800);
    // Rebuilding a trail takes the colony a while, as it would a real one.
    runTicks(world, 6200);
    const later = rate(9000, 10000);
    const newLen = median(
      world.tripLog.filter((t) => t.kind === 'home' && t.tick > 9000).map((t) => t.len),
    );
    // A longer route must lower the delivery rate, so the fair test is against what the new shortest
    // route allows: both how close the route comes to it, and whether deliveries recover in proportion.
    const direct = 80;
    const detour = astarLength(120, 90, (i) => (world.surface.block[i] & 1) !== 0, 20, 45, 100, 45);
    const possible = (before * direct) / detour;
    return {
      pass: newLen <= detour * 1.5 && later >= possible * 0.5,
      summary: `Deliveries per 1000 ticks: ${before} before the wall, ${Math.round(after / 0.8)} just after, ${later} once re-routed, of about ${Math.round(possible)} possible on the longer way round. New route ${newLen.toFixed(0)} long, against ${detour.toFixed(0)} for A*.`,
    };
  },
  switching() {
    const world = createArena({
      seed: 3,
      w: 200,
      h: 120,
      nest: { x: 100, y: 60 },
      foods: [{ kind: 'seed', x: 180, y: 60, amount: 1e6 }],
      antCount: 100,
      params: { searchRadius: 200 },
    });
    runTicks(world, 2000);
    const far = world.resources[0].id;
    const nearRes = addResource(world, 'seed', 70, 60, 1e6);
    runTicks(world, 6000);
    const late = world.tripLog.filter((t) => t.tick > 6000 && t.kind === 'home');
    const nearTrips = late.filter((t) => t.id === nearRes.id).length;
    const farTrips = late.filter((t) => t.id === far).length;
    const share = nearTrips / Math.max(1, nearTrips + farTrips);
    return {
      pass: share > 0.6,
      summary: `${pct(share)} of deliveries came from the nearer source that appeared later.`,
    };
  },
  quality() {
    const trial = (seed) => {
      const world = createArena({
        seed,
        w: 200,
        h: 120,
        nest: { x: 100, y: 60 },
        foods: [
          { kind: 'seed', x: 50, y: 60, amount: 1e6 },
          { kind: 'seed', x: 150, y: 60, amount: 1e6 },
        ],
        antCount: 100,
      });
      const [poor, rich] = world.resources;
      poor.quality = 0.4;
      rich.quality = 2;
      runTicks(world, 7000);
      const late = world.tripLog.filter((t) => t.tick > 4500 && t.kind === 'home');
      const richTrips = late.filter((t) => t.id === rich.id).length;
      return richTrips / Math.max(1, late.length);
    };
    const share = median([1, 2, 3].map(trial));
    return {
      pass: share > 0.65,
      summary: `${pct(share)} of deliveries came from the richer of two equidistant sources.`,
    };
  },
  abandon() {
    const world = createArena({
      seed: 2,
      w: 120,
      h: 120,
      nest: { x: 60, y: 60 },
      foods: [{ kind: 'seed', x: 100, y: 60, amount: 60 }],
      antCount: 80,
    });
    runTicks(world, 2500);
    const gone = world.resources.length === 0;
    const at = () => {
      let t = 0;
      const a = world.colonies[0].fields.food.a;
      for (let y = 55; y <= 65; y++) for (let x = 90; x <= 100; x++) t += a[y * 120 + x];
      return t;
    };
    const peak = at();
    runTicks(world, 3000);
    const later = at();
    return {
      pass: gone && later < peak * 0.25 + 1,
      summary: `Source used up: ${gone}. Trail at the site fell from ${peak.toFixed(1)} to ${later.toFixed(1)}.`,
    };
  },
  lanes() {
    const world = createArena({
      seed: 6,
      w: 160,
      h: 80,
      nest: { x: 20, y: 40 },
      foods: [{ x: 140, y: 40, amount: 1e7 }],
      antCount: 260,
    });
    runTicks(world, 5000);
    const A = world.ants;
    let outSum = 0;
    let outN = 0;
    let inSum = 0;
    let inN = 0;
    for (let t = 0; t < 4000; t += 8) {
      runTicks(world, 8);
      // Trail centre: the laden ants' mean, per sample, in the middle stretch of the route.
      let c = 0;
      let cn = 0;
      for (let i = 0; i < A.top; i++) {
        if (A.alive[i] && A.layer[i] === 0 && A.x[i] > 55 && A.x[i] < 105 && A.load[i] > 0) {
          c += A.y[i];
          cn++;
        }
      }
      if (!cn) continue;
      c /= cn;
      for (let i = 0; i < A.top; i++) {
        if (!A.alive[i] || A.layer[i] !== 0 || A.x[i] <= 55 || A.x[i] >= 105) continue;
        const d = Math.abs(A.y[i] - c);
        if (d > 14) continue;
        if (A.load[i] > 0) {
          inSum += d;
          inN++;
        } else {
          outSum += d;
          outN++;
        }
      }
    }
    const inner = inSum / Math.max(1, inN);
    const outer = outSum / Math.max(1, outN);
    return {
      pass: outer > inner * 1.15,
      summary: `Returning ants run ${inner.toFixed(2)} cells from the centre line, outbound ants ${outer.toFixed(2)}: outbound on the flanks, ${((outer / inner - 1) * 100).toFixed(0)}% wider.`,
    };
  },
  bridging() {
    const world = createArena({
      seed: 3,
      w: 80,
      h: 60,
      water: (x) => x >= 40 && x <= 43,
      nest: { x: 22, y: 30 },
      foods: [{ kind: 'seed', x: 49, y: 30, amount: 1e6 }],
      antCount: 120,
    });
    runTicks(world, 6000);
    const links = world.colonies[0].stats.bridgeLinks ?? 0;
    const delivered = world.tripLog.filter((t) => t.kind === 'home').length;
    return {
      pass: links > 0 && delivered > 10,
      summary: `${links} ants linked over the water, and ${delivered} loads came back across.`,
    };
  },
  labour() {
    const world = calm(3, 300, [
      { kind: 'seed', x: 150, y: 128, amount: 8000 },
      { kind: 'fruit', x: 128, y: 170, amount: 8000 },
    ]);
    runTicks(world, 14 * DAY);
    const A = world.ants;
    const age = { [T_NURSE]: [], [T_FORAGE]: [] };
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.caste[i] === WORKER && age[A.task[i]])
        age[A.task[i]].push(A.age[i] / A.life[i]);
    }
    const by = world.colonies[0].counts.byTask;
    const active = [...by].slice(1).filter((v) => v > 0).length;
    const nurse = median(age[T_NURSE]);
    const forager = median(age[T_FORAGE]);
    return {
      pass: active >= 4 && forager > nurse,
      summary: `${active} different jobs in play. Nurses at ${pct(nurse)} of their lifespan, foragers at ${pct(forager)}.`,
    };
  },
  recovery() {
    const world = calm(5, 250, [{ kind: 'seed', x: 150, y: 128, amount: 12000 }]);
    runTicks(world, 8 * DAY);
    const A = world.ants;
    const before = world.colonies[0].counts.byTask[T_FORAGE];
    let killed = 0;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.task[i] === T_FORAGE) {
        killAnt(world, i, D_COMBAT);
        killed++;
      }
    }
    const series = [];
    for (let d = 0; d < 6; d++) {
      runTicks(world, DAY);
      series.push(world.colonies[0].counts.byTask[T_FORAGE]);
    }
    return {
      pass: series.at(-1) >= before * 0.5,
      summary: `${killed} foragers killed. Over the next six days: ${series.join(', ')} (was ${before}).`,
    };
  },
  defence() {
    const world = calm(7, 400, [{ kind: 'seed', x: 150, y: 128, amount: 12000 }]);
    world.flags.hazards = true;
    runTicks(world, 6 * DAY);
    buildSpatial(world);
    const spider = spawnHazard(world, 'spider', 142, 128);
    spider.until = world.tick + 5 * DAY;
    const guardsBefore = world.colonies[0].counts.byTask[4];
    runTicks(world, 2 * DAY);
    const stillThere = world.hazards.includes(spider);
    const guardsAfter = world.colonies[0].counts.byTask[4];
    const beaten = spider.health <= 0 || spider.drivenOff;
    return {
      pass: beaten || spider.health < spider.maxHealth * 0.7,
      summary: `Spider health ${Math.max(0, spider.health).toFixed(1)} of ${spider.maxHealth}, ${spider.kills} ants lost, ${beaten ? 'and it was beaten' : stillThere ? 'still fighting' : 'it left'}. Guards ${guardsBefore} to ${guardsAfter}. Predator deaths ${world.colonies[0].deaths[D_PREDATOR]}.`,
    };
  },
  raid() {
    const rows = [];
    for (const seed of [11, 12, 13, 14]) {
      const world = createWorld({
        seed,
        start: 'established',
        workers: 180,
        rivals: 0,
        flags: { rivals: true },
      });
      const home = world.colonies[0].entrances[0];
      const s = world.surface;
      const site = nearestCell(s, Math.min(240, home.x + 45), home.y, (i) => s.block[i] === 0);
      const rival = addRivalColony(world, 'raider', site, 110, 400);
      rival.raid = { target: 0, until: world.tick + 3 * DAY, slots: 40 };
      deposit(rival.fields.identity, rival.entrances[0].x, rival.entrances[0].y, 1);
      runTicks(world, 10 * DAY);
      const c = world.colonies[0];
      rows.push({
        alarm: c.alarmEver,
        combatDeaths: c.deaths[3],
        rivalDeaths: rival.deaths[3],
        queens: c.counts.queens,
        guards: Math.max(...world.stats.history.map((h) => h.tasks.guard)),
      });
    }
    const fought = rows.filter((r) => r.combatDeaths > 0 && r.rivalDeaths > 0).length;
    const held = rows.filter((r) => r.queens > 0).length;
    return {
      pass: fought >= 3 && held >= 3,
      summary: `Both sides lost ants in ${fought} of ${rows.length} raids, and the queen survived in ${held}. Median guards at peak ${median(rows.map((r) => r.guards))}, deaths ${median(rows.map((r) => r.combatDeaths))} defenders to ${median(rows.map((r) => r.rivalDeaths))} raiders.`,
    };
  },
  timelapse() {
    const rows = [];
    for (let seed = 500; seed < 512; seed++) {
      const world = createWorld({ seed });
      for (let d = 0; d < 160; d++) runTicks(world, DAY);
      const c = world.colonies[0];
      const raids = world.chronicle.entries.filter((e) => e.key === 'raidStarted').length;
      rows.push({
        tandem: c.stats.tandemRuns ?? 0,
        carries: c.stats.groupCarries ?? 0,
        fungus: !!c.discoveries.fungus,
        aphids: !!c.discoveries.aphids,
        bridges: c.stats.bridgeLinks ?? 0,
        rafts: c.stats.raftTicks ?? 0,
        multi: world.stats.history.some((h) => h.queens > 1),
        raids,
        alive: c.counts.workers > 0,
      });
    }
    const n = rows.length;
    const count = (f) => rows.filter(f).length;
    const summary = `Of ${n} colonies over 4 years: tandem running in ${count((r) => r.tandem > 0)}, group carrying in ${count((r) => r.carries > 0)}, fungus farming in ${count((r) => r.fungus)}, aphid herding in ${count((r) => r.aphids)}, bridges in ${count((r) => r.bridges > 0)}, rafting in ${count((r) => r.rafts > 0)}, more than one queen in ${count((r) => r.multi)}, raided in ${count((r) => r.raids > 0)}, alive at the end in ${count((r) => r.alive)}.`;
    const enough = (f) => count(f) >= n / 3;
    return {
      pass:
        enough((r) => r.tandem > 0) &&
        enough((r) => r.carries > 0) &&
        enough((r) => r.fungus) &&
        enough((r) => r.aphids),
      summary,
    };
  },
};

export function runJob({ id }) {
  return { id, ...experiments[id]() };
}
