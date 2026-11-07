# Formicary

An ant colony simulator and management game for the browser. You cannot command a single ant. You guide a living superorganism by changing the smell of the ground, the balance of its jobs and the shape of its nest, and then you watch what it makes of that. No ant knows the plan. There is no plan.

## How to run it

Open `index.html` in a browser. That is all: there is nothing to install, and the game never touches the network.

To work on it, you need Node:

```bash
npm install
```

```bash
npm start
```

## How to play

You start with a lone queen sealed under the ground, living off her own body while she raises her first few workers. Press **Nest view** to see her. A short series of suggested experiments walks you through the rest, and you can dismiss it at any time.

Time is slow at first: the first worker takes about 16 minutes at normal speed. Try 8x, or press **Skip to the first worker**, which runs those days quickly and hands back normal speed when she emerges.

### Your tools

Everything you do is a suggestion. The colony decides how far to follow it.

| Tool | What it does |
| --- | --- |
| Paint trail, repellent, no-go zone, scent marker | Changes the smell of the ground. Ants decide once per trip whether to follow paint, then keep to it. The colony trusts paint as far as it has led its followers to food, and stops trusting it if it leads nowhere. Paint is best for leading the colony somewhere new. It shows on the ground as a pale green wash, and repellent as violet, both fading as the scent does. |
| Colony tab sliders | Changes how urgent a job feels. Ants still choose for themselves, so the colony drifts, it does not jump. |
| Mark a chamber, tunnel, shaft or entrance (nest view) | Diggers come when they can spare the effort. |
| Place food, barrier, bridge | Changes the world. Ants still have to find the food and work out the way round. |
| Expedition | Lays a scented road and encourages scouting. |
| War target | Sends a party, for a few days, against a rival. |
| Nuptial flight | Makes the colony favour winged young, and tells any that are ready to go on the next fair day. |
| Evacuate | Raises the alarm and sets nurses carrying brood to the highest room. |
| Seal the doors | Workers plug the doors, which takes a while. Raiders find nothing to take and floods stay out, but nobody leaves and no food comes in, so a colony that stays shut starves. |
| Counter a pest | Clears small pests outright, and only hurts large ones. |
| New entrance | Diggers cut a new way out. Only then does it open. |
| Move the brood | Makes a room the favoured nursery. Nurses carry the brood there, one at a time. |

### Controls

| Input | Action |
| --- | --- |
| Drag, or two fingers | Pan |
| Wheel, or pinch | Zoom |
| Click with Look selected | Inspect an ant, then Follow it home |
| Space | Pause |
| 1 to 7 | Speed, from 1x to 64x |
| . | One tick |
| V | Switch between surface and nest |
| U | Hide or show the interface |
| Esc | Close Settings |
| Esc | Drop the current tool and selection |

**Settings**, in the top bar and the main menu, has day and night lighting, graphics quality, volume and hints. They apply at once, are remembered on this machine, and never change the colony. Lighting has three modes: always on, steady at high speed (the default, which fades day and night out from about 8x so that fast play does not flicker), and off, which keeps the picture in daylight while ants keep their own hours.

The **Timelapse** button runs as fast as your machine can, for watching seasons pass. **Ant eye** goes in close. Every chemical, traffic, food, ground height, temperature and humidity has a heatmap, in the menu at the top.

### Modes

- **A lone queen**: sandbox, with every tool free.
- **An established colony**: start with a working nest and sixty workers.
- **Terrarium**: no interface and no goals. Watch it run itself.
- **The map**: Standard is 256 cells across, Large is 512 and Huge is 768, with the same density of food and features at every size. Bigger maps have room for more colonies, and a minimap for finding your way around.
- **The world**: on the main menu, choose Gentle, Standard or Harsh, and how many rivals. Advanced exposes every value in the simulation, and warns where testing saw colonies die. The options are saved with the colony, and scenarios keep their own rules.
- **Design a species**: choose speed, strength, size, bite, toughness and boldness. Everything you ask for raises what every ant burns.
- **Scenarios**: found a colony, survive a harsh winter, outcompete a rival, recover from a flood, hold off raiders, colonise the garden, live beside a gardener, or outlast a swarm of army ants. Each has a deadline, and a colony left alone usually fails. Free food is not available, and if you lose, the Goals tab says what might have helped.

The Goals tab tracks discoveries, which cannot be bought and appear when the colony starts doing a thing, and achievements. The Species tab fills in as your ants meet other creatures. The Chronicle tab is a diary the game writes for you.

**Saves and branches.** The Saves tab can save, export, import and branch. A branch keeps this exact moment, so that you can go back and try something else, then plot both futures on the same chart.

**Parallel colonies.** The Charts tab can start a copy of your colony that runs alongside the real one, untouched. Whatever you do from then on is the only difference between them. A small live picture shows the same ground in the other colony, and the chart shows what it was worth.

## The science behind it

Each of these is a rule an ant follows, not a behaviour that was written down. See [DESIGN.md](DESIGN.md) for the details, and [EMERGENCE.md](EMERGENCE.md) for measurements of each.

- **Stigmergy and shortest paths** (Goss and Deneubourg, 1989). Ants lay less trail the further they are from where they started, and ants on shorter routes complete more trips. So traffic settles on the shorter route, with nothing comparing routes. Ants choose between scents using the Deneubourg choice function.
- **Path integration.** Real desert and garden ants keep a running vector home. Without it a trail has no direction on it.
- **Traffic lanes** (Couzin and Franks, 2003). Laden ants turn less, and unladen ants give way. Lanes appear on busy trails, and no rule mentions them.
- **Recruitment** (Seeley; Detrain and Deneubourg). Foragers report on their trips when they get home, and nestmates who hear of something better than they know go there instead. This is how a colony leaves a poor source for a better one, where trails alone would lock it in.
- **Response thresholds** (Bonabeau, Theraulaz and Deneubourg, 1996). Each worker has its own threshold for each job, and each job's stimulus falls as more ants do it. Division of labour, and recovery from losing a whole caste, both come out of this. Young ants stay with the brood and old ants take the risky jobs outside: temporal polyethism.
- **Trophallaxis.** Ants share food by mouth. It also moves news and disease.
- **Social immunity.** Ants groom each other, and sick ants walk away from the nest to die alone. Undertakers respond to the smell of death rather than to death itself, as Wilson showed with oleic acid.
- **Army ant bridges** (Reid et al., 2015). An ant at the edge of water may step on and hold on, turning itself into ground. It lets go when traffic stops using it.
- **A well-fed queen lays more.** A queen's output follows how well the workers feed her, so a colony that gathers more also grows faster.
- **Foraging range.** Foragers from a big colony go further, as they do in real colonies, and pay for it in longer trips.
- **Supercolonies.** Daughters of a nuptial flight smell like home, so they do not fight their parent or each other, and you cannot declare war on them. Real invasive ants spread this way, when nestmate recognition stops marking a border.
- **Plugging the doors.** Many ants block their nest entrances when army ants raid (LaMon and Topoff, 1981). It keeps raiders out, and it stops all foraging until the doors are dug out again.
- **Army ant bivouacs.** Army ants have no nest. The colony hangs together as a living camp, and every few days all of it moves on.
- **Tandem running** (Franks and Richardson, 2006). In small colonies, where trails are too faint to work, one ant leads another, and waits when she falls behind.

Calendar times are compressed. A year is 40 in-game days, so a worker lives about a year and a half and a queen about fifteen. The ratios are kept, not the absolute times.

## The numbers

Each of these is measured by a tool in this repository, not estimated.

| Measurement | Where |
| --- | --- |
| Colony survival, growth and variety across 100 random seeds | [VIABILITY.md](VIABILITY.md), `npm run viability` |
| Effect of every tunable, from minimum to maximum | [SENSITIVITY.md](SENSITIVITY.md), `npm run sweep` |
| Each promised emergent behaviour, measured | [EMERGENCE.md](EMERGENCE.md), `npm run emergence` |
| Diary variety, with samples read by hand | [CHRONICLE.md](CHRONICLE.md), `npm run chronicle` |
| Speed at 20,000 ants, simulation and rendering | [PERFORMANCE.md](PERFORMANCE.md), `npm run bench` |
| Fifty-year runs, with invariants and memory checked | [LONGRUNS.md](LONGRUNS.md), `npm run longrun` |
| Designed species, world presets, map sizes and the harder scenarios, across many seeds | [STRETCH.md](STRETCH.md), `npm run stretch` |
| Whether each player tool actually helps, played by a bot on matching seeds | [BOT.md](BOT.md), `npm run bot` |
| Route length against A* on random maps | `npm run trails` |
| A real browser driven through every screen, with screenshots | `npm run playtest` |
| A lone queen grown to a thriving colony in a browser, from `file://` | `npm run grow` |

## For developers

```bash
npm test
```

```bash
npm run lint
```

The simulation runs headless in Node with no DOM, and the world is plain data: no classes, no closures. That is why saving is a walk over a tree, a branch is a deep copy, and a test can check that the same seed gives the same colony, byte for byte. All randomness comes from a seeded generator, and the diary has its own, so reading a colony's story can never change it. The browser loads `dist/formicary.js`, because browsers refuse ES modules from `file://`. `npm run build` makes it, and a test fails if it is out of date.

`DESIGN.md` is the model, `DECISIONS.md` is every judgement call and why, and `CLAUDE-ant.md` holds the project rules.
