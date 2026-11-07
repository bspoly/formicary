// Shared setup for colony tests: a flat, calm world with food on the ground.
import { S_NUPTIAL } from '../src/data/constants.js';
import { createWorld } from '../src/sim/world.js';

export function calmWorld({
  seed = 1,
  workers = 120,
  foods,
  params,
  flags,
  start = 'established',
} = {}) {
  const site = { x: 128, y: 128 };
  const world = createWorld({
    seed,
    flat: true,
    rivals: 0,
    start,
    workers,
    nestSite: site,
    params,
    flags: { hazards: false, weather: false, ecology: false, rivals: false, ...flags },
    foods: foods ?? [
      { kind: 'seed', x: 150, y: 128, amount: 6000 },
      { kind: 'seed', x: 110, y: 100, amount: 6000 },
      { kind: 'fruit', x: 128, y: 170, amount: 6000 },
    ],
  });
  world.weather.temp = 22;
  world.weather.meanTemp = 22;
  return world;
}

/** Asserts the invariants from CLAUDE-ant.md that can be checked from outside. */
export function checkInvariants(world, assert) {
  const A = world.ants;
  const s = world.surface;
  let alive = 0;
  for (let i = 0; i < A.capacity; i++) {
    if (!A.alive[i]) continue;
    alive++;
    assert.ok(i < A.top, 'live ant below the top mark');
    for (const v of [A.x[i], A.y[i], A.h[i], A.crop[i], A.load[i], A.health[i], A.infection[i]]) {
      assert.ok(Number.isFinite(v), `ant ${i} has finite fields`);
    }
    assert.ok(A.crop[i] >= -1e-9, `ant ${i} crop ${A.crop[i]}`);
    assert.ok(A.load[i] >= -1e-9, `ant ${i} load`);
    const layer = A.layer[i];
    if (layer === 0) {
      const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
      assert.ok(A.x[i] >= 0 && A.y[i] >= 0 && A.x[i] < s.w && A.y[i] < s.h, `ant ${i} on map`);
      // A flyer is above the ground, and may cross a wall.
      if (A.state[i] !== S_NUPTIAL) {
        assert.equal(s.block[c] & 1, 0, `ant ${i} state ${A.state[i]} not in solid`);
      }
    } else if (layer === 1) {
      const nest = world.colonies[A.colony[i]].nest;
      const c = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
      assert.equal(nest.soil[c], 0, `ant ${i} state ${A.state[i]} in nest air`);
    }
  }
  assert.equal(alive, A.count, 'count matches');
  for (const colony of world.colonies) {
    assert.ok(colony.stores.dry >= -1e-9 && colony.stores.wet >= -1e-9, 'stores not negative');
    const c = colony.counts;
    for (const k of ['workers', 'soldiers', 'queens', 'eggs', 'larvae', 'pupae']) {
      assert.ok(c[k] >= 0 && Number.isFinite(c[k]), `${k} ok`);
    }
  }
}
