# Progress

## Current state

All 17 phases are built. The game runs from `index.html` with no install and no network calls.

## Latest measured results

- Viability: 98 of 100 seeds healthy and different, target 90. Median 471 adults at 3.5 years.
- Emergence: 13 of 13 behaviours emerge. See EMERGENCE.md.
- Sensitivity: 48 tunables, 0 failed runs, 2 flagged. See SENSITIVITY.md and DECISIONS.md.
- Long runs: 6 colonies over 50 years, 0 errors. 5 of 6 alive at year 49, and one died as a founding queen in year 0. Heap stayed flat.
- Trails: median x1.03 of A* returning, x1.16 outbound. On 1 of 40 maps the ants never found the food.
- Stretch: every designed species and scenario in STRETCH.md survived in at least 11 of 12 seeds, with no sim errors.
- Performance: see PERFORMANCE.md. The 60fps target is met in the nest. The surface is about 40fps in software rendering and has not been measured on a GPU.

## Known gaps

- Leafcutter farming is rival only. The player cannot play as leafcutters.
- Nuptial flights found daughter colonies on the same map. There is no larger persistent world.
- The strategy comparison is a second, unseen colony plotted on the charts, not two views side by side.
- Army ants appear only in The swarm scenario.
- Hands-off colonies mostly survive Crimson tide and The swarm, so both may be too easy.
- No crowding or congestion rule in the spatial grid.

## Next

See the known gaps. A real GPU frame rate measurement would settle the open performance question.

## Environment notes

- `git` is at `%LOCALAPPDATA%\GitHubDesktop\app-3.3.8\resources\app\git\cmd\git.exe` (not on PATH).
- Playwright browsers are installed inside node_modules (`PLAYWRIGHT_BROWSERS_PATH=0`).
