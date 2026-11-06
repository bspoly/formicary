# Decisions

Every judgement call, with the reason.

1. **CLAUDE.md imports CLAUDE-ant.md.** The project instructions were supplied as `CLAUDE-ant.md`. A one-line `CLAUDE.md` imports it, so future sessions load it automatically and the original file is untouched.
2. **Git from GitHub Desktop.** `git` is not on PATH on this machine, and the rules forbid global installs. The commits use the copy bundled with GitHub Desktop and the identity already in the user's global git config.
3. **Playwright browsers live in node_modules.** `PLAYWRIGHT_BROWSERS_PATH=0` keeps Chromium inside the repo, to respect "do not install anything global". Tools set this variable themselves.
4. **The folder list merges the prompt and CLAUDE-ant.md.** The prompt lists `ecology` and CLAUDE-ant.md does not. The CLAUDE-ant.md layout is the more detailed one, so ecology lives in `/src/surface`.
5. **A bundled classic script for the browser.** Browsers refuse to load ES modules from `file://`, but the game must run by opening `index.html`. `dist/formicary.js` is built by esbuild from the ES modules and is committed, so double-clicking works and no build step is required to play. A test fails if the bundle is older than its sources.
6. **Plain-data world.** The world has no class instances or closures. Saves, branches and determinism hashing all become simple walks over the data.
7. **Rival colonies have an abstract home.** Their surface ants are real agents with real chemistry, but their underground life is a small model (stores, brood cohorts, queen health). Simulating several full nests costs too much and adds little, because the player never sees them.
8. **Navigation in the nest uses distance maps.** A chamber's scent diffusing through a long tunnel would take many thousands of ticks and vanish numerically. A breadth-first distance map from each chamber type is the steady state of such a scent in shape, and costs nothing per ant. It is only recomputed when the nest changes.
9. **Path integration is allowed.** A trail-only ant is lost whenever the trail fades. Real ants have a vector to the nest, so the model does too. Trails still decide the route, as the benchmark shows.
10. **The player's starting state is a claustral foundress in a just-dug chamber.** The dig itself would take a long time to watch and teaches nothing.
11. **Calendar compression.** Real ants take weeks to develop and queens live for decades. Game years are compressed to 40 days, so a worker lives about 1.5 years and a queen about 15 years. The biology keeps its ratios, not its absolute times.
