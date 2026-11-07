# Performance

## Simulation, headless

One tick per three frames at 1x, so the budget per tick at 1x is 50 ms if nothing else ran.

| Workers | ms per tick | Highest speed that holds 60fps, with 8 ms left for drawing |
| --- | --- | --- |
| 1000 | 0.27 | about 94.7x |
| 5000 | 0.71 | about 36.9x |
| 20000 | 5.63 | about 4.6x |

## Rendering, 20,000 ants, Chromium headless at 1366 by 800

Frame times include the simulation at 1x. Headless Chromium draws canvas in software, so this is pessimistic against a laptop with a GPU.

| View | Ants drawn | Median frame, ms | 95th percentile, ms |
| --- | --- | --- | --- |
| surface, whole map | 4580 | 26.7 | 42.1 |
| surface, mid zoom | 2900 | 22.9 | 37.4 |
| surface, close | 709 | 22.7 | 82.4 |
| nest, whole | 19113 | 16.3 | 19.2 |
| nest, close | 9549 | 16.4 | 19.0 |

