# Progress

## Current state

All 17 phases are built, plus a settings screen, world options, three map sizes, a minimap, a skip for the founding wait, scenarios tuned against a bot, a tool to seal the doors, and painted trails that ants follow and learn to trust properly (decisions 65 to 70). The game runs from `index.html` with no install and no network calls.

## Latest measured results

- Viability: 98 of 100 seeds healthy and different, target 90. Median 511 adults at 3.5 years. Both failures were founding queens with at most 6 adults, dead within 40 days.
- Emergence: 13 of 13 behaviours emerge. See EMERGENCE.md.
- Sensitivity: 49 tunables, 0 failed runs, 1 flagged (`rainFrequency`, by design). See SENSITIVITY.md and DECISIONS.md.
- Long runs: 6 colonies over 50 years, 0 errors, all 6 alive at year 49. Heap stayed between 19 and 68 MB. Two earlier deaths in these runs were never traced. Sleeping ants starving beside food, since fixed, is one likely cause, and ants circling the map edge until they starved (decision 69) is another.
- Browser: a lone queen grown to 648 adults in 62 seconds of real time, from file://, on the game's own loop, with no console errors. See `npm run grow`.
- Tools: playing with everything that helped gave 30% more adults and 30% more food than hands off, and was better on 13 of 16 seeds. See BOT.md. In scenarios on seeds not used to set them, hands off won 38%, usual habits 66%, and playing to the scenario 79%. BOT.md has each one, from 24 seeds. On 96 fresh seeds, The swarm was 42%, 55% and 71%, and Crimson tide 40%, 57% and 75%, each within about 10 points.
- Painting: a clear painted line to unfound food in a grown colony on day 60 is found within three days in 11 of 24 colonies, against 6 unpainted, and 17 of 24 bring home more food than their twin. Before the fix, 5 of 24 against 3, and painting cost food. Over 2.5 years painting changes little (BOT.md), for the reasons in decision 68.
- Trails: median x1.03 of A* returning, x1.17 outbound. The ants found the food on all 40 maps.
- Stretch: every designed species, world preset, map size and scenario in STRETCH.md survived in at least 11 of 12 seeds, with no sim errors. At 2.5 years the median colony has 410 adults on Gentle, 279 on Standard and 175 on Harsh, and 367 on a Large map and 359 on a Huge one.
- Flicker at 64x, in brightness levels travelled per second: always on about 133. Steady measured between 4 and 13 across runs, and off between 5 and 17.
- Chronicle: mean variety score 78.4 of 100. CHRONICLE.md holds an earlier hand review.
- Performance: see PERFORMANCE.md. The 60fps target is met in the nest. The surface is about 25 to 55fps in software rendering and has not been measured on a GPU.

## Known gaps

- Leafcutter farming is rival only. The player cannot play as leafcutters.
- Nuptial flights found daughter colonies on the same map. There is no larger persistent world.
- The strategy comparison shows the second colony as a small live picture beside the main view and on the charts. It is not a full split screen.
- Army ants appear only in The swarm scenario.
- Hands off still wins about 4 in 10 of The swarm and of Crimson tide, and about half of The lone queen.
- No person has played the tuned scenarios yet. All of the balance rests on a simple bot.
- Painting trails finds food and sends the colony somewhere new, but adds little over years: 90% of trips already come home with food, and the time goes on walks to sites the colony knows (decision 68).
- The `floodRate` row of the sweep says little, because its test conditions kill colonies by themselves.
- Comparisons of tools on 16 seeds are noisy. The paint and map-edge changes, which have nothing to do with either tool, moved the foraging slider from +9% to +25% and defence from +18% to +4%.
- No crowding or congestion rule in the spatial grid.
- In the nest view, a busy nursery can show nurses in straight lines along its edges, which looks a little mechanical.

## Next

Watching a person play the scenarios. A real GPU frame rate measurement would settle the open performance question.

## Environment notes

- `git` is at `%LOCALAPPDATA%\GitHubDesktop\app-3.3.8\resources\app\git\cmd\git.exe` (not on PATH).
- Playwright browsers are installed inside node_modules (`PLAYWRIGHT_BROWSERS_PATH=0`).
