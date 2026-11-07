# Progress

## Current state

All 17 phases are built, plus a settings screen, world options, three map sizes, a minimap, a skip for the founding wait, scenarios tuned against a bot, and a tool to seal the doors. The game runs from `index.html` with no install and no network calls.

## Latest measured results

- Viability: 98 of 100 seeds healthy and different, target 90. Median 502 adults at 3.5 years. Both failures were founding queens with at most 6 adults, dead within 40 days.
- Emergence: 13 of 13 behaviours emerge. See EMERGENCE.md.
- Sensitivity: 49 tunables, 0 failed runs, 3 flagged. See SENSITIVITY.md and DECISIONS.md.
- Long runs: 6 colonies over 50 years, 0 errors, all 6 alive at year 49. In the run before sleeping ants began waking to eat, 2 of 6 had died, though that cause was never traced. Heap stayed between 18 and 62 MB.
- Browser: a lone queen grown to 631 adults in 77 seconds of real time, from file://, on the game's own loop, with no console errors. See `npm run grow`.
- Tools: playing with everything that helped gave 19% more adults and 24% more food than hands off, and was better on 14 of 16 seeds. See BOT.md. In scenarios on seeds not used to set them, hands off won 32%, usual habits 59%, and playing to the scenario 76%. BOT.md has each one, from 24 seeds. On 96 fresh seeds, The swarm was 42%, 61% and 68%, and Crimson tide 32%, 54% and 68%, each within about 10 points.
- Trails: median x1.03 of A* returning, x1.16 outbound. On 1 of 40 maps the ants never found the food.
- Stretch: every designed species, world preset, map size and scenario in STRETCH.md survived in at least 11 of 12 seeds, with no sim errors. At 2.5 years the median colony has 416 adults on Gentle, 289 on Standard and 176 on Harsh, and 342 on a Large map and 333 on a Huge one.
- Flicker at 64x, in brightness levels travelled per second: always on about 133. Steady measured between 4 and 13 across runs, and off between 5 and 17.
- Chronicle: mean variety score 78.4 of 100. CHRONICLE.md holds an earlier hand review.
- Performance: see PERFORMANCE.md. The 60fps target is met in the nest. The surface is about 25 to 55fps in software rendering and has not been measured on a GPU.

## Known gaps

- Leafcutter farming is rival only. The player cannot play as leafcutters.
- Nuptial flights found daughter colonies on the same map. There is no larger persistent world.
- The strategy comparison shows the second colony as a small live picture beside the main view and on the charts. It is not a full split screen.
- Army ants appear only in The swarm scenario.
- Hands off still wins about 4 in 10 of The swarm, and more than half of The lone queen.
- No person has played the tuned scenarios yet. All of the balance rests on a simple bot.
- Painting trails helps in the short run but not over years, on a map where half the food rots unfound.
- The `floodRate` row of the sweep says little, because its test conditions kill colonies by themselves.
- No crowding or congestion rule in the spatial grid.
- In the nest view, a busy nursery can show nurses in straight lines along its edges, which looks a little mechanical.

## Next

Watching a person play the scenarios. A real GPU frame rate measurement would settle the open performance question.

## Environment notes

- `git` is at `%LOCALAPPDATA%\GitHubDesktop\app-3.3.8\resources\app\git\cmd\git.exe` (not on PATH).
- Playwright browsers are installed inside node_modules (`PLAYWRIGHT_BROWSERS_PATH=0`).
