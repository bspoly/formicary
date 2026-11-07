# Performance

## Simulation, headless

One tick per three frames at 1x, so the budget per tick at 1x is 50 ms if nothing else ran.

| Workers | ms per tick | Highest speed that holds 60fps, with 8 ms left for drawing |
| --- | --- | --- |
| 1000 | 0.25 | about 103.5x |
| 5000 | 0.66 | about 39.3x |
| 20000 | 4.82 | about 5.4x |

## Rendering, 20,000 ants, Chromium headless at 1366 by 800

Frame times include the simulation at 1x. Headless Chromium draws canvas in software, so this is pessimistic against a laptop with a GPU.

| View | Ants drawn | Median frame, ms | 95th percentile, ms |
| --- | --- | --- | --- |
| surface, whole map | 4798 | 18.0 | 23.0 |
| surface, mid zoom | 4053 | 19.7 | 22.5 |
| surface, close | 803 | 40.7 | 47.7 |
| nest, whole | 19006 | 16.5 | 19.4 |
| nest, close | 14066 | 16.5 | 19.3 |

## What was found by profiling

- The sim spends its time in neighbour queries, nest walking and per-ant upkeep. A Math.pow per ant per tick, for a value shared by the whole colony, was removed.
- Rendering was dominated by drawing every ant in full whenever zoom allowed it. 4,600 detailed ants cost 90 ms a frame, against 9 ms for everything else on the surface put together. Level of detail now depends on how many ants are on screen as well as on zoom, and a per-ant gradient became a flat body and a highlight.
- Past 8,000 visible ants, oriented dashes give way to plain rectangles. This took the crowded nest from about 40 ms to 16 ms a frame.
- The renderer sheds three decorative full-screen effects if its own frame rate falls below 42, and restores them when it has headroom.
- A Web Worker for the sim was not used. Sharing the world with the renderer without copying needs SharedArrayBuffer, which browsers refuse on file:// pages, and running by opening index.html is a hard requirement. The sim already costs under 2 ms per frame at 1x with 20,000 ants, so it would add little at normal speed. At high speeds the sim runs as fast as its frame budget allows, and the bar shows the speed actually reached.

## What this does and does not show

These numbers come from headless Chromium with no GPU, so every pixel is drawn in software on the CPU. The surface view at 20,000 ants runs at about 25 to 55fps here, depending on zoom, and the nest view at about 60fps. A laptop with a GPU should do better on the surface, where the remaining cost is image scaling and blending, but that has not been measured, so the 60fps target on the surface is not confirmed.

