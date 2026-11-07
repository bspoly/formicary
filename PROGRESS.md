# Progress

## Current state

All 17 phases are built, plus a settings screen and world options. The game runs from `index.html` with no install and no network calls.

## Latest measured results

- Viability: 100 of 100 seeds healthy and different, target 90. Median 448 adults at 3.5 years.
- Emergence: 13 of 13 behaviours emerge. See EMERGENCE.md.
- Sensitivity: 48 tunables, 0 failed runs, 3 flagged. See SENSITIVITY.md and DECISIONS.md.
- Long runs: 6 colonies over 50 years, 0 errors. 5 of 6 alive at year 49, and one died as a founding queen in year 0. Generated before resting ants began to spread through rooms. A 20 year rerun after it had 0 errors, with its 5 listed colonies alive at year 19.
- Browser: a lone queen grown to 463 adults from file://, on the game's own loop, with no console errors. See `npm run grow`.
- Trails: median x1.03 of A* returning, x1.16 outbound. On 1 of 40 maps the ants never found the food.
- Stretch: every designed species, world preset and scenario in STRETCH.md survived in at least 11 of 12 seeds, with no sim errors. Gentle has a median of 361 adults at 2.5 years, Standard 218 and Harsh 158.
- Flicker at 64x, in brightness levels travelled per second: always on 134, steady 7, off 16.
- Chronicle: variety scores of about 76 to 81 on the seeds printed by the final run. CHRONICLE.md comes from the run before it.
- Performance: see PERFORMANCE.md. The 60fps target is met in the nest. The surface is about 30 to 50fps in software rendering and has not been measured on a GPU.

## Known gaps

- Daughter colonies almost always land at the map edge, because a flight outruns the map. In a probe of 10 seeds over 8 years, 7 of 8 were within 6 cells of the edge, and 1 sat on a blocked cell.
- Dead colonies keep their slot, and the map holds 5 colonies ever, so a world can run out of room for daughters for good.
- Map size is not offered as a world option, because a larger map is untested.
- Leafcutter farming is rival only. The player cannot play as leafcutters.
- Nuptial flights found daughter colonies on the same map. There is no larger persistent world.
- The strategy comparison is a second, unseen colony plotted on the charts, not two views side by side.
- Army ants appear only in The swarm scenario.
- Hands-off colonies mostly survive Crimson tide and The swarm, so both may be too easy.
- No crowding or congestion rule in the spatial grid.
- In the nest view, a busy nursery can show nurses in straight lines along its edges, which looks a little mechanical.

## Next

See the known gaps. A real GPU frame rate measurement would settle the open performance question.

## Environment notes

- `git` is at `%LOCALAPPDATA%\GitHubDesktop\app-3.3.8\resources\app\git\cmd\git.exe` (not on PATH).
- Playwright browsers are installed inside node_modules (`PLAYWRIGHT_BROWSERS_PATH=0`).
