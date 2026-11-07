// The player's attractant: who takes it, how far they keep to it, and how the colony learns to trust it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calmWorld } from './helpers.js';
import { issue } from '../src/player/commands.js';
import { runTicks } from '../src/sim/step.js';
import { TICKS_PER_DAY } from '../src/data/constants.js';

const DAY = TICKS_PER_DAY;
const HOME = { x: 128, y: 128 };

/** A line of brush strokes, the way a player drags one out from the door. */
function paintLine(world, to) {
  const n = Math.ceil(Math.hypot(to.x - HOME.x, to.y - HOME.y) / 3);
  for (let k = 1; k <= n; k++) {
    const t = k / n;
    issue(world, {
      type: 'paint',
      field: 'attract',
      x: HOME.x + (to.x - HOME.x) * t,
      y: HOME.y + (to.y - HOME.y) * t,
      r: 2,
      amount: 3,
    });
  }
}

test('trust in paint holds still while nothing is painted', () => {
  // It used to fall each time any ant came home empty, so a player who began painting late in a
  // game found a colony that hardly listened.
  const world = calmWorld({ workers: 150 });
  runTicks(world, 3 * DAY);
  assert.equal(world.colonies[0].brushTrust, 1);
});

test('paint that leads nowhere loses the colony’s trust, and paint that leads to food keeps it', () => {
  const trustAfter = (to) => {
    const world = calmWorld({
      workers: 150,
      foods: [{ kind: 'seed', x: 200, y: 128, amount: 1e5 }],
    });
    runTicks(world, DAY);
    paintLine(world, to);
    runTicks(world, 2 * DAY);
    return world.colonies[0].brushTrust;
  };
  const toFood = trustAfter({ x: 200, y: 128 });
  const toNothing = trustAfter({ x: 56, y: 128 });
  assert.ok(toFood > 0.85, `paint to food kept trust at ${toFood}`);
  assert.ok(toNothing < 0.7, `paint to nothing left trust at ${toNothing}`);
});

test('ants that take the paint are not carried off by an older trail beside it', () => {
  // The colony knows a near pile, and its trail leaves the door the same way the paint does. The
  // paint goes on past it to a pile nobody has found.
  const visitsToFar = (painted) => {
    const world = calmWorld({
      workers: 150,
      foods: [
        { kind: 'seed', x: 160, y: 128, amount: 1e5 },
        { kind: 'seed', x: 200, y: 172, amount: 1e5 },
      ],
    });
    runTicks(world, 2 * DAY);
    const far = world.resources.find((r) => r.x === 200);
    const before = far.visits;
    if (painted) paintLine(world, far);
    runTicks(world, DAY);
    return far.visits - before;
  };
  const without = visitsToFar(false);
  const withPaint = visitsToFar(true);
  assert.ok(
    withPaint > without * 2 + 10,
    `far pile visited ${withPaint} times painted, ${without} not`,
  );
});
