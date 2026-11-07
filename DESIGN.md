# Formicary design

This document is the reference for the simulation. It explains the data model, the rules every ant follows, and why those rules were chosen. Tunables live in `src/data/tunables.js` and the table at the end of this file is generated from it (`npm run docs:tunables`).

## 1. Architecture

The simulation is **plain data plus pure-ish system functions**.

- `world` is a tree of plain objects, arrays and typed arrays. It holds no closures and no class instances. That one choice makes saves, branches, determinism hashes and headless runs almost free: a save is a walk over the tree, a branch is a deep copy of it.
- Systems are functions of the form `stepX(world)`. They live in the folder that owns the concept and read tunables from `world.params`.
- Derived caches (spatial grids, navigation distance maps, resource lookup grids) live in `world.cache`, are never serialised, and are rebuilt on demand.
- Rendering and UI only read `world`. All player actions go through a queue of commands in `world.commands`, applied at the start of a tick, so a recorded command list replays byte for byte.
- All randomness comes from `world.rng`. The chronicle has its own stream, `world.chronicle.rng`, so changing the prose can never change a colony.

```
main.js -> game loop -> stepWorld(world) -> systems
                     -> render(world)    -> canvas
                     -> ui(world)        -> DOM
```

### Tick order

1. Apply queued player commands.
2. Advance the calendar and weather.
3. Update surface moisture, flood water and the blocked mask (coarse cadence).
4. Update pheromone fields (every `PHEROMONE_INTERVAL` ticks).
5. Rebuild spatial grids.
6. Update colony needs (stimuli) on a cadence.
7. Step every ant.
8. Step brood, queens, disease and demographics.
9. Step nest climate, flooding, structure.
10. Step ecology: resources, aphids, hazards, rival colonies.
11. Run chronicle detectors, sample stats.

### Time and space

- One tick is one simulated step. 600 ticks make a day and 10 days a season, so a year is 24,000 ticks. At 1x (20 ticks per second) a day lasts 30 seconds and a year 20 minutes.
- The surface is a 256 by 256 grid by default, each cell about one ant length. The nest is a 160 by 100 side-on grid at the same scale.
- Ant positions are continuous floats. Each ant has a `layer`: 0 surface, 1 nest, 2 abstract home (see rivals).

## 2. Data model

- **Ant pool** (`src/ants/pool.js`): struct of arrays with fixed capacity (32,768), a free list and a generation counter per slot. Fields include position, heading, layer, colony, caste, task, state, age, lifespan, crop, load, load type, health, infection, memory of a food location, steps since the last landmark, per-task response thresholds, and a small history ring for the inspector.
- **Brood pool** (`src/brood/brood.js`): stage, progress, hunger, fed amount, location, infection.
- **Colony** (`src/colony/colony.js`): species, genome, food stores, ledger, stimuli, policy (dashboard), stats. The player colony owns a full nest. Rival colonies use an abstract home.
- **Surface** (`src/surface/terrain.js`): terrain, elevation, solid, speed and persistence maps, moisture, water, bridge cells, mounds.
- **Nest** (`src/nest/nest.js`): soil type, hardness work, moisture, temperature, humidity, water, chamber ids, chambers, entrances, dig plan.
- **Resources, hazards, corpses**: plain object lists with stable ids.

## 3. Pheromone model

Each chemical is a field: a double-buffered `Float32Array`, plus a chunk activity map. Every field has its own evaporation rate, diffusion rate and maximum (see `src/pheromone/fields.js`).

| Field | Scope | Purpose |
| --- | --- | --- |
| food | per colony, surface | laid by laden ants, followed by unladen ants |
| home | per colony, surface | laid by outbound ants, followed by returning ants |
| recruit | per colony, surface | short-lived burst at a good source or a big item |
| identity (territory) | per colony, surface | colony smell, marks territory, friend or foe |
| alarm | shared, surface | fast volatile panic signal |
| danger | shared, surface | slow persistent memory of where ants died |
| death | shared, surface | oleic-acid style corpse scent, drives undertakers |
| attract, repel | shared, surface | the player's brush |
| brood, queen, death, alarm | nest | scent inside the nest |

**Update rule.** For every active cell, a fraction `d` of the chemical flows out, split between four neighbours by weights biased by the wind. Flow towards a solid cell or off the map stays where it was. That gives a conservative diffusion: the new value is a convex combination of old values, so it cannot overshoot the local maximum and the total cannot grow. Evaporation multiplies by `1 - e`, where `e` depends on the chemical and is scaled by the cell's persistence (dry stone holds scent, wet ground washes it out) and by rain. Chunks with nothing left are put to sleep so that large empty maps cost nothing.

**Deposit rule.** An ant deposits `base * q * exp(-steps / lambda)`, where `steps` counts distance since the ant's last landmark (nest for home trail, food for food trail) and `q` is food quality for food trails. This has two effects, and both matter:

1. Deposits form a true gradient that points back along the path to the landmark.
2. Ants on a shorter path arrive at the far end with a smaller `steps`, so they deposit more. Shorter paths also complete more round trips. This is the differential path length effect of Goss and Deneubourg (1989), the mechanism behind shortest-path discovery in *Lasius niger*.

**Sensing and steering.** An ant samples a field at three points ahead (left, front, right). It chooses using the Deneubourg choice function: `P(i) = (k + c_i)^n / sum (k + c_j)^n`, with `n = 2`. Small `k` makes ants sensitive to weak trails. A little noise is always added, and this noise is what allows ants to find shortcuts and new sources. Ants have personal noise values, so some are loyal and some wander.

**Path integration.** Real desert and garden ants keep a running vector to the nest. Returning ants blend the home gradient with a slightly noisy home vector and fall back on wall following when an obstacle blocks them (a small version of the Bug algorithm). When the trail and the vector disagree, the trail wins, since it encodes a route known to work. The edge of the map is not an obstacle: an ant that meets it turns back like a reflection and lets go of any wall it was following. Treated as a wall, it surrounded home, so the Bug rule of letting go once closer to home than the point of contact never came true, and a homing ant could circle the map until it starved.

**Lanes.** Following Couzin and Franks (2003): laden ants turn less and do not give way. Unladen ants try to avoid an oncoming laden ant. With no rule mentioning lanes, a busy trail splits with returning ants in the centre and outbound ants on the flanks.

## 4. Ant brain

An ant has a caste, a task and a state. The task says what kind of work it is engaged in, and the state says what it is doing this tick.

**Senses.** Smell (field samples), touch (spatial grid neighbours within one cell), near vision (resource halo grid and hazard proximity), landmark memory (one remembered food location).

**Needs.** Crop (fullness of the social stomach), load, health, infection, age.

**Priority order** each tick: emergency (drowning, fighting, fleeing), hunger, the current task's state machine.

**Surface states.** Search (follow food trail, memory, or a correlated random walk), harvest, return (home trail plus vector, depositing food trail), group carry, tandem lead and follow, guard, fight, flee, raid, carry corpse, bridge, raft, nuptial flight.

**Nest states.** Walk (descend a distance map), rest, eat, nurse, dig, carry soil, unload, tend fungus, carry waste, carry brood.

### Task allocation

Task allocation uses the fixed response-threshold model of Bonabeau, Theraulaz and Deneubourg (1996), with reinforcement.

- Each colony computes a stimulus `s_j` for every task from what its members could plausibly sense: hungry brood, stored food per ant, crowding, alarm, corpses, unfinished dig marks. Every stimulus falls as more ants perform that task.
- Each worker holds personal thresholds `t_j`: a colony genome value, plus individual noise, multiplied by an age factor (young ants find nursing easy, old ants find foraging easy).
- When an ant is between jobs it may reconsider. It engages task `j` with probability `s_j^2 / (s_j^2 + t_j^2)`, and performing a task slowly lowers the threshold for it while others rise.
- There is exactly one function that changes an ant's task, `reconsiderTask` in `src/ants/tasks.js`. Nothing else may write the task field for a living worker. A test enforces this.

### Recruitment

Trails tell an ant where others went, not whether it was worth it, so trails alone lock a colony to whatever it found first. A returning forager therefore reports its trip: the load quality divided by trip length plus a fixed overhead, kept in a short ring of recent reports. On departure an ant may hear of something better than it remembers and switch, or may set out as an explorer with no memory at all. Paint draws the curious, in proportion to how well the player's paint has paid off. See `src/ants/recruitment.js`.

The dashboard only multiplies stimuli. So a player who wants more foragers makes food feel scarcer to the colony, and the colony drifts in that direction as fast as ants change roles.

## 5. Food and energy economy

One unit of food feeds one worker for about 4 days. A worker's crop holds 1 unit.

**Conservation.** For every colony, at every moment:

```
initialFood + foraged + recycled = stores + crops + loads + fungus + metabolised + broodFed + spoiled + lost
```

The ledger uses Float64 for both sides and is checked by property tests. Food enters only through foraging (the world's resources) and leaves only through the listed channels. Player "place food" adds a resource to the world, which ants still have to carry home.

- **Metabolism** is proportional to size, scaled by temperature (a Q10 style curve), and much lower for dormant ants.
- **Stores** come in two kinds, dry (seeds, keeps) and wet (protein, sugar, spoils with heat and humidity). Stored food over the capacity of storage chambers spoils faster.
- **Trophallaxis.** Hungry ants solicit from neighbours with full crops. This moves food and also infection.
- **Laying.** A queen's output rises with colony size, falls when reserves are short, and rises again when they are far above need, up to 2.5 times with 36 days of food in hand. Food is therefore what the player can use to speed up growth.
- **Brood.** Larvae need feeding over their development. If stores run out, nurses eat eggs and young larvae. Part of that energy returns through `recycled`, which by construction is less than what was spent.
- **Fungus.** Substrate is carried to a fungus chamber, grows into biomass when humidity and temperature suit it, and gardeners harvest it into stores. Conversion efficiency is below one, the rest being spoilage.
- **Aphids.** Herds produce honeydew. Tended herds produce more and grow. Untended herds shrink and attract ladybirds.

## 6. Nest physics

- **Soil.** Layers of topsoil, loam, clay, stone patches and a water table. Each type has a hardness (work per cell) and a structural strength.
- **Digging.** Excavation happens one cell at a time at a frontier: soil touching reachable air. Removed soil goes up to the surface as a pellet and builds the mound. So nest growth costs real labour and is limited by traffic.
- **Where to dig.** When a digger finds no open work it perceives the colony's greatest unmet chamber need, samples candidate sites, and scores them by depth preference for that chamber type, soil hardness, distance to the nearest tunnel, closeness to other chambers, water table, moisture and player marks. It lays down a dig plan (the stigmergic dig mark). Others find work on that plan through the frontier distance map. The player's marks are strong bias, but only if there are diggers and a need.
- **Chamber needs.** Nursery: brood per cell. Storage: food per cell. Queen: exists. Waste: waste load. Graveyard: corpses. Hibernation: autumn and population. Guard: alarm history. Fungus: substrate seen.
- **Connectivity.** After every topology change a flood fill runs from the entrances. A chamber that cannot be reached is marked collapsed, and any ants left inside are killed (cause: entombed). That is what keeps the connectivity invariant true.
- **Cave-ins.** Each day, each chamber may suffer a roof fall with probability rising with span, moisture and weak soil, and falling with strength. Ants under falling soil die, except a queen, who is bruised and scrambles clear unless the whole room is gone. Doorways are braced by traffic and fall last, so a roof fall alone does not seal a room, and diggers treat the rubble as work to repair.
- **Climate.** Soil temperature follows a damped seasonal wave with depth: `T(d) = Tmean + A * exp(-d / D) * sin(season - d / D)`. Ants add warmth, ventilation moves air temperature towards the surface. Humidity rises with soil moisture and falls near ventilation. Brood development and fungus depend on both. Nurses move brood towards the warmest suitable chamber.
- **Flooding.** Surface water at an entrance pours in. Water runs down through air cells and drains slowly through the soil. Ants in deep water drown unless they get out, and alarmed ants carry brood up. A founding nest has no open door and cannot flood.

## 7. Surface ecology

- **Terrain.** Generated from fractal value noise: dirt, grass, leaf litter, bare ground, a path, flower beds, stones, a fallen log, a garden wall, and hollows that become puddles.
- **Resources.** Seeds, dead insects, fruit, nectar, honeydew, fungus substrate and human scraps, each with quality, spoilage, regrowth, and carry mode (single, group carry, cut).
- **Weather.** A daily weather choice by season, a diurnal temperature curve, wind, rain and moisture, drought and floods. Winter dormancy follows from temperature.
- **Hazards.** A table-driven set with common agent rules: spiders, beetles, birds, lizards, antlions, mites, parasitic flies, fungal spores, pesticide, a gardener's foot, a hose and a lawnmower.
- **Rivals.** Real agents on the surface with their own chemical fields and identity scent. Their underground life is modelled as an abstract home (stores, cohort brood, queen health). This keeps the map full of real competition at a fraction of the cost of extra nests. Strategies: raider, fast forager, leafcutter, slave-maker, big-bodied territorial, and army ants, which have no fixed home and move their bivouac every few days. A daughter colony from a nuptial flight is kin: it does not fight its parent or its sisters, which is how a supercolony forms.
- **Founding.** A flight runs in a straight line, turns back from the map edge, and comes down at some point along the way. A surviving queen settles on the nearest good ground: open, dry, away from the edge and at least 40 cells from any other colony. If there is none, or the map already holds all the colonies it can, she dies and the diary says so. A map holds a number of living rivals that grows with its width. Dead colonies keep their place on the list, because ids and family trees point at them, but give up their slot and their chemistry.
- **Map sizes.** Terrain features, starting food, daily food and the resource cap all scale with area, so density stays the same. Scaling by one changes no random numbers, so a standard map is the same world as before. Hazards do not scale, because most of them turn up near the colony. Foragers range further as a colony passes 500 adults, or most of a big map could never be reached.
- **Tended gardens.** In the human scenario people spill sugar and scraps near the path, and a gardener turns up with pesticide, a foot, a hose or a mower.
- **Long-run ecology.** The resource list has a hard cap, and the stalest pile makes room. Without this, slow-spoiling food silted the map up and starved colonies years later.

## 8. Player tools

Every tool is a command applied at tick start with full validation. No tool can place an ant, create stored food, or assign a task. See `src/player/commands.js`.

**Painted trails.** Paint is a smell on the ground, and following it is each ant's own choice, made once per trip and then kept (`A.brush`). A forager setting out may be curious about paint near the door, in proportion to the colony's trust in paint. A lost ant, one with no site in mind, may take paint when its sensors first pick it up ahead. Either way it then keeps to the paint while the paint lasts, ahead of any older trail, and takes any food it smells on the way, as any forager would. An ant with a site in mind is not taken off its way by paint it crosses. Trust is a running share of the followers who came back with food, moving 5% for each, with a floor of 25%. Ants that never took the paint teach it nothing, so trust holds still while nothing is painted. Paint bends a follower's heading fully and a lost ant's by trust, and leaves ants on a real trail alone. Paint and repellent are drawn on the ground at all times, wherever ants could still follow them, and strokes not yet applied are drawn too, since a paused game applies none.

**Designed species.** `designSpecies` clamps each chosen trait to its range and returns overrides. Every step above the standard raises a metabolism multiplier, and every step below lowers it, down to a floor. A colony stores only its overrides, and a save rebuilds the species from the table and those.

**Parallel colonies.** The Charts tab can start an exact copy of the world, which then runs in step with no further input. Anything the player does is the only difference between the two, and the chart plots both.

**Preferences and world options.** Preferences (`src/data/prefs.js`) are per machine, live in localStorage, and never reach the sim. World options (`src/data/worldOptions.js`) become ordinary world params, so they are saved with the colony and hashed with it. Both are cleaned before use, because storage is outside input. The warnings in the advanced panel come from `src/data/sweepResults.js`, which `npm run sweep` writes.

**Lighting.** `src/render/lighting.js` decides how bright the picture is, and only the renderer reads it. At high speed a day lasts under half a second, so true day and night become a full-screen pulse. As the cycle is hidden, rain and frost in the picture also follow the weather more slowly, because they pulse too. The playtest measures flicker from the canvas itself.

**Sealing the doors.** Workers plug every door over about a quarter of a day, and it takes as long to open them. A founding queen with no workers cannot do it. While the doors are shut, foragers can still come home but nobody can leave: an ant with nothing to carry goes back to resting, and one with a load waits at the door, so digging stalls. Raiders find nothing to take, and water stays out. No ant is told what to do. The door is simply shut.

**Scenarios.** Each has a goal, a deadline, a line of live progress, and a hint shown only after a loss. `scenarioOutcome` decides: time running out comes first, then the goal, then the loss condition. Goals are set from `npm run bot`, on seeds kept apart from the ones used to check them.

## 9. Save format

A save is `{magic, version, checksum, world}`, where typed arrays are stored as base64 with a type tag. Loading validates the magic, version, checksum and shape before anything is touched, and a corrupt save produces a clear error and leaves the current game running. A save made before a per-ant array existed loads with that array in its starting state (`upgradeWorld`), so adding one does not break older saves.

## 10. Tunables

<!-- TUNABLES:START -->
| Key | Group | Default | Min | Max | Intended effect |
| --- | --- | --- | --- | --- | --- |
| `foodEvap` | pheromone | 0.0016 | 0.0002 | 0.02 | Food trail evaporation. Low: stale trails linger. High: trails vanish between ants. |
| `homeEvap` | pheromone | 0.0008 | 0.0001 | 0.01 | Home trail evaporation. High: returning ants depend on their vector. |
| `trailDiffusion` | pheromone | 0.03 | 0 | 0.2 | Spread of trail chemicals. High: wide vague trails that are harder to follow. |
| `depositBase` | pheromone | 1.5 | 0.1 | 8 | Chemical per deposit. Low: weak recruitment. High: strong lock-in on first source. |
| `depositDecay` | pheromone | 260 | 40 | 2000 | Steps over which deposit strength falls by 1/e. This creates the shorter-path advantage. |
| `senseK` | pheromone | 0.15 | 0.01 | 3 | Choice function constant. Low: follow weak trails. High: ignore weak trails. |
| `antSpeed` | movement | 0.7 | 0.2 | 1.4 | Worker speed in cells per tick. Sets trips per day and so food income. |
| `turnNoise` | movement | 0.24 | 0.02 | 1.5 | Random heading noise. Low: loyal, slow to explore. High: ants lose trails. |
| `senseAngle` | movement | 0.62 | 0.2 | 1.3 | Angle between sensors. Wide: follows curves but zigzags. |
| `senseDist` | movement | 5 | 1 | 8 | How far ahead an ant smells. Long: smoother trails, can cut corners. |
| `vectorWeight` | movement | 0.35 | 0 | 1 | Weight of path integration when returning. 0: trail only. 1: straight line home. |
| `searchRadius` | movement | 130 | 20 | 220 | How far an ant strays before giving up and turning home. |
| `loadCapacity` | foraging | 2 | 0.5 | 5 | Food carried per trip. Direct multiplier on food income. |
| `qualityWeight` | foraging | 1.2 | 0 | 3 | How strongly food quality scales the trail. 0: all food looks alike. |
| `resourceAbundance` | foraging | 1 | 0.1 | 4 | Food appearing in the world. The main carrying-capacity control. |
| `tandemRate` | foraging | 0.25 | 0 | 1 | Chance a successful small-colony forager leads a tandem run. |
| `forageNightFactor` | foraging | 0.25 | 0 | 1 | Foraging activity at night relative to day. |
| `metabolism` | metabolism | 0.00035 | 0.0001 | 0.002 | Food burned per worker per tick. 0.00042 is about 4 days per unit. |
| `starveRate` | metabolism | 0.0005 | 0.0002 | 0.02 | Health lost per tick with an empty crop. |
| `spoilRate` | metabolism | 0.00003 | 0 | 0.0005 | Wet food spoilage per tick in storage. |
| `dormancyMetabolism` | metabolism | 0.14 | 0.02 | 0.7 | Metabolism multiplier while dormant. High: winter eats the stores. |
| `eggRate` | lifecycle | 7 | 2 | 60 | Eggs per day from a mature well-fed queen. |
| `plentyLaying` | lifecycle | 1.5 | 0 | 4 | Extra laying when the stores are far above need. 0: food stops mattering once there is enough. |
| `broodSpeed` | lifecycle | 1 | 0.25 | 3 | Brood development speed multiplier. |
| `larvaFood` | lifecycle | 1.3 | 0.3 | 3 | Food a larva needs to pupate. High: growth is expensive. |
| `workerLifespan` | lifecycle | 65 | 15 | 300 | Mean worker lifespan in days. Sets the steady population. |
| `queenLifespan` | lifecycle | 15 | 2 | 40 | Mean queen lifespan in years. |
| `soldierFraction` | lifecycle | 0.06 | 0 | 0.5 | Base chance a larva becomes a soldier. Soldiers defend but do not gather. |
| `thresholdNoise` | tasks | 0.28 | 0 | 1 | Individual variation in thresholds. 0: all ants respond alike, tasks switch in lurches. |
| `taskReinforce` | tasks | 0.0035 | 0 | 0.03 | How quickly doing a task makes an ant a specialist. |
| `taskPeriod` | tasks | 70 | 10 | 600 | Ticks of rest between jobs, and the scale of every shift. High: a slow to adapt colony. |
| `forageDrive` | tasks | 1 | 0.2 | 4 | Base stimulus to forage. |
| `nurseDrive` | tasks | 1 | 0.2 | 4 | Base stimulus to nurse. |
| `digDrive` | tasks | 1 | 0.1 | 4 | Base stimulus to dig. High: sprawling nests and fewer foragers. |
| `guardDrive` | tasks | 1 | 0.1 | 4 | Base stimulus to guard. |
| `diseaseTransmission` | disease | 0.012 | 0 | 0.2 | Infection passed per contact. High: epidemics. |
| `diseaseProgress` | disease | 0.00012 | 0.00001 | 0.002 | Infection growth per tick. High: faster deaths. |
| `groomEffect` | disease | 0.05 | 0 | 0.3 | Infection removed by a grooming contact. |
| `digRate` | nest | 0.09 | 0.01 | 0.6 | Soil work per tick by a digger. High: fast nest growth. |
| `caveInRisk` | nest | 0.008 | 0 | 0.2 | Daily base chance of roof falls in a wide chamber. |
| `moistureGain` | nest | 0.5 | 0 | 2 | How quickly rain soaks into the nest soil. |
| `floodRate` | nest | 0.25 | 0 | 1.5 | Water entering the nest from a flooded entrance. |
| `hazardRate` | hazards | 1 | 0 | 5 | Multiplier on hazard appearances. |
| `predatorStrength` | hazards | 1 | 0.2 | 4 | Multiplier on predator health and kill rate. |
| `antAttack` | combat | 0.02 | 0.005 | 0.2 | Damage per tick by a worker in a fight. Soldiers multiply it. |
| `rivalGrowth` | rivals | 1 | 0 | 4 | Multiplier on rival colony growth. |
| `rivalAggression` | rivals | 1 | 0 | 4 | Multiplier on rival raid frequency. |
| `rainFrequency` | weather | 1 | 0 | 4 | Multiplier on rain probability. High: washed-out trails and floods. |
| `winterSeverity` | weather | 1 | 0 | 2.5 | Depth of the winter temperature drop. |
<!-- TUNABLES:END -->
