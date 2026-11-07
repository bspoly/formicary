# Formicary

An ant colony simulator and management game for the browser. The player cannot command individual ants. They guide a living superorganism through painted pheromone trails, caste ratios, nest planning and interventions. The game has two linked views: a top-down surface world and a side-on nest cross-section. The colony runs itself, and clever collective behaviour should emerge from simple rules.

Read this file at the start of every session. Then read PROGRESS.md, TODO.md and DESIGN.md before touching code.

## Session start checklist

1. Read PROGRESS.md to see what was last done and what is in flight.
2. Read TODO.md for the current phase and the next unchecked item.
3. Skim DESIGN.md (pheromone model, ant brain, task allocation, food economy, nest physics, tunables) if the task touches the sim.
4. Run `npm test` to confirm the repo is green before you change anything. If it is red, fix that first.

## Tech constraints

- Vanilla JS with ES modules. HTML5 canvas (WebGL only if it clearly helps). No frameworks.
- No external assets, fonts, or CDNs. All visuals are procedural. All audio is synthesised with the Web Audio API.
- The simulation must stay fully separable from rendering. It must run headless in Node with no DOM access.
- Must run by opening index.html or from a simple static server.
- Deterministic per seed. Use the seeded RNG everywhere. Never call Math.random in sim code.

## Project layout

```
/src
  sim/          main loop, time, scheduling, seeded RNG
  pheromone/    chemical grids, deposit, evaporation, diffusion, gradients
  ants/         agents, castes, brain, task allocation, behaviours
  brood/        eggs, larvae, pupae, feeding, development
  colony/       queen, food stores, trophallaxis, disease, demographics
  surface/      terrain, resources, weather, hazards, predators
  nest/         soil, digging, chambers, tunnels, climate, flooding
  rivals/       other colonies, territory, raids, identity scent
  player/       brush, dashboard, nest planner, interventions
  chronicle/    event detection, prose generator, encyclopedia
  render/       surface view, nest cross-section, ant animation, camera
  ui/           HUD, inspector, charts, heatmaps, onboarding
  save/         serialise, load, branch, export, import
  audio/        generative ambient audio and effects
  data/         species tables, food types, tunables
/test           unit, property-based, viability and emergence tests
/tools          headless runners, sweeps, benchmarks, playtest scripts
```

Keep to this layout. If you need a new top-level folder, record why in DECISIONS.md.

## Commands

- `npm test` runs all unit and property tests. Must pass before every commit.
- `npm run lint` runs ESLint and Prettier checks.
- `npm run trails` runs the trail efficiency benchmark against A* on many random maps.
- `npm run viability` runs the multi-seed multi-year colony viability check (slow).
- `npm run sweep` runs the parameter sensitivity sweep (slow).
- `npm run emergence` runs long timelapses and checks for expected emergent behaviours (slow).
- `npm run chronicle` scores the variety of generated diary text and prints samples.
- `npm run playtest` runs the Playwright browser playtest and writes screenshots to /playtest-out.
- `npm start` serves the game locally.
- `npm run bench` measures sim and render performance. `--render` adds real frames in Chromium, `--write` updates PERFORMANCE.md.
- `npm run longrun` runs colonies for 50 in-game years, checking invariants and memory (slow).
- `npm run grow` grows a lone queen to a thriving colony in a real browser from file://, failing on any console error (slow).
- `npm run bot` plays the same seeds with and without each player tool, and writes BOT.md (slow).
- `npm run stretch` runs designed species and the harder scenarios across many seeds, and writes STRETCH.md (slow).

If a command does not exist yet, create it and add it to this list.

## Rules that matter most

- **Never leave the game broken.** After every meaningful change, run the tests and load the game. A green repo is the default state.
- **Debug properly.** Find the root cause. Do not paper over a failure with a clamp or special case unless you understand why it was needed.
- **Small verified steps.** Prefer many small changes that are each tested over one big untested rewrite.
- **Commit after each phase and after each working system.** Use clear messages in plain English.
- **Do not stop to ask questions.** Make a sensible call, write it in DECISIONS.md with the reason, and keep going.
- **Keep PROGRESS.md current.** Update it at every commit so work can resume cleanly if the session is cut off.

## Simulation invariants

These must always hold. Write property-based tests for them (fast-check) and fix the code if they fail.

- Pheromone values are always finite and within their defined range. Evaporation and diffusion never create chemical out of nothing, except through ant deposits.
- Food and energy are conserved. Food enters through foraging and leaves through ant metabolism, brood feeding, spoilage and loss, each recorded. Nothing appears from nowhere.
- Ants never occupy solid soil or stone, never leave the map, and never pass through each other's bodies in a way that breaks counts.
- Every chamber in the nest is reachable by tunnel from the entrance, or marked as collapsed and cleared of ants.
- Brood development is monotonic. Eggs become larvae, larvae become pupae, pupae become adults, and nothing skips or reverses a stage.
- A dead or removed ant is fully gone from every list, spatial grid, target and render pass.
- Caste counts, brood counts and stores never go negative or NaN.
- Task allocation is emergent. No code path assigns a worker to a job by fiat. Roles change only through response thresholds, age, or direct colony need signals.
- Same seed and same inputs always produce the same colony, byte for byte.
- Player tools can bias the colony but never override ant autonomy. No tool may crash the sim, place an ant in an invalid spot, or create energy.

## Design principles

- **Emergence over scripting.** If you want shortest paths, source switching, division of labour or bridging to appear, change the rules and trade-offs so they can arise. Do not hardcode them.
- **Soft control.** The player nudges the chemical landscape, the population mix and the nest plan. The colony chooses how far to follow. Orders are never instant.
- **Every advantage has a cost.** More foragers means fewer nurses. A bigger nest means more digging, more cave-in risk and harder climate control. Soldiers eat but do not gather.
- **Readable at every scale.** Zoomed in, you can follow a single ant and understand what it is doing. Zoomed out, you can see flows, trails and traffic as shapes and colours.
- **Self-running.** A hands-off colony should survive and grow on its own most of the time, with real danger from weather, predators and rivals.

## Performance targets

- 60fps with 20,000 ants, a large pheromone grid and a fully built nest on a mid-range laptop.
- Use typed arrays, double-buffered grids, spatial grids for neighbour queries, object pooling, and level-of-detail rendering.
- Update pheromone grids in regions or chunks. Spread heavy sim work across frames, or move the sim to a Web Worker if it helps.
- Profile before optimising. Record findings, not guesses.
- Check long runs and repeated branching for memory leaks.

## Testing expectations

- Unit tests for pheromone updates, gradient following, task allocation, brood stages, food flow, digging rules, nest connectivity, and save/load.
- Property-based tests for the invariants above.
- A trail efficiency benchmark against A* on many random maps.
- Viability, sensitivity and emergence results recorded in VIABILITY.md, SENSITIVITY.md and EMERGENCE.md.
- Chronicle variety scoring with samples read and improved by hand, recorded in CHRONICLE.md.
- Browser playtests with screenshots of both the surface and the nest view. Look at every screenshot, list the problems you find, fix them, and repeat until clean. Always check the browser console for errors.
- New feature means new tests. A bug fix means a regression test.

## Code style

- Small, focused modules with clear names. No magic numbers: put tunables in /src/data.
- Comment the why, not the what. Explain non-obvious modelling choices and cite the real idea behind them where relevant (for example stigmergy, response-threshold models, trophallaxis).
- No dead code, no commented-out blocks, no duplicated logic. Refactor as you go.
- Prefer pure functions in the sim where practical, since they are easier to test.
- Do not use em dashes in docs or in any in-game text. Prefer commas, colons or new sentences.

## Docs to maintain

- DESIGN.md: architecture, data models, pheromone model, ant brain, task allocation, food economy, nest physics, tunables.
- DECISIONS.md: every judgement call, with the reason.
- PROGRESS.md: running log of what was done and what is next.
- TODO.md: phase checklist.
- VIABILITY.md, SENSITIVITY.md, EMERGENCE.md, CHRONICLE.md: results from the long runs and reviews.
- README.md: controls, features, the science behind the model, how to run it.

## Safety and scope

- Work only inside this repository. Do not touch files outside it.
- Do not install anything global. Dev dependencies go in package.json.
- Do not add network calls or telemetry to the game.
- Do not delete saves, seeds or docs without recording why in DECISIONS.md.

## Definition of done

A task is done when the code is written, tests and lint pass, the game loads in the browser with no console errors, the relevant docs are updated, and the work is committed. The project is done when every phase in TODO.md is complete and a colony has been grown from a lone queen to a thriving nest, end to end, without errors.
