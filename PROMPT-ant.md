You are building "Formicary", a deep ant colony simulator and management game for the browser. The player cannot command individual ants. They guide a living superorganism with soft influence: painted pheromone trails, caste ratios, nest planning and priorities. The colony thinks for itself, and the joy is watching clever collective behaviour emerge from simple rules. The game has two linked views: a top-down surface world for foraging and war, and a side-on cross-section of the nest underground. Work autonomously for the whole session. Do not stop to ask me questions. Make sensible decisions, record them in DECISIONS.md, and keep going until every phase is done and verified.

## Tech constraints
- Vanilla JS (ES modules), HTML5 canvas (WebGL optional if it clearly helps), no frameworks, no external assets or CDNs
- Split into files under /src: sim, pheromone, ants, brood, nest, surface, ecology, rivals, render, ui, save, audio, data
- Runs by opening index.html or via a simple static server
- All visuals procedural, all audio synthesised with the Web Audio API
- The simulation must be fully separable from rendering so it can run headless in Node
- Deterministic for a given seed. Use a seeded RNG everywhere, never Math.random in sim code

## The core idea
Ants are simple. The colony is not. No ant knows the plan. Trails converge on the shortest path to food, foragers switch to better sources when old ones run dry, jobs divide themselves according to what the colony needs, and the nest grows into something that looks designed. The player is a gardener, not a general. They bend the colony's behaviour by changing the chemical landscape, the population mix and the nest layout, then watch what the colony makes of it.

## World: surface (top-down)
1. A procedurally generated patch of ground: soil, grass, stones, leaf litter, twigs, puddles, bare dirt, flower beds, a fallen log, a path, a garden wall. Terrain affects movement speed and pheromone persistence (wet ground washes trails out, wind carries scent).
2. Food sources: seeds, dead insects, fruit, nectar from flowers, honeydew from aphid herds, fungus substrate, human scraps. Each with a size, quality, spoilage and a way of being carried (single ant, group carry, cut into pieces).
3. Weather and seasons: sun, rain, heat, cold snaps, drought, wind, flooding, winter dormancy. Day and night with different activity.
4. Hazards: spiders, beetles, birds, lizards, antlions, mites, parasitic flies, fungal infections, pesticides, a gardener's foot, a hose, a lawnmower.
5. Rival colonies: other species with different strategies (aggressive raiders, fast foragers, leafcutters, slave-makers, a territorial big-bodied species). Their territories overlap and clash over resources.

## World: underground (cross-section)
1. A side-on view of soil in layers (topsoil, clay, stone, water table) with variable hardness, moisture and temperature.
2. Chambers and tunnels that ants dig, shaped by the colony's needs: queen chamber, brood nursery, food storage, fungus garden, waste dump, graveyard, guard post, hibernation room, entrance. Ants decide where to dig through a mix of need, traffic and soil, guided by the player's marked intentions.
3. Climate in the nest: temperature and humidity gradients, ventilation, flooding risk, cave-ins, and the effects on brood development and fungus.
4. Visible traffic: ants carrying food, brood and waste, nurses tending larvae, and the queen laying eggs, all legible at a glance.

## Pheromone system (the engine)
1. A grid of chemical fields, each with its own deposit, evaporation and diffusion rate: food trail, home trail, alarm, recruitment, danger, territory marker, brood scent, queen scent, death scent, and colony identity scent.
2. Ants follow gradients with noise, deposit trails when carrying food, reinforce good paths, and abandon trails that stop paying off. Trail strength decays so old paths fade.
3. Rival colonies use their own identity scent, so ants can tell friend from foe by smell.
4. Tune the model so that emergent behaviours appear on their own: shortest-path discovery, trail bridging around obstacles, switching to a closer or richer source, abandoning an exhausted source, and traffic lanes that form on busy trails.
5. Performance: the grid must handle large maps at 60fps using typed arrays, double buffering and update regions.

## Ants and castes
1. Individual agents with a small brain: state machine or utility AI with senses (smell, touch, simple vision), needs (hunger, load, injury, age), personal thresholds, a memory of the last good food location, and a simple language of chemical signals and antennation.
2. Castes and ages: queen, workers (nurses, diggers, foragers, guards, undertakers, scouts), soldiers, males and virgin queens for nuptial flights. Workers change tasks as they age, and in response to colony demand, using response-threshold models. Division of labour must emerge, not be assigned.
3. Behaviours: foraging, tandem running to teach routes, group carrying, cutting leaves, farming fungus, herding aphids, grooming each other, trophallaxis (food sharing that spreads both information and disease), nest cleaning, brood care, digging, nest defence, raiding, retreating, bridging gaps by linking bodies, rafting in floods.
4. Life cycle: eggs, larvae, pupae and adults, with temperature-dependent development, feeding needs, and brood that can be eaten, moved, or lost.
5. The queen: egg-laying limited by food and health, ageing, and the dramatic event of her death. Colonies can have several queens with their own politics.
6. Genetics (light): caste potential and a few heritable traits that vary by colony and drift over generations, so different colonies develop different strengths.
7. Disease and parasites: spread by contact and food sharing, with grooming and quarantine behaviours that ants perform on their own. Undertakers carry the dead out.

## Player tools (soft control)
- **Pheromone brush:** paint attractant or repellent trails, scent markers and no-go zones. Ants may follow or ignore them depending on how well they match what they find on the ground.
- **Colony dashboard:** sliders for the desired mix of castes and for the balance between foraging, digging, nursing and defence. The colony only drifts toward these targets as fast as ants actually change roles.
- **Nest planner:** mark where you would like chambers, tunnels, ventilation shafts and new entrances. Diggers prioritise your marks if the colony has the workers and the need.
- **Interventions:** place food, drop a barrier, build a bridge, move the nest entrance, relocate a brood chamber, trigger a nuptial flight, order an expedition, declare a war target, evacuate in a flood, and fight a pest with counter-measures.
- **Observation tools:** click any ant to see its job, load, memory, age and recent history. Follow-cam. Heatmaps for each pheromone, traffic, food, danger and temperature. A charts panel for population by caste, food income and stores, brood count, deaths and their causes, trail efficiency, and territory area.
- **A Chronicle:** an automatically written colony diary in readable sentences ("The east trail died when the rain washed it away, and foragers took two days to find the sunflower seeds", "A spider took eleven workers from the north patch before the guards drove it off"). It should notice interesting things on its own and explain cause and effect.
- **Time controls:** pause, 1x up to 64x, single step, a timelapse mode that fast-forwards seasons, and an ant-eye zoom that goes in close.
- **Modes:** a sandbox with free interventions, a campaign of scenarios (establish a new colony as a lone queen, survive a harsh winter, outcompete a rival, recover from a flood, defend against a raid, colonise a garden, live beside humans), and a Terrarium mode that watches the colony run itself. Nothing is required.
- **Saves and branches:** save, load, branch a colony at any moment ("what if I had moved the entrance?"), and compare two branches on the same chart.

## Progression and goals
- Colony age, size milestones, and tech-like discoveries: new foraging strategies, new nest architecture, fungus farming, aphid herding, bridge building, and defensive structures. These are unlocked by the colony's behaviour, not by buying them.
- Achievements and optional challenges (survive three winters, reach 20,000 workers, hold off a raid without losing the queen, build a nest with a ten-chamber layout).
- A species encyclopedia that fills in as you meet new insects and rival ants.

## Feel and polish
- A beautiful macro-photography look: soft shadows, shallow depth, believable textures built from procedural noise, and gentle motion. The nest cross-section looks like a real ant farm, with warm earthy colours and glowing chambers.
- Ants animate legibly: walking, antennating, carrying, digging, fighting, grooming, with sensible leg motion and clear cargo.
- Ambient audio: a macro soundscape of wind, rain, soil, and distant insects, plus gentle sounds for digging, fights and the queen. Audio shifts with mood and danger.
- A calm, uncluttered UI that works at desktop and tablet sizes, with a "terrarium" mode that hides the UI. An onboarding flow that teaches by suggesting small experiments ("Paint a trail across the log and watch how the foragers react").

## Process (follow in order, commit to git after each phase)
Phase 1, Plan: write DESIGN.md with architecture, data models, the pheromone model, the ant brain and task allocation model, the energy and food economy, nest physics, and a table of every tunable with default, min, max and intended effect. Write TODO.md and keep it current.
Phase 2, Pheromone and movement core: the grid, deposit, evaporation, diffusion, gradient-following ants with noise, obstacles, and collision, all headless. Write Node unit tests for conservation of chemical amounts where it applies, bounds, determinism, and pathfinding. Write a "trail efficiency" benchmark that measures how quickly colonies discover and optimise shortest paths around obstacles in many random maps compared to A*. The system must reliably find near-optimal paths. All tests must pass.
Phase 3, Ants and brood: agents, castes, task allocation by response thresholds, the life cycle, feeding, trophallaxis, ageing and death. Tests for demographics, food flow, caste balance, and the queen. A headless run must show division of labour emerging and the colony recovering when a caste is removed.
Phase 4, Surface world: terrain, resources, weather, hazards, predators, rival colonies, with tests for each.
Phase 5, Nest: soil, digging decisions, chambers and tunnels, climate, flooding, cave-ins, waste handling. Tests for connectivity (every chamber reachable), structural rules, and climate behaviour. A headless run must show a nest growing sensibly without any player input.
Phase 6, Viability: write a headless runner that simulates many seeded colonies for several in-game years. Find settings where a default colony starts as a lone queen, survives, grows, builds a plausible nest, handles winter and shows variety between seeds, without collapsing, exploding past limits, or stagnating. Tune until at least 90 percent of 100 random seeds produce a healthy and different colony. Record results in VIABILITY.md.
Phase 7, Player tools: pheromone brush, dashboard, nest planner, interventions, with tests that each tool changes the sim in the intended direction and can never crash it.
Phase 8, Rendering and input: surface renderer, nest cross-section, camera, ant animation, HUD, inspector, charts, heatmaps.
Phase 9, Chronicle and encyclopedia: an event detector and a prose generator that writes varied, correct sentences about what happened and why. Write a variety scorer for the prose and fix repetitive templates. Read samples yourself and improve them. Record findings in CHRONICLE.md.
Phase 10, Sensitivity sweep: for every parameter, sweep from minimum to maximum across multiple seeds and measure the outcome (population, food income, trail efficiency, survival, extinctions). Produce SENSITIVITY.md. Each parameter must have a visible, meaningful effect, and no slider should instantly crash the world at moderate values. Fix parameters that do nothing, parameters that do too much, and any combination that produces NaN or runaway.
Phase 11, Emergence audit: run long timelapses and check that the behaviours listed above really appear: shortest-path discovery, source switching, trail lanes, bridging, division of labour, task recovery after losses, tandem running, fungus and aphid farming, raiding and defence. For any that fail to emerge, diagnose and adjust the rules, not just the numbers. Record findings in EMERGENCE.md.
Phase 12, Campaign and challenges: scenarios, goals, achievements, save and branching, with tests.
Phase 13, Browser playtest: use Playwright (install it if needed) to load the game, follow the onboarding, paint trails, plan the nest, trigger interventions, inspect ants, branch and compare, and screenshot every major screen in both views. Review the screenshots, list every visual or usability problem, fix them all, and repeat until clean. Check the console for errors on every run.
Phase 14, Performance: target 60fps with 20,000 ants, a large pheromone grid and a fully built nest on a mid-range laptop. Profile, use typed arrays, spatial grids, object pooling, level-of-detail rendering (individual ants when zoomed in, flowing particles when zoomed out) and a Web Worker for the sim if it helps. Test long runs for memory leaks.
Phase 15, Hardening: fuzz save and load, corrupt saves, extreme parameter combinations, window resize, tab backgrounding, and very long headless runs (50 in-game years).
Phase 16, Review: strict senior-engineer review of your own code. Remove dead code, duplication and magic numbers. Update the README with controls, features, the science behind the model, and how to run it.
Phase 17, Stretch: with remaining time add the best extras you can think of, such as army-ant style raids, leafcutter farming chains, nuptial flights that found new colonies in a persistent world, a "design a species" editor, supercolonies spanning a whole garden, a real-time comparison mode that runs the same colony with two different strategies, or a human-garden scenario with pesticides and sugar spills. Each needs tests and a viability check.

## Rules
- Never leave the game in a broken state. After every change, run the tests and load the game.
- Debug properly rather than working around failures.
- Prefer many small verified steps over big untested rewrites.
- Keep PROGRESS.md updated so work can resume cleanly if interrupted.
- Do not finish until Phase 16 is complete and the game has been run end to end without console errors. Then give me a short summary of what exists, the most surprising colony behaviour you saw during testing, and what you would build next.
