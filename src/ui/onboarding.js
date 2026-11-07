// Onboarding by small experiments. It never blocks the game, and each step completes itself when
// the colony shows that the experiment has happened.
import { byId, clear, el } from './dom.js';

const STEPS = [
  {
    text: 'This is your colony. You cannot tell an ant what to do. The queen is below ground, sealed in with her first eggs. Press Nest view to see her, then come back.',
    done: (app) => app.seenNest,
  },
  {
    text: 'Time is slow at first. The first worker takes about 16 minutes at normal speed. Try 8x from the bar at the top, or Skip to the first worker.',
    done: (app) => app.world.colonies[0].counts.workers >= 1,
  },
  {
    text: 'Workers are out looking for food. Open the Heatmap menu and choose Food trail to see the scent they lay as they come home.',
    done: (app) => app.renderer.heatmap === 'food',
  },
  {
    text: 'An experiment: pick Paint trail, and draw a line from the entrance across open ground. Watch foragers take it. If it leads to nothing, Trust in your trails on the Colony tab falls, and fewer follow.',
    done: (app) => (app.world.stats.brushStrokes ?? 0) >= 3,
  },
  {
    text: 'Now try the opposite. Place food somewhere awkward, or drop a barrier across a busy trail. Watch how long the colony takes to find its way round. Nobody tells it to.',
    done: (app) =>
      (app.world.stats.foodPlaced ?? 0) > 0 ||
      app.world.commandLog?.some((c) => c.type === 'barrier' && c.ok),
  },
  {
    text: 'Click any ant with Look to read its job, age and memory. You can follow it home. Foragers tend to be the old ones.',
    done: (app) => app.renderer.selected >= 0,
  },
  {
    text: 'Open the Colony tab and move a slider. Nothing happens at once. The colony drifts towards it as fast as ants change jobs. That is all the control you have, and all you need.',
    done: (app) => app.world.colonies[0].policy.taskBias.some((v, i) => i > 0 && v !== 1),
  },
  {
    text: 'In Nest view, use Mark a chamber to suggest a new room. The Chronicle tab tells you what the colony has been doing. That is everything. Good luck.',
    done: (app) => app.world.colonies[0].nest.chambers.some((c) => c.fromMark) || app.hintFinal,
    last: true,
  },
];

export function resetOnboarding(app, skip) {
  app.onboarding = { step: 0, done: skip };
  app.seenNest = false;
  app.hintFinal = false;
}

export function renderHint(app) {
  const box = byId('hint');
  const ob = app.onboarding;
  if (app.renderer.view === 'nest') app.seenNest = true;
  if (!app.world || ob.done || app.renderer.terrarium) {
    box.classList.add('hidden');
    return;
  }
  const step = STEPS[ob.step];
  if (step.done(app)) {
    ob.step++;
    ob.shown = -1;
    if (ob.step >= STEPS.length) {
      ob.done = true;
      box.classList.add('hidden');
      return;
    }
  }
  box.classList.remove('hidden');
  if (ob.shown === ob.step) return;
  ob.shown = ob.step;
  const current = STEPS[ob.step];
  clear(box);
  box.append(
    el('div', {}, current.text),
    el(
      'div',
      { class: 'row' },
      el('span', { class: 'note' }, `Experiment ${ob.step + 1} of ${STEPS.length}`),
      el(
        'span',
        {},
        el(
          'button',
          {
            on: {
              click: () => {
                ob.step++;
                ob.shown = -1;
                if (ob.step >= STEPS.length) ob.done = true;
              },
            },
          },
          current.last ? 'Done' : 'Skip',
        ),
        ' ',
        el(
          'button',
          {
            on: {
              click: () => {
                ob.done = true;
                app.setPref('hints', false);
              },
            },
          },
          'No more hints',
        ),
      ),
    ),
  );
}
