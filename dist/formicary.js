(() => {
  // src/data/constants.js
  var SAVE_VERSION = 1;
  var SAVE_MAGIC = "FORMICARY";
  var TICKS_PER_DAY = 600;
  var DAYS_PER_SEASON = 10;
  var DAYS_PER_YEAR = DAYS_PER_SEASON * 4;
  var TICKS_PER_YEAR = TICKS_PER_DAY * DAYS_PER_YEAR;
  var SEASON_NAMES = ["Spring", "Summer", "Autumn", "Winter"];
  var SPRING = 0;
  var SUMMER = 1;
  var AUTUMN = 2;
  var WINTER = 3;
  var SURFACE_W = 256;
  var SURFACE_H = 256;
  var NEST_W = 160;
  var NEST_H = 100;
  var MAX_ANTS = 32768;
  var MAX_BROOD = 16384;
  var MAX_RIVALS = 4;
  var MAX_COLONIES_EVER = 250;
  var areaScaleOf = (w, h) => Math.max(1, w * h / (SURFACE_W * SURFACE_H));
  var rivalCapFor = (w, h) => Math.round(MAX_RIVALS * Math.sqrt(areaScaleOf(w, h)));
  var CHUNK = 16;
  var PHEROMONE_INTERVAL = 4;
  var NEED_INTERVAL = 20;
  var SPATIAL_CELL = 2;
  var HISTORY_LEN = 8;
  var LAYER_SURFACE = 0;
  var LAYER_NEST = 1;
  var LAYER_HOME = 2;
  var WORKER = 0;
  var SOLDIER = 1;
  var QUEEN = 2;
  var MALE = 3;
  var GYNE = 4;
  var CASTE_NAMES = ["worker", "soldier", "queen", "male", "virgin queen"];
  var T_IDLE = 0;
  var T_NURSE = 1;
  var T_DIG = 2;
  var T_FORAGE = 3;
  var T_GUARD = 4;
  var T_UNDERTAKE = 5;
  var T_SCOUT = 6;
  var T_FARM = 7;
  var NUM_TASKS = 8;
  var TASK_NAMES = [
    "resting",
    "nursing",
    "digging",
    "foraging",
    "guarding",
    "undertaking",
    "scouting",
    "farming"
  ];
  var S_REST = 0;
  var S_WALK = 1;
  var S_EAT = 2;
  var S_NURSE = 3;
  var S_DIG = 4;
  var S_CARRY_SOIL = 5;
  var S_UNLOAD = 6;
  var S_FARM = 7;
  var S_CARRY_WASTE = 8;
  var S_CARRY_BROOD = 9;
  var S_QUEEN = 10;
  var S_SEARCH = 11;
  var S_RETURN = 12;
  var S_GROUP_CARRY = 13;
  var S_TANDEM_LEAD = 14;
  var S_TANDEM_FOLLOW = 15;
  var S_GUARD = 16;
  var S_FIGHT = 17;
  var S_FLEE = 18;
  var S_RAID = 19;
  var S_SEEK_CORPSE = 20;
  var S_CARRY_CORPSE = 21;
  var S_BRIDGE = 22;
  var S_RAFT = 23;
  var S_NUPTIAL = 24;
  var S_DORMANT = 25;
  var S_ISOLATE = 26;
  var S_DUMP_SOIL = 27;
  var S_HOME = 28;
  var S_SEEK_CORPSE_OUTSIDE = 29;
  var STATE_NAMES = [
    "resting",
    "walking through the nest",
    "eating",
    "tending brood",
    "digging",
    "carrying soil",
    "unloading food",
    "tending fungus",
    "carrying waste",
    "carrying brood",
    "laying eggs",
    "searching",
    "returning home",
    "hauling a big item",
    "leading a tandem run",
    "following a tandem run",
    "on guard",
    "fighting",
    "fleeing",
    "raiding",
    "looking for the dead",
    "carrying a corpse",
    "linked in a bridge",
    "rafting",
    "on a nuptial flight",
    "dormant",
    "isolating, sick",
    "dumping soil",
    "inside the home nest",
    "looking for the dead"
  ];
  var L_NONE = 0;
  var L_DRY = 1;
  var L_WET = 2;
  var L_SUBSTRATE = 3;
  var L_SOIL = 4;
  var L_WASTE = 5;
  var L_CORPSE = 6;
  var L_BROOD = 7;
  var BRUSH_NONE = 0;
  var BRUSH_FOLLOWING = 1;
  var BRUSH_DECLINED = 2;
  var DEATH_CAUSES = [
    "old age",
    "starvation",
    "predator",
    "combat",
    "disease",
    "drowning",
    "cave-in",
    "cold",
    "pesticide",
    "the gardener",
    "entombed",
    "flight"
  ];
  var D_AGE = 0;
  var D_STARVE = 1;
  var D_PREDATOR = 2;
  var D_COMBAT = 3;
  var D_DISEASE = 4;
  var D_DROWN = 5;
  var D_CAVE = 6;
  var D_COLD = 7;
  var D_PESTICIDE = 8;
  var D_HUMAN = 9;
  var D_ENTOMB = 10;
  var D_FLIGHT = 11;
  var QUEEN_SIGNAL_FAILING = 0.5;
  var EGG = 0;
  var LARVA = 1;
  var PUPA = 2;
  var TR_DIRT = 0;
  var TR_GRASS = 1;
  var TR_LITTER = 2;
  var TR_BARE = 3;
  var TR_PATH = 4;
  var TR_FLOWERS = 5;
  var TR_STONE = 6;
  var TR_LOG = 7;
  var TR_WALL = 8;
  var TR_BARRIER = 9;
  var TR_TWIG = 10;
  var TERRAIN_SPEED = [1, 0.75, 0.65, 1.05, 1.15, 0.7, 0, 0, 0, 0, 0];
  var TERRAIN_PERSIST = [1, 0.8, 0.7, 1.1, 1.3, 0.8, 1, 1, 1, 1, 1];
  var BLOCK_SOLID = 1;
  var BLOCK_WATER = 2;
  var SOIL_AIR = 0;
  var SOIL_TOP = 1;
  var SOIL_LOAM = 2;
  var SOIL_CLAY = 3;
  var SOIL_STONE = 4;
  var SOIL_WET = 5;
  var SOIL_HARDNESS = [0, 1, 1.5, 3, 1e3, 5];
  var SOIL_STRENGTH = [0, 0.45, 0.7, 1, 1.5, 0.3];
  var CH_ENTRANCE = 0;
  var CH_QUEEN = 1;
  var CH_NURSERY = 2;
  var CH_STORE = 3;
  var CH_FUNGUS = 4;
  var CH_WASTE = 5;
  var CH_GRAVE = 6;
  var CH_GUARD = 7;
  var CH_HIBERNATE = 8;
  var CH_TUNNEL = 9;
  var NUM_CHAMBER_TYPES = 10;
  var CHAMBER_NAMES = [
    "entrance",
    "queen chamber",
    "nursery",
    "food store",
    "fungus garden",
    "waste dump",
    "graveyard",
    "guard post",
    "hibernation room",
    "tunnel"
  ];
  var NAV_FRONTIER = 10;
  var NAV_CORPSE = 11;
  var NUM_NAV = 12;
  var DX4 = [1, -1, 0, 0];
  var DY4 = [0, 0, 1, -1];

  // src/sim/time.js
  var dayOf = (tick) => Math.floor(tick / TICKS_PER_DAY);
  var yearOf = (tick) => Math.floor(dayOf(tick) / DAYS_PER_YEAR);
  var seasonOf = (tick) => Math.floor(dayOf(tick) / DAYS_PER_SEASON) % 4;
  var seasonName = (tick) => SEASON_NAMES[seasonOf(tick)];
  var dayOfSeason = (tick) => dayOf(tick) % DAYS_PER_SEASON;
  var dayFraction = (tick) => tick % TICKS_PER_DAY / TICKS_PER_DAY;
  var yearFraction = (tick) => tick % (TICKS_PER_DAY * DAYS_PER_YEAR) / (TICKS_PER_DAY * DAYS_PER_YEAR);
  function daylight(tick) {
    const f = dayFraction(tick);
    const v = Math.sin((f - 0.25) * 2 * Math.PI);
    return Math.max(0, Math.min(1, v * 2 + 0.5));
  }
  function dateString(tick) {
    return `Year ${yearOf(tick) + 1}, ${seasonName(tick)} day ${dayOfSeason(tick) + 1}`;
  }

  // src/audio/audio.js
  var MASTER_GAIN = 0.5;
  var CHIRP_MIN_S = 0.6;
  var CHIRP_RANGE_S = 3;
  var EVENT_THROTTLE_S = 0.12;
  function noiseBuffer(ctx, seconds, brown) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) {
        last = (last + 0.02 * w) / 1.02;
        d[i] = last * 3.5;
      } else {
        d[i] = w;
      }
    }
    return buf;
  }
  function createAudio() {
    return {
      ctx: null,
      muted: false,
      volume: 1,
      started: false,
      nextChirp: 0,
      lastEvent: 0,
      lastDeaths: 0,
      lastDug: 0,
      lastTick: 0
    };
  }
  function loop(a, buffer, filterType, freq, q) {
    const src = a.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = a.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = freq;
    filter.Q.value = q;
    const gain = a.ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter).connect(gain).connect(a.master);
    src.start();
    return { gain, filter };
  }
  function resumeAudio(a) {
    if (a.started) {
      if (a.ctx.state === "suspended") a.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    a.ctx = new Ctor();
    a.master = a.ctx.createGain();
    a.master.gain.value = soundLevel(a);
    a.master.connect(a.ctx.destination);
    const white = noiseBuffer(a.ctx, 2.5, false);
    const brown = noiseBuffer(a.ctx, 4, true);
    a.wind = loop(a, brown, "bandpass", 420, 0.5);
    a.rain = loop(a, white, "highpass", 2600, 0.3);
    a.soil = loop(a, brown, "lowpass", 180, 0.8);
    a.started = true;
  }
  var soundLevel = (a) => a.muted ? 0 : MASTER_GAIN * a.volume;
  function setSound(a, volume, muted) {
    a.volume = volume;
    a.muted = muted;
    if (a.master) a.master.gain.setTargetAtTime(soundLevel(a), a.ctx.currentTime, 0.1);
  }
  function blip(a, freq, duration, volume, type = "sine", slide = 0.6) {
    const t = a.ctx.currentTime;
    const o = a.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + duration);
    const g = a.ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 8e-3);
    g.gain.exponentialRampToValueAtTime(1e-4, t + duration);
    o.connect(g).connect(a.master);
    o.start(t);
    o.stop(t + duration + 0.02);
  }
  function chirp(a, night) {
    const base = night ? 3900 : 5200;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let k = 0; k < n; k++) {
      const when = k * 0.09;
      const o = a.ctx.createOscillator();
      o.frequency.value = base + Math.random() * 400;
      const g = a.ctx.createGain();
      const t = a.ctx.currentTime + when;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.012, t + 0.015);
      g.gain.linearRampToValueAtTime(0, t + 0.05);
      o.connect(g).connect(a.master);
      o.start(t);
      o.stop(t + 0.07);
    }
  }
  function updateAudio(a, world, view) {
    if (!a.started || a.muted) return;
    const t = a.ctx.currentTime;
    const w = world.weather;
    const below = view === "nest";
    const windAmount = Math.min(1, Math.hypot(w.windX, w.windY));
    a.wind.gain.gain.setTargetAtTime(
      (below ? 0.02 : 0.05) + windAmount * (below ? 0.03 : 0.16),
      t,
      0.5
    );
    a.wind.filter.frequency.setTargetAtTime(260 + windAmount * 500, t, 0.8);
    a.rain.gain.gain.setTargetAtTime(w.rain * (below ? 0.02 : 0.07), t, 0.4);
    const colony = world.colonies[0];
    const pop = colony.counts.workers + colony.counts.soldiers;
    const mood = colony.alarm;
    a.soil.gain.gain.setTargetAtTime(
      (below ? 0.14 : 0.04) * (0.5 + Math.min(1, pop / 1500)) + mood * 0.08,
      t,
      0.6
    );
    a.soil.filter.frequency.setTargetAtTime(140 + mood * 160, t, 0.6);
    const light = daylight(world.tick);
    if (t > a.nextChirp && !below && w.rain < 0.3 && w.temp > 8) {
      chirp(a, light < 0.3);
      a.nextChirp = t + CHIRP_MIN_S + Math.random() * CHIRP_RANGE_S;
    }
    if (world.tick === a.lastTick) return;
    a.lastTick = world.tick;
    if (t - a.lastEvent < EVENT_THROTTLE_S) return;
    const dug = colony.stats.cellsDug;
    if (below && dug > a.lastDug) {
      blip(a, 140 + Math.random() * 90, 0.05, 0.05, "triangle", 0.5);
      a.lastEvent = t;
    }
    a.lastDug = dug;
    const deaths = colony.deaths.reduce((s, v) => s + v, 0);
    if (deaths > a.lastDeaths && mood > 0.1) {
      blip(a, 700 + Math.random() * 500, 0.04, 0.035, "square", 0.4);
      a.lastEvent = t;
    }
    a.lastDeaths = deaths;
    if (below && Math.random() < 2e-3 && colony.counts.queens > 0) {
      blip(a, 90, 1.2, 0.03, "sine", 1.1);
      a.lastEvent = t;
    }
  }

  // src/data/campaign.js
  var hasRoom = (w, type) => w.colonies[0].nest.chambers.some((c) => c.type === type && c.state === "ready");
  var adults = (w) => w.colonies[0].counts.workers + w.colonies[0].counts.soldiers;
  var food = (w) => w.colonies[0].stores.dry + w.colonies[0].stores.wet;
  var days = (w) => Math.floor(w.tick / TICKS_PER_DAY);
  var alive = (w) => w.colonies[0].counts.queens > 0;
  var territory = (w) => w.stats.history.at(-1)?.territory ?? 0;
  var SWARM_BEATEN_BELOW = 120;
  var swarmSize = (w) => {
    const r = w.colonies[1];
    return r.extinct ? 0 : r.counts.workers + r.counts.soldiers;
  };
  var SCENARIOS = [
    {
      id: "foundress",
      title: "The lone queen",
      blurb: "A newly mated queen seals herself underground with nothing but her own body to feed her brood. Raise a real colony before the second summer.",
      setup: { start: "foundress", rivals: 1 },
      goal: "Reach 60 adults by day 58",
      deadline: 58,
      win: (w) => adults(w) >= 60,
      lose: (w) => !alive(w) && adults(w) === 0,
      progress: (w) => `${adults(w)} of 60 adults`,
      hint: "A colony grows as fast as it is fed. Push the Foraging slider up as soon as the first workers are out."
    },
    {
      id: "winter",
      title: "The long cold",
      blurb: "Autumn is ending, it has been a poor one, and the larder is nearly empty. Sleeping ants still have to eat. Gather what you can before the frost.",
      setup: {
        start: "established",
        workers: 90,
        rivals: 0,
        startDay: 22,
        larder: 40,
        params: { winterSeverity: 1.6, dormancyMetabolism: 0.7, resourceAbundance: 0.6 }
      },
      goal: "Have 150 adults and 100 food on day 43, when spring has come",
      deadline: 43,
      win: (w) => days(w) >= 43 && adults(w) >= 150 && food(w) >= 100 && alive(w),
      lose: (w) => adults(w) === 0,
      progress: (w) => `${adults(w)} adults, ${Math.round(food(w))} food. 150 and 100 needed on day 43`,
      hint: "There are only eight days to gather in. Push Foraging up and Digging down straight away, before the cold sends everyone to sleep."
    },
    {
      id: "rival",
      title: "Too close for comfort",
      blurb: "A swift ant colony has moved in close. There is not enough food for both. Outcompete them, or do something about them.",
      setup: {
        start: "established",
        workers: 90,
        rivals: 1,
        rivalSpecies: "swift",
        rivalDistance: 60,
        rivalWorkers: 90
      },
      goal: "Have twice their adults, or see them gone, by day 70",
      deadline: 70,
      win: (w) => {
        const r = w.colonies[1];
        return !!r && days(w) > 3 && (r.extinct || adults(w) > 2 * (r.counts.workers + r.counts.soldiers));
      },
      lose: (w) => !alive(w) && adults(w) < 5,
      progress: (w) => {
        const r = w.colonies[1];
        return r.extinct ? "They are gone" : `${adults(w)} of yours, ${r.counts.workers + r.counts.soldiers} of theirs`;
      },
      hint: "Outgrowing them alone is slow. Once you are the stronger colony, use the War menu on the Colony tab."
    },
    {
      id: "flood",
      title: "High water",
      blurb: "The rains have come early, and your door sits in a hollow. Every storm runs straight down into the nest.",
      setup: {
        start: "established",
        workers: 140,
        rivals: 0,
        params: { rainFrequency: 4, floodRate: 1 },
        lowNest: true
      },
      goal: "Never fall below 120 adults, and have 250 on day 30",
      deadline: 30,
      win: (w) => days(w) >= 30 && adults(w) >= 250,
      lose: (w) => adults(w) < 120,
      progress: (w) => `${adults(w)} adults. Never below 120, and 250 needed on day 30`,
      hint: "Water gathers in low ground. The Ground height heatmap shows where it is dry, and New entrance moves the door there. Pushing foragers out into a storm only drowns them."
    },
    {
      id: "raid",
      title: "Crimson tide",
      blurb: "Raiders are camped nearby and they know where you live. They come for your food and your brood. Come out of it stronger than you went in.",
      setup: {
        start: "established",
        workers: 180,
        rivals: 1,
        rivalSpecies: "raider",
        rivalDistance: 65,
        rivalWorkers: 300,
        raidsFrom: 6,
        params: { rivalAggression: 5 }
      },
      goal: "Have 270 adults on day 40",
      deadline: 40,
      win: (w) => days(w) >= 40 && adults(w) >= 270,
      lose: (w) => !alive(w) && w.colonies[0].counts.gynes === 0,
      progress: (w) => `${adults(w)} adults. 270 needed on day 40`,
      hint: "Sending more guards to the door only feeds the fight. Leave Defence alone, and push up Foraging and Soldiers among new adults."
    },
    {
      id: "garden",
      title: "Colonise the garden",
      blurb: "A rich garden and plenty of competitors. Mark it with your scent, as far as you can.",
      setup: { start: "established", workers: 120, rivals: 2 },
      goal: "Hold 4000 cells of territory by day 70",
      deadline: 70,
      win: (w) => territory(w) >= 4e3,
      lose: (w) => !alive(w) && adults(w) === 0,
      progress: (w) => `${territory(w)} of 4000 cells`,
      hint: "Foragers mark the ground they walk, so more foragers hold more ground. Keep Foraging high, and make your push before the cold, because scent fades in winter."
    },
    {
      id: "humans",
      title: "Living beside humans",
      blurb: "A tended garden: sugar spills and scraps, but also a gardener with opinions about ants.",
      setup: {
        start: "established",
        workers: 120,
        rivals: 1,
        params: { hazardRate: 3, resourceAbundance: 1.6 },
        humanGarden: true
      },
      goal: "Reach 400 adults by day 40",
      deadline: 40,
      win: (w) => adults(w) >= 400,
      lose: (w) => !alive(w) && adults(w) === 0,
      progress: (w) => `${adults(w)} of 400 adults`,
      hint: "There is more food here than a colony left alone will fetch. Keep Foraging high, and put repellent around pests near the door."
    },
    {
      id: "swarm",
      title: "The swarm",
      blurb: "Army ants have come into the garden. They have no nest and fear nothing, and every few days the whole river of them moves camp. Outgrow them or beat them back, and there is no shame in shutting the door.",
      setup: {
        start: "established",
        workers: 220,
        rivals: 1,
        rivalSpecies: "army",
        rivalDistance: 70,
        rivalWorkers: 420,
        raidsFrom: 4,
        params: { rivalAggression: 4 }
      },
      goal: "Have 190 adults on day 30, or beat the swarm back below 120",
      deadline: 30,
      win: (w) => alive(w) && (days(w) >= 30 && adults(w) >= 190 || swarmSize(w) < SWARM_BEATEN_BELOW),
      lose: (w) => !alive(w) && adults(w) < 5,
      progress: (w) => `${adults(w)} of yours, ${swarmSize(w)} of theirs. 190 of yours on day 30, or under 120 of theirs`,
      hint: "Push up Foraging and Soldiers among new adults. Seal the doors when a mass of them reaches you, but open again before the larder runs low, because a sealed colony can starve. Once you outnumber them by half, the War menu can finish it."
    }
  ];
  function scenarioOutcome(sc, w) {
    if (days(w) > sc.deadline) return "lost";
    if (sc.win(w)) return "won";
    if (sc.lose(w)) return "lost";
    return null;
  }
  var ACHIEVEMENTS = [
    {
      id: "firstWorker",
      title: "First light",
      text: "Raise your first worker.",
      check: (w) => w.colonies[0].stats.emerged >= 1
    },
    {
      id: "hundred",
      title: "A proper colony",
      text: "Reach 100 workers.",
      check: (w) => adults(w) >= 100
    },
    {
      id: "thousand",
      title: "A thousand small minds",
      text: "Reach 1,000 workers.",
      check: (w) => adults(w) >= 1e3
    },
    {
      id: "twentyK",
      title: "Superorganism",
      text: "Reach 20,000 workers.",
      check: (w) => adults(w) >= 2e4
    },
    {
      id: "threeWinters",
      title: "Old hands",
      text: "Survive three winters.",
      check: (w) => days(w) >= 3 * DAYS_PER_YEAR + 2 && adults(w) > 0 && seasonOf(w.tick) !== WINTER
    },
    {
      id: "tenChambers",
      title: "The architects",
      text: "Build a nest with ten chambers.",
      check: (w) => (w.stats.history.at(-1)?.chambers ?? 0) >= 10
    },
    {
      id: "raidHeld",
      title: "Hold the door",
      text: "Hold off a raid without losing the queen.",
      check: (w) => !!w.colonies[0].raidsSurvived && alive(w)
    },
    {
      id: "bigStore",
      title: "Full larder",
      text: "Hold 1,000 food in store.",
      check: (w) => food(w) >= 1e3
    },
    {
      id: "fungus",
      title: "Green fingers",
      text: "Discover fungus farming.",
      check: (w) => !!w.colonies[0].discoveries.fungus
    },
    {
      id: "aphids",
      title: "Shepherds",
      text: "Discover aphid herding.",
      check: (w) => !!w.colonies[0].discoveries.aphids
    },
    {
      id: "bridge",
      title: "Living bridge",
      text: "See your ants bridge a gap.",
      check: (w) => (w.colonies[0].stats.bridgeLinks ?? 0) > 0
    },
    {
      id: "tandem",
      title: "Follow me",
      text: "See a tandem run.",
      check: (w) => (w.colonies[0].stats.tandemRuns ?? 0) > 0
    },
    {
      id: "groupCarry",
      title: "Many hands",
      text: "See a carcass carried home whole.",
      check: (w) => (w.colonies[0].stats.groupCarries ?? 0) > 0
    },
    {
      id: "polygyne",
      title: "A court of queens",
      text: "Have three queens at once.",
      check: (w) => w.colonies[0].counts.queens >= 3
    },
    {
      id: "supercolony",
      title: "One family",
      text: "See two daughter colonies living beside you in peace.",
      check: (w) => w.colonies.filter((c) => c.parent === 0 && !c.extinct).length >= 2
    },
    {
      id: "conqueror",
      title: "Last colony standing",
      text: "Outlast every rival.",
      check: (w) => w.colonies.length > 1 && w.colonies.slice(1).every((c) => c.extinct)
    }
  ];
  var DISCOVERIES = [
    {
      id: "trails",
      kind: "foraging",
      title: "Scent trails",
      text: "Foragers have started laying a path others can follow.",
      check: (w) => w.colonies[0].ledger.foraged > 20
    },
    {
      id: "recruitment",
      kind: "foraging",
      title: "Passing the word",
      text: "Ants are telling nestmates where the good food is.",
      check: (w) => (w.colonies[0].stats.recruited ?? 0) > 10
    },
    {
      id: "tandem",
      kind: "foraging",
      title: "Tandem running",
      text: "One ant teaching another a route, step by step.",
      check: (w) => (w.colonies[0].stats.tandemRuns ?? 0) > 0
    },
    {
      id: "groupCarry",
      kind: "foraging",
      title: "Group carrying",
      text: "Several ants hauling something none could move alone.",
      check: (w) => (w.colonies[0].stats.groupCarries ?? 0) > 0
    },
    {
      id: "aphids",
      kind: "foraging",
      title: "Aphid herding",
      text: "Ants tending a herd, milking it for honeydew.",
      check: (w) => !!w.colonies[0].discoveries.aphids
    },
    {
      id: "fungus",
      kind: "foraging",
      title: "Fungus farming",
      text: "Leaves grow a garden below ground, and the garden feeds the colony.",
      check: (w) => !!w.colonies[0].discoveries.fungus
    },
    {
      id: "bridges",
      kind: "foraging",
      title: "Living bridges",
      text: "Ants linking their bodies so that others can cross water.",
      check: (w) => (w.colonies[0].stats.bridgeLinks ?? 0) > 0
    },
    {
      id: "nursery",
      kind: "architecture",
      title: "A separate nursery",
      text: "The brood now has a room of its own.",
      check: (w) => hasRoom(w, CH_NURSERY)
    },
    {
      id: "granary",
      kind: "architecture",
      title: "A granary",
      text: "Food is kept in a room set aside for it.",
      check: (w) => hasRoom(w, CH_STORE)
    },
    {
      id: "hibernaculum",
      kind: "architecture",
      title: "Deep winter quarters",
      text: "A room far enough down that the frost cannot reach it.",
      check: (w) => hasRoom(w, CH_HIBERNATE)
    },
    {
      id: "sanitation",
      kind: "architecture",
      title: "Sanitation",
      text: "Waste and the dead now have somewhere to go that is not the nursery.",
      check: (w) => hasRoom(w, CH_WASTE) || hasRoom(w, CH_GRAVE)
    },
    {
      id: "ventilation",
      kind: "architecture",
      title: "Ventilation",
      text: "A shaft to the surface lets the nest breathe.",
      check: (w) => w.colonies[0].nest.vents.length > 0
    },
    {
      id: "secondDoor",
      kind: "architecture",
      title: "A second way out",
      text: "The colony has more than one entrance.",
      check: (w) => w.colonies[0].nest.entrances.length > 1
    },
    {
      id: "guardPost",
      kind: "defence",
      title: "A guard post",
      text: "A room beside the entrance, for those who watch the door.",
      check: (w) => hasRoom(w, CH_GUARD)
    },
    {
      id: "soldiers",
      kind: "defence",
      title: "A soldier caste",
      text: "Big-headed workers who eat but do not gather.",
      check: (w) => w.colonies[0].counts.soldiers >= 10
    }
  ];
  var scenarioById = (id) => SCENARIOS.find((s) => s.id === id);

  // src/pheromone/field.js
  var SLEEP_EPS = 2e-3;
  function createField(w, h, spec) {
    return {
      w,
      h,
      a: new Float32Array(w * h),
      b: new Float32Array(w * h),
      cw: Math.ceil(w / CHUNK),
      ch: Math.ceil(h / CHUNK),
      active: new Uint8Array(Math.ceil(w / CHUNK) * Math.ceil(h / CHUNK)),
      next: new Uint8Array(Math.ceil(w / CHUNK) * Math.ceil(h / CHUNK)),
      max: spec.max,
      interval: spec.interval
    };
  }
  function deposit(f, x, y, amount) {
    if (!(amount > 0) || amount === Infinity) return;
    const cx = x | 0;
    const cy = y | 0;
    if (cx < 0 || cy < 0 || cx >= f.w || cy >= f.h) return;
    const i = cy * f.w + cx;
    const v = f.a[i] + amount;
    f.a[i] = v > f.max ? f.max : v;
    f.active[(cy >> 4) * f.cw + (cx >> 4)] = 1;
  }
  function totalOf(f) {
    let t = 0;
    for (let i = 0; i < f.a.length; i++) t += f.a[i];
    return t;
  }
  function stepField(f, { diff, evap, block, blockMask = 1, persist, wet, wx = 0, wy = 0, sleepEps = SLEEP_EPS }) {
    const { w, h, cw, ch, active } = f;
    const a = f.a;
    const b = f.b;
    const d = Math.min(0.8, Math.max(0, diff));
    const we = (0.25 + 0.2 * wx) * d;
    const ww = (0.25 - 0.2 * wx) * d;
    const ws = (0.25 + 0.2 * wy) * d;
    const wn = (0.25 - 0.2 * wy) * d;
    const keep = 1 - d;
    const next = f.next;
    next.fill(0);
    for (let cy = 0; cy < ch; cy++) {
      for (let cx = 0; cx < cw; cx++) {
        const c = cy * cw + cx;
        if (!active[c]) continue;
        const y0 = cy * CHUNK;
        const x0 = cx * CHUNK;
        const y1 = Math.min(h, y0 + CHUNK);
        const x1 = Math.min(w, x0 + CHUNK);
        for (let y = y0; y < y1; y++) {
          const row = y * w;
          for (let x = x0; x < x1; x++) {
            const i = row + x;
            const v = a[i];
            if (v === 0) continue;
            a[i] = 0;
            let e = evap;
            if (persist) e /= persist[i];
            if (wet && wet[i] > 0) e *= 6;
            const r = e >= 1 ? 0 : v * (1 - e);
            if (r <= sleepEps) continue;
            let stay = r * keep;
            if (d > 0) {
              if (x + 1 < w && !(block && block[i + 1] & blockMask)) {
                b[i + 1] += r * we;
                if ((x + 1 & 15) === 0) next[c + 1] = 1;
              } else stay += r * we;
              if (x > 0 && !(block && block[i - 1] & blockMask)) {
                b[i - 1] += r * ww;
                if ((x & 15) === 0) next[c - 1] = 1;
              } else stay += r * ww;
              if (y + 1 < h && !(block && block[i + w] & blockMask)) {
                b[i + w] += r * ws;
                if ((y + 1 & 15) === 0) next[c + cw] = 1;
              } else stay += r * ws;
              if (y > 0 && !(block && block[i - w] & blockMask)) {
                b[i - w] += r * wn;
                if ((y & 15) === 0) next[c - cw] = 1;
              } else stay += r * wn;
            }
            b[i] += stay;
            next[c] = 1;
          }
        }
      }
    }
    f.a = b;
    f.b = a;
    active.set(next);
  }
  function washArea(f, x, y, radius, factor) {
    const k = Math.max(0, Math.min(1, factor));
    const x0 = Math.max(0, Math.floor(x - radius));
    const x1 = Math.min(f.w - 1, Math.ceil(x + radius));
    const y0 = Math.max(0, Math.floor(y - radius));
    const y1 = Math.min(f.h - 1, Math.ceil(y + radius));
    const r2 = radius * radius;
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const dx = cx - x;
        const dy = cy - y;
        if (dx * dx + dy * dy <= r2) f.a[cy * f.w + cx] *= k;
      }
    }
  }

  // src/sim/rng.js
  function createRng(seed) {
    const r = { s: [2654435769, 608135816, 3084996962, (seed | 0) ^ 1540483477] };
    for (let i = 0; i < 16; i++) nextU32(r);
    return r;
  }
  function nextU32(r) {
    const s = r.s;
    const a = s[0];
    const b = s[1];
    const c = s[2];
    const d = s[3];
    const t = (a + b | 0) + d | 0;
    s[3] = d + 1 | 0;
    s[0] = b ^ b >>> 9;
    s[1] = c + (c << 3) | 0;
    s[2] = (c << 21 | c >>> 11) + t;
    s[2] |= 0;
    return t >>> 0;
  }
  function rand(r) {
    return nextU32(r) / 4294967296;
  }
  function range(r, a, b) {
    return a + (b - a) * rand(r);
  }
  function randInt(r, n) {
    return Math.floor(rand(r) * n);
  }
  function chance(r, p) {
    return rand(r) < p;
  }
  function gauss(r) {
    return (rand(r) + rand(r) + rand(r) + rand(r) - 2) * 1.732;
  }
  function pick(r, list) {
    return list[randInt(r, list.length)];
  }
  function pickWeighted(r, items, weightOf) {
    let total = 0;
    for (const it of items) total += weightOf(it);
    let t = rand(r) * total;
    for (const it of items) {
      t -= weightOf(it);
      if (t <= 0) return it;
    }
    return items[items.length - 1];
  }
  function deriveRng(seed, label) {
    let h = seed | 0;
    for (let i = 0; i < label.length; i++) h = Math.imul(h ^ label.charCodeAt(i), 16777619);
    return createRng(h);
  }

  // src/ants/pool.js
  function createAntPool(capacity = MAX_ANTS) {
    const n = capacity;
    const free = new Int32Array(n);
    for (let i = 0; i < n; i++) free[i] = n - 1 - i;
    return {
      capacity: n,
      freeTop: n,
      free,
      top: 0,
      count: 0,
      alive: new Uint8Array(n),
      gen: new Uint32Array(n),
      colony: new Uint8Array(n),
      caste: new Uint8Array(n),
      task: new Uint8Array(n),
      state: new Uint8Array(n),
      layer: new Uint8Array(n),
      x: new Float32Array(n),
      y: new Float32Array(n),
      h: new Float32Array(n),
      size: new Float32Array(n),
      age: new Float32Array(n),
      life: new Float32Array(n),
      // Float64 so that the food ledger stays exact over long runs.
      crop: new Float64Array(n),
      load: new Float64Array(n),
      loadType: new Uint8Array(n),
      loadQ: new Float32Array(n),
      health: new Float32Array(n),
      maxHealth: new Float32Array(n),
      contactTick: new Int32Array(n),
      infection: new Float32Array(n),
      memX: new Float32Array(n),
      memY: new Float32Array(n),
      memQ: new Float32Array(n),
      memV: new Float32Array(n),
      // What this trip makes of the player's paint: one of the BRUSH_ codes in data/constants.js.
      brush: new Uint8Array(n),
      homeX: new Float32Array(n),
      homeY: new Float32Array(n),
      steps: new Float32Array(n),
      tripLen: new Float32Array(n),
      timer: new Int32Array(n),
      wall: new Uint8Array(n),
      wallD: new Float32Array(n),
      side: new Int8Array(n),
      nav: new Uint8Array(n),
      after: new Uint8Array(n),
      target: new Int32Array(n),
      targetGen: new Uint32Array(n),
      noise: new Float32Array(n),
      thresholds: new Float32Array(n * NUM_TASKS),
      history: new Int32Array(n * HISTORY_LEN),
      historyTop: new Uint8Array(n)
    };
  }
  function allocAnt(ants) {
    if (ants.freeTop === 0) return -1;
    const i = ants.free[--ants.freeTop];
    ants.alive[i] = 1;
    ants.gen[i]++;
    ants.count++;
    if (i >= ants.top) ants.top = i + 1;
    ants.historyTop[i] = 0;
    ants.history.fill(0, i * HISTORY_LEN, (i + 1) * HISTORY_LEN);
    ants.thresholds.fill(0.5, i * NUM_TASKS, (i + 1) * NUM_TASKS);
    ants.load[i] = 0;
    ants.loadType[i] = 0;
    ants.loadQ[i] = 0;
    ants.memQ[i] = 0;
    ants.brush[i] = 0;
    ants.infection[i] = 0;
    ants.steps[i] = 0;
    ants.tripLen[i] = 0;
    ants.timer[i] = 0;
    ants.wall[i] = 0;
    ants.target[i] = -1;
    ants.side[i] = 1;
    ants.health[i] = 1;
    return i;
  }
  function freeAnt(ants, i) {
    ants.alive[i] = 0;
    ants.count--;
    ants.free[ants.freeTop++] = i;
    while (ants.top > 0 && !ants.alive[ants.top - 1]) ants.top--;
  }
  function logHistory(world, i, code) {
    const ants = world.ants;
    const t = ants.historyTop[i];
    ants.history[i * HISTORY_LEN + t % HISTORY_LEN] = world.tick * 64 + code;
    ants.historyTop[i] = (t + 1) % 251;
  }

  // src/ants/tasks.js
  var RANGE_GROWS_FROM = 500;
  var RANGE_GROWTH_PER_DOUBLING = 0.2;
  var MIN_THRESHOLD = 0.05;
  var MAX_THRESHOLD = 2;
  var DESIRED_RESERVE_DAYS = [8, 8, 22, 6];
  var FORAGE_MIN_TEMP = 8;
  var FORAGE_FULL_TEMP = 13;
  var NURSE_LOAD = 7;
  var GUARD_SHARE = 0.04;
  var SCOUT_SHARE = 0.03;
  var DIG_SHARE = 0.03;
  var FORAGE_SHARE = 0.32;
  var FARM_LOAD = 12;
  var UNDERTAKE_LOAD = 6;
  var DEATH_SCENT_PER_BODY = 8;
  var SURFACE_DEAD_WEIGHT = 0.3;
  var ALARM_STAYS_HOME = 0.8;
  var COLD_HARDY_DEGREES = 3;
  var PATROL_SHARE = 0.5;
  var PANIC_RESERVE_DAYS = 3;
  var PANIC_MULTIPLIER = 2.5;
  var DIG_RESERVE_DAYS = 4;
  function ageFactor(task, f) {
    switch (task) {
      case T_NURSE:
        return 0.55 + 2.2 * f;
      case T_FORAGE:
        return 1.7 - 1.3 * f;
      case T_SCOUT:
        return 1.8 - 1.4 * f;
      case T_GUARD:
        return 1.4 - 0.8 * f;
      case T_DIG:
        return 1 + 1.2 * Math.abs(f - 0.35);
      case T_UNDERTAKE:
        return 1 + Math.abs(f - 0.4);
      default:
        return 1;
    }
  }
  function initThresholds(world, i, colony) {
    const A = world.ants;
    const noise = world.params.thresholdNoise;
    const base = colony.genome ? colony.genome.thresholds : null;
    for (let t = 0; t < NUM_TASKS; t++) {
      const mean = base ? base[t] : 0.5;
      const v = mean * Math.exp(noise * gauss(world.rng));
      A.thresholds[i * NUM_TASKS + t] = Math.min(MAX_THRESHOLD, Math.max(MIN_THRESHOLD, v));
    }
  }
  function surfaceWarmth(temp) {
    if (temp <= FORAGE_MIN_TEMP) return 0;
    if (temp >= FORAGE_FULL_TEMP) return 1;
    return (temp - FORAGE_MIN_TEMP) / (FORAGE_FULL_TEMP - FORAGE_MIN_TEMP);
  }
  function forageRangeScale(adults2) {
    if (adults2 <= RANGE_GROWS_FROM) return 1;
    return 1 + RANGE_GROWTH_PER_DOUBLING * Math.log2(adults2 / RANGE_GROWS_FROM);
  }
  function computeStimuli(world, colony) {
    colony.rangeScale = forageRangeScale(colony.counts.workers + colony.counts.soldiers);
    const p = world.params;
    const c = colony.counts;
    const s = colony.stimuli;
    const by = c.byTask;
    const adults2 = Math.max(1, c.workers + c.soldiers);
    const bias = colony.policy.taskBias;
    const food2 = colony.stores.dry + colony.stores.wet;
    const daily = adults2 * p.metabolism * TICKS_PER_DAY + c.larvae * 0.25 + 0.5;
    const desired = DESIRED_RESERVE_DAYS[seasonOf(world.tick)];
    const reserveDays = food2 / daily;
    const hardy = colony.genome ? colony.genome.coldHardy * COLD_HARDY_DEGREES : 0;
    const warmth = surfaceWarmth(world.weather.temp + hardy);
    const light = p.forageNightFactor + (1 - p.forageNightFactor) * daylight(world.tick);
    const rainDamp = 1 - 0.75 * world.weather.rain;
    const outside = warmth * light * rainDamp * (1 - ALARM_STAYS_HOME * colony.alarm);
    const panic = reserveDays < PANIC_RESERVE_DAYS ? PANIC_MULTIPLIER : 1;
    const foodNeed = panic * 1.4 * desired / (reserveDays + desired * 0.35);
    s[T_FORAGE] = p.forageDrive * outside * foodNeed / (1 + by[T_FORAGE] / (adults2 * FORAGE_SHARE + 1));
    const boost = colony.scoutBoostUntil > world.tick ? colony.scoutBoost : 1;
    const scoutNeed = (0.12 + 0.3 * Math.min(2, foodNeed)) * boost;
    s[T_SCOUT] = p.forageDrive * outside * scoutNeed / (1 + by[T_SCOUT] / (adults2 * SCOUT_SHARE + 1));
    s[T_GUARD] = p.guardDrive * (0.1 + PATROL_SHARE * (colony.species.patrol - 1) * 0.2 + 1.2 * colony.alarm) / (1 + by[T_GUARD] / (adults2 * GUARD_SHARE + 1));
    if (colony.abstractNest) {
      s[T_NURSE] = 0;
      s[T_DIG] = 0;
      s[T_UNDERTAKE] = 0;
      s[T_FARM] = 0;
    } else {
      const broodLoad = c.larvae + 0.25 * c.eggs + 0.1 * c.pupae + 3 * c.queens;
      s[T_NURSE] = p.nurseDrive * broodLoad / (by[T_NURSE] * NURSE_LOAD + 3);
      const digNeed = colony.nest ? colony.digNeed * Math.min(1, reserveDays / DIG_RESERVE_DAYS) : 0;
      s[T_DIG] = p.digDrive * digNeed / (1 + by[T_DIG] / (adults2 * DIG_SHARE + 1));
      const scentOfDeath = totalOf(colony.nest.fields.death) / DEATH_SCENT_PER_BODY;
      const dirt = scentOfDeath + colony.surfaceDead * SURFACE_DEAD_WEIGHT + colony.waste * 0.08;
      s[T_UNDERTAKE] = dirt / (by[T_UNDERTAKE] * UNDERTAKE_LOAD + 2);
      const garden = colony.fungus.substrate + colony.fungus.biomass;
      s[T_FARM] = colony.hasFungusGarden ? garden / (by[T_FARM] * FARM_LOAD + 6) : 0;
    }
    for (let t = 1; t < NUM_TASKS; t++) s[t] *= bias[t];
    if (seasonOf(world.tick) === WINTER || seasonOf(world.tick) === AUTUMN && world.weather.temp < 4) {
      s[T_DIG] *= 0.1;
    }
  }
  function reconsiderTask(world, i) {
    const A = world.ants;
    const caste = A.caste[i];
    if (caste !== WORKER && caste !== SOLDIER) return;
    const colony = world.colonies[A.colony[i]];
    const s = colony.stimuli;
    const f = Math.min(1, A.age[i] / A.life[i]);
    const base = i * NUM_TASKS;
    const r = world.rng;
    let best = T_IDLE;
    let bestScore = 0;
    for (let t = 1; t < NUM_TASKS; t++) {
      if (caste === SOLDIER && t !== T_GUARD && t !== T_DIG) continue;
      const st = s[t];
      if (st <= 0) continue;
      const th = A.thresholds[base + t] * ageFactor(t, f);
      const prob = st * st / (st * st + th * th);
      if (rand(r) >= prob) continue;
      const score = st / th;
      if (score > bestScore) {
        bestScore = score;
        best = t;
      }
    }
    const reinforce = world.params.taskReinforce;
    if (best !== T_IDLE && reinforce > 0) {
      for (let t = 1; t < NUM_TASKS; t++) {
        const k = base + t;
        const v = A.thresholds[k] + (t === best ? -reinforce : reinforce * 0.2);
        A.thresholds[k] = v < MIN_THRESHOLD ? MIN_THRESHOLD : v > MAX_THRESHOLD ? MAX_THRESHOLD : v;
      }
    }
    if (A.task[i] !== best) {
      A.task[i] = best;
      logHistory(world, i, best);
    }
  }

  // src/surface/noise.js
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  var smooth = (t) => t * t * (3 - 2 * t);
  function octave(x, y) {
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = smooth(x - x0);
    const fy = smooth(y - y0);
    const a = hash2(x0, y0);
    const b = hash2(x0 + 1, y0);
    const c = hash2(x0, y0 + 1);
    const d = hash2(x0 + 1, y0 + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }
  function valueNoise(x, y, octaves = 4) {
    let sum = 0;
    let amp = 1;
    let norm = 0;
    let f = 1;
    for (let k = 0; k < octaves; k++) {
      sum += octave(x * f + k * 17.3, y * f - k * 9.1) * amp;
      norm += amp;
      amp *= 0.5;
      f *= 2;
    }
    return sum / norm;
  }

  // src/pheromone/fields.js
  var FLOW = PHEROMONE_INTERVAL;
  function createColonyFields(w, h) {
    return {
      food: createField(w, h, { max: 60, interval: FLOW }),
      home: createField(w, h, { max: 60, interval: FLOW }),
      recruit: createField(w, h, { max: 40, interval: FLOW }),
      identity: createField(w, h, { max: 30, interval: FLOW * 4 })
    };
  }
  function createSharedFields(w, h) {
    return {
      alarm: createField(w, h, { max: 40, interval: FLOW }),
      danger: createField(w, h, { max: 40, interval: FLOW * 2 }),
      death: createField(w, h, { max: 40, interval: FLOW * 2 }),
      attract: createField(w, h, { max: 40, interval: FLOW * 2 }),
      repel: createField(w, h, { max: 40, interval: FLOW * 2 })
    };
  }
  function createNestFields(w, h) {
    return {
      brood: createField(w, h, { max: 40, interval: FLOW * 2 }),
      queen: createField(w, h, { max: 40, interval: FLOW * 2 }),
      death: createField(w, h, { max: 40, interval: FLOW * 2 }),
      alarm: createField(w, h, { max: 40, interval: FLOW })
    };
  }
  var FIXED = {
    recruit: { evap: 0.012, diff: 0.05 },
    identity: { evap: 25e-5, diff: 0.01 },
    alarm: { evap: 0.02, diff: 0.09 },
    danger: { evap: 9e-4, diff: 0.012 },
    death: { evap: 12e-4, diff: 0.02 },
    attract: { evap: 6e-4, diff: 8e-3 },
    repel: { evap: 6e-4, diff: 8e-3 },
    brood: { evap: 0.01, diff: 0.08 },
    queen: { evap: 0.01, diff: 0.08 }
  };
  function rateOf(name, params) {
    if (name === "food") return { evap: params.foodEvap, diff: params.trailDiffusion };
    if (name === "home") return { evap: params.homeEvap, diff: params.trailDiffusion };
    return FIXED[name];
  }
  function stepNamed(world, name, field, surfaceOpts, tick) {
    if (tick % field.interval !== 0) return;
    const r = rateOf(name, world.params);
    stepField(field, {
      diff: r.diff * field.interval,
      evap: Math.min(1, r.evap * field.interval * surfaceOpts.evapScale),
      block: surfaceOpts.block,
      blockMask: BLOCK_SOLID,
      persist: surfaceOpts.persist,
      wet: surfaceOpts.wet,
      wx: surfaceOpts.wx,
      wy: surfaceOpts.wy
    });
  }
  function stepSurfaceFields(world) {
    const { surface, weather, tick } = world;
    const opts = {
      block: surface.block,
      persist: surface.persist,
      wet: surface.water,
      wx: weather.windX,
      wy: weather.windY,
      // Rain washes the ground. This is what makes a storm kill a trail.
      evapScale: 1 + 7 * weather.rain
    };
    for (const colony of world.colonies) {
      if (!colony.fields) continue;
      for (const name in colony.fields) stepNamed(world, name, colony.fields[name], opts, tick);
    }
    for (const name in world.fields) stepNamed(world, name, world.fields[name], opts, tick);
  }

  // src/nest/nest.js
  var TOPSOIL_DEPTH = 12;
  var LOAM_DEPTH = 42;
  var WATER_TABLE_DEPTH = 86;
  var STONE_LEVEL = 0.72;
  var STONE_NOISE_SCALE = 14;
  var FALLBACK = [
    CH_ENTRANCE,
    CH_ENTRANCE,
    CH_QUEEN,
    CH_QUEEN,
    CH_STORE,
    CH_ENTRANCE,
    CH_ENTRANCE,
    CH_ENTRANCE,
    CH_QUEEN,
    CH_ENTRANCE
  ];
  function createNest(world, sx, sy, w = NEST_W, h = NEST_H) {
    const n = w * h;
    const r = world.rng;
    const seedOffset = rand(r) * 1e3;
    const nest = {
      w,
      h,
      soil: new Uint8Array(n),
      work: new Float32Array(n),
      moist: new Float32Array(n),
      temp: new Float32Array(n).fill(16),
      hum: new Float32Array(n).fill(0.5),
      water: new Float32Array(n),
      chamberId: new Int16Array(n),
      plan: new Int16Array(n),
      traffic: new Float32Array(n),
      chambers: [],
      nextChamberId: 1,
      sites: [],
      entrances: [],
      vents: [],
      marks: [],
      dirty: true,
      fields: createNestFields(w, h),
      surfaceBlock: new Uint8Array(n).fill(1),
      waterTotal: 0,
      cavedIn: 0,
      sealOrder: false,
      doorPlug: 0
    };
    for (let y = 0; y < h; y++) {
      const wobble = valueNoise(seedOffset, y * 0.05, 3) * 6 - 3;
      for (let x = 0; x < w; x++) {
        const d = y + wobble + valueNoise(x * 0.04 + seedOffset, 11.5, 3) * 8 - 4;
        let soil = SOIL_LOAM;
        if (d < TOPSOIL_DEPTH) soil = SOIL_TOP;
        else if (d >= WATER_TABLE_DEPTH) soil = SOIL_WET;
        else if (d >= LOAM_DEPTH) soil = SOIL_CLAY;
        if (y > 8) {
          const stone = valueNoise(x / STONE_NOISE_SCALE + seedOffset, y / STONE_NOISE_SCALE, 3);
          if (stone > STONE_LEVEL) soil = SOIL_STONE;
        }
        nest.soil[y * w + x] = soil;
        nest.moist[y * w + x] = Math.min(1, 0.15 + y / h * 0.55);
      }
    }
    const nx = Math.round(w / 2 + range(r, -20, 20));
    nest.entrances.push({ nx, sx, sy, open: true, id: 0 });
    carveAir(nest, nx, 0, CH_ENTRANCE, -1);
    return nest;
  }
  function carveAir(nest, x, y, _type, chamberId) {
    const i = y * nest.w + x;
    nest.soil[i] = SOIL_AIR;
    if (chamberId > 0) nest.chamberId[i] = chamberId;
    nest.surfaceBlock[i] = 0;
    nest.dirty = true;
  }
  function openCell(nest, i) {
    nest.soil[i] = SOIL_AIR;
    nest.work[i] = 0;
    nest.surfaceBlock[i] = 0;
    nest.dirty = true;
  }
  function fillCell(nest, i) {
    nest.soil[i] = SOIL_TOP;
    nest.chamberId[i] = 0;
    nest.water[i] = 0;
    nest.surfaceBlock[i] = 1;
    nest.dirty = true;
  }
  function addChamber(nest, type, cx, cy, rx, ry) {
    const chamber = {
      id: nest.nextChamberId++,
      type,
      cx,
      cy,
      rx,
      ry,
      state: "digging",
      cells: [],
      dug: 0,
      createdAt: 0,
      readyAt: -1,
      fromMark: false
    };
    nest.chambers.push(chamber);
    return chamber;
  }
  function carveTunnel(nest, x0, y0, x1, y1) {
    let x = Math.round(x0);
    let y = Math.round(y0);
    const tx = Math.round(x1);
    const ty = Math.round(y1);
    while (x !== tx || y !== ty) {
      if (Math.abs(ty - y) >= Math.abs(tx - x)) y += Math.sign(ty - y);
      else x += Math.sign(tx - x);
      carveAir(nest, x, y, CH_TUNNEL, -1);
    }
  }
  function carveChamber(nest, type, cx, cy, rx, ry) {
    const chamber = addChamber(nest, type, cx, cy, rx, ry);
    chamber.state = "ready";
    chamber.readyAt = 0;
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        if (x < 0 || y < 1 || x >= nest.w || y >= nest.h) continue;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        carveAir(nest, x, y, type, chamber.id);
        chamber.cells.push(y * nest.w + x);
      }
    }
    chamber.dug = chamber.cells.length;
    return chamber;
  }
  var chamberArea = (nest, type) => {
    let area = 0;
    for (const c of nest.chambers) if (c.type === type && c.state === "ready") area += c.dug;
    return area;
  };
  var hasChamber = (nest, type) => nest.chambers.some((c) => c.type === type && c.state === "ready");
  function flood(nest, sources, out, queue) {
    out.fill(-1);
    let head = 0;
    let tail = 0;
    for (const s of sources) {
      if (nest.soil[s] === SOIL_AIR && out[s] === -1) {
        out[s] = 0;
        queue[tail++] = s;
      }
    }
    const w = nest.w;
    const h = nest.h;
    while (head < tail) {
      const c = queue[head++];
      const d = out[c] + 1;
      const cx = c % w;
      const cy = c / w | 0;
      for (let k = 0; k < 4; k++) {
        const nx = cx + DX4[k];
        const ny = cy + DY4[k];
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const n = ny * w + nx;
        if (nest.soil[n] !== SOIL_AIR || out[n] !== -1) continue;
        out[n] = d;
        queue[tail++] = n;
      }
    }
  }
  function ensureNav(world, nest) {
    const cache = world.cache;
    if (cache.nav) return;
    const n = nest.w * nest.h;
    cache.nav = [];
    cache.navStore = [];
    for (let k = 0; k < NUM_NAV; k++) {
      const a = new Int16Array(n).fill(-1);
      cache.navStore.push(a);
      cache.nav.push(a);
    }
    cache.navQueue = new Int32Array(n);
  }
  function rebuildNav(world, nest) {
    ensureNav(world, nest);
    const { navStore, navQueue } = world.cache;
    const byType = [];
    for (let t = 0; t < NUM_CHAMBER_TYPES; t++) byType.push([]);
    for (const e of nest.entrances) if (e.open) byType[CH_ENTRANCE].push(e.nx);
    for (const c of nest.chambers) {
      if (c.state === "collapsed") continue;
      const list = byType[c.type];
      for (const cell of c.cells) if (nest.soil[cell] === SOIL_AIR) list.push(cell);
    }
    for (let t = 0; t < NUM_CHAMBER_TYPES; t++) {
      if (byType[t].length) {
        flood(nest, byType[t], navStore[t], navQueue);
        world.cache.nav[t] = navStore[t];
      }
    }
    for (let t = 0; t < NUM_CHAMBER_TYPES; t++) {
      if (byType[t].length) continue;
      let f = FALLBACK[t];
      while (!byType[f].length && f !== CH_ENTRANCE) f = FALLBACK[f];
      world.cache.nav[t] = navStore[f];
    }
    flood(nest, frontierSources(nest), navStore[NAV_FRONTIER], navQueue);
    const corpses = [];
    for (const b of world.corpses) if (b.layer === 1) corpses.push((b.y | 0) * nest.w + (b.x | 0));
    flood(nest, corpses, navStore[NAV_CORPSE], navQueue);
    nest.dirty = false;
    world.cache.frontierOpen = navStore[NAV_FRONTIER].some((v) => v === 0);
    world.cache.corpseOpen = corpses.length > 0;
  }
  function frontierSources(nest) {
    const out = [];
    const { w, h, plan, soil } = nest;
    const open = (n) => plan[n] > 0 && soil[n] !== SOIL_AIR;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (soil[i] !== SOIL_AIR) continue;
        if (x < w - 1 && open(i + 1) || x > 0 && open(i - 1) || y < h - 1 && open(i + w) || y > 0 && open(i - w)) {
          out.push(i);
        }
      }
    }
    return out;
  }
  function randomChamberCell(world, nest, chamber) {
    if (!chamber || !chamber.cells.length) return null;
    for (let k = 0; k < 12; k++) {
      const c = chamber.cells[Math.floor(rand(world.rng) * chamber.cells.length)];
      if (nest.soil[c] === SOIL_AIR) return c;
    }
    for (const c of chamber.cells) if (nest.soil[c] === SOIL_AIR) return c;
    return null;
  }
  function firstChamber(nest, type) {
    if (type === CH_NURSERY && nest.preferredNursery) {
      const chosen = nest.chambers.find((c) => c.id === nest.preferredNursery && c.state === "ready");
      if (chosen) return chosen;
    }
    for (const c of nest.chambers) if (c.type === type && c.state === "ready") return c;
    return null;
  }
  function carveEstablishedNest(nest) {
    const e = nest.entrances[0].nx;
    carveTunnel(nest, e, 0, e, 22);
    const queen = carveChamber(nest, CH_QUEEN, e, 26, 7, 4);
    carveTunnel(nest, e, 20, e - 18, 20);
    carveChamber(nest, CH_NURSERY, e - 22, 20, 8, 4);
    carveTunnel(nest, e, 16, e + 18, 16);
    carveChamber(nest, CH_STORE, e + 22, 16, 8, 4);
    return queen;
  }
  function carveFoundingChamber(nest) {
    const e = nest.entrances[0].nx;
    carveTunnel(nest, e, 0, e, 14);
    return carveChamber(nest, CH_QUEEN, e, 17, 4, 3);
  }

  // src/data/species.js
  var ALL_FOODS = {
    seed: 1,
    insect: 1,
    fruit: 1,
    nectar: 1,
    honeydew: 1,
    substrate: 1,
    scraps: 1,
    sugar: 1
  };
  var MIN_BURN = 0.5;
  var BASE = {
    /** Multiplies metabolism. The designed species pay for their advantages here. */
    burn: 1,
    /** A nomad has no fixed nest, and moves its whole bivouac every so often. */
    nomad: false,
    speed: 1,
    capacity: 1,
    size: 1,
    attack: 1,
    health: 1,
    aggression: 0.35,
    polygyne: false,
    homeRest: 25,
    maxPopulation: 500,
    growth: 1,
    raidBias: 0,
    brood: "normal",
    foodPref: ALL_FOODS,
    deposit: 1,
    /** How far beyond the usual radius its guards patrol. Above 1 means a territorial species. */
    patrol: 1,
    /** Multiplies the chance of carrying off brood in a raid. Slave-makers live by this. */
    broodThief: 1,
    /** Farmers carry food to a fungus garden, which only slowly turns into something to eat. */
    farmer: false
  };
  var SPECIES = {
    player: {
      ...BASE,
      id: "player",
      name: "Common garden ant",
      latin: "Formica hortensis",
      blurb: "A generalist. Trails well, farms if the chance arises, and adapts to almost anything.",
      colour: "#2a1a12",
      maxPopulation: 28e3,
      aggression: 0.25,
      polygyne: true
    },
    raider: {
      ...BASE,
      id: "raider",
      name: "Crimson raider",
      latin: "Formica ruberrima",
      blurb: "Lives by war. Sends columns against neighbours and carries off whatever they cannot defend.",
      colour: "#7a2316",
      aggression: 0.8,
      attack: 1.5,
      raidBias: 1,
      maxPopulation: 450
    },
    swift: {
      ...BASE,
      id: "swift",
      name: "Pale swift ant",
      latin: "Tapinoma velox",
      blurb: "Light, fast and cowardly. Finds food first and runs when challenged.",
      colour: "#8a6a3c",
      speed: 1.35,
      health: 0.6,
      attack: 0.6,
      aggression: 0.12,
      size: 0.8,
      capacity: 0.7,
      growth: 1.3,
      maxPopulation: 700
    },
    leafcutter: {
      ...BASE,
      id: "leafcutter",
      name: "Green-thumb leafcutter",
      latin: "Atta viridans",
      blurb: "Eats almost nothing it carries. Everything goes to a fungus garden below ground.",
      colour: "#5a3a1c",
      foodPref: {
        seed: 0,
        insect: 0,
        fruit: 1,
        nectar: 0,
        honeydew: 0,
        substrate: 2,
        scraps: 0,
        sugar: 0
      },
      capacity: 1.3,
      farmer: true,
      aggression: 0.25,
      maxPopulation: 600
    },
    slaver: {
      ...BASE,
      id: "slaver",
      name: "Amazon slave-maker",
      latin: "Polyergus praedo",
      blurb: "Cannot feed itself well. Raids brood from others and lets the captives work.",
      colour: "#4b1a1a",
      attack: 1.8,
      aggression: 0.7,
      raidBias: 1.4,
      broodThief: 12,
      capacity: 0.6,
      maxPopulation: 300
    },
    army: {
      ...BASE,
      id: "army",
      name: "Marauding army ant",
      latin: "Eciton praedator",
      blurb: "Has no nest, only a bivouac of living bodies, and moves it every few days. It sweeps the ground in columns and eats what cannot run.",
      colour: "#3a2012",
      aggression: 0.9,
      attack: 1.25,
      speed: 1.15,
      raidBias: 2.5,
      broodThief: 4,
      nomad: true,
      maxPopulation: 600,
      growth: 1.3,
      foodPref: {
        seed: 0,
        insect: 2,
        fruit: 0,
        nectar: 0,
        honeydew: 0,
        substrate: 0,
        scraps: 1,
        sugar: 1
      }
    },
    titan: {
      ...BASE,
      id: "titan",
      name: "Stone titan ant",
      latin: "Camponotus lapidum",
      blurb: "Big bodied, few and territorial. Rarely starts a fight and rarely loses one.",
      colour: "#120c0a",
      size: 1.5,
      health: 2.4,
      attack: 2,
      speed: 0.85,
      capacity: 1.6,
      aggression: 0.55,
      growth: 0.6,
      patrol: 3,
      maxPopulation: 220
    }
  };
  var DESIGN_TRAITS = [
    {
      key: "speed",
      label: "Speed",
      min: 0.7,
      max: 1.4,
      cost: 0.9,
      text: "Faster trips, and everything else that walking pays for."
    },
    {
      key: "capacity",
      label: "Carrying strength",
      min: 0.7,
      max: 1.5,
      cost: 0.7,
      text: "More food per trip."
    },
    {
      key: "size",
      label: "Body size",
      min: 0.75,
      max: 1.4,
      cost: 0.2,
      text: "Bigger bodies carry and bite harder. They already eat more."
    },
    { key: "attack", label: "Bite", min: 0.6, max: 2, cost: 0.35, text: "Fights end sooner." },
    { key: "health", label: "Toughness", min: 0.6, max: 2, cost: 0.35, text: "Harder to kill." },
    {
      key: "aggression",
      label: "Boldness",
      min: 0.1,
      max: 0.8,
      cost: 0,
      text: "Bold ants stand and fight. Timid ants run, and live to forage."
    }
  ];
  function designSpecies(choices = {}) {
    const overrides = { designed: true };
    let burn = 1;
    for (const t of DESIGN_TRAITS) {
      const base = SPECIES.player[t.key];
      const raw = choices[t.key];
      const v = typeof raw === "number" && Number.isFinite(raw) ? Math.min(t.max, Math.max(t.min, raw)) : base;
      overrides[t.key] = v;
      burn += (v - base) / base * t.cost;
    }
    overrides.burn = Math.max(MIN_BURN, burn);
    if (typeof choices.name === "string" && choices.name.trim())
      overrides.name = choices.name.trim().slice(0, 40);
    return overrides;
  }
  var RIVAL_SPECIES = ["raider", "swift", "leafcutter", "slaver", "titan"];

  // src/colony/colony.js
  function createColony(world, id, speciesId, entrance, opts = {}) {
    const species = SPECIES[speciesId];
    const colony = {
      id,
      speciesId,
      species,
      abstractNest: opts.abstractNest ?? true,
      immortal: opts.immortal ?? false,
      extinct: false,
      entrances: [{ x: entrance.x, y: entrance.y, nx: 0, open: true }],
      fields: createColonyFields(world.surface.w, world.surface.h),
      stores: { dry: 0, wet: 0 },
      fungus: { substrate: 0, biomass: 0 },
      // See DESIGN.md section 5. The food equation must balance for every colony at every tick.
      ledger: {
        initial: 0,
        foraged: 0,
        recycled: 0,
        metabolised: 0,
        broodFed: 0,
        spoiled: 0,
        lost: 0
      },
      dayForaged: 0,
      dayDirect: 0,
      dayWalked: 0,
      surfaceDead: 0,
      reports: [],
      reportAt: 0,
      flightCall: false,
      deathsToday: 0,
      stimuli: new Float64Array(NUM_TASKS),
      policy: { taskBias: new Float64Array(NUM_TASKS).fill(1), soldierBias: 1, warTarget: -1 },
      counts: {
        workers: 0,
        soldiers: 0,
        queens: 0,
        males: 0,
        gynes: 0,
        eggs: 0,
        larvae: 0,
        pupae: 0,
        byTask: new Int32Array(NUM_TASKS),
        total: 0
      },
      deaths: new Int32Array(16),
      discoveries: {},
      genome: opts.genome ?? null,
      parent: opts.parent ?? -1,
      name: opts.name ?? species.name,
      nest: null,
      home: null,
      waste: 0,
      alarm: 0,
      alarmAtHome: 0
    };
    return colony;
  }
  function rootOf(world, colony) {
    let c = colony;
    while (c.parent !== void 0 && c.parent >= 0) c = world.colonies[c.parent];
    return c.id;
  }
  var areKin = (world, a, b) => a === b || rootOf(world, a) === rootOf(world, b);
  function colonyFoodHeld(world, colony) {
    const A = world.ants;
    let held = colony.stores.dry + colony.stores.wet + colony.fungus.substrate + colony.fungus.biomass;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.colony[i] !== colony.id) continue;
      held += A.crop[i];
      if (A.loadType[i] >= 1 && A.loadType[i] <= 3) held += A.load[i];
    }
    return held;
  }

  // src/data/food.js
  var FOOD_TYPES = {
    seed: {
      name: "seeds",
      load: L_DRY,
      quality: 1.1,
      carry: "single",
      spoil: 0.05,
      regen: 0,
      amount: [25, 70],
      radius: 2
    },
    insect: {
      name: "dead insect",
      article: "a ",
      load: L_WET,
      quality: 1.6,
      carry: "group",
      spoil: 0.05,
      regen: 0,
      amount: [20, 50],
      radius: 2,
      minCarriers: 5
    },
    fruit: {
      name: "fallen fruit",
      load: L_WET,
      quality: 0.9,
      carry: "cut",
      spoil: 0.05,
      regen: 0,
      amount: [60, 140],
      radius: 3
    },
    nectar: {
      name: "nectar",
      load: L_WET,
      quality: 0.75,
      carry: "single",
      spoil: 0,
      regen: 10,
      amount: [20, 40],
      radius: 3
    },
    honeydew: {
      name: "honeydew",
      load: L_WET,
      quality: 0.85,
      carry: "single",
      spoil: 0,
      regen: 0,
      amount: [2, 6],
      radius: 3
    },
    substrate: {
      name: "leaf litter",
      load: L_SUBSTRATE,
      quality: 0.5,
      carry: "cut",
      spoil: 0.05,
      regen: 0,
      amount: [12, 30],
      radius: 3
    },
    sugar: {
      name: "spilled sugar",
      load: L_WET,
      quality: 2,
      carry: "single",
      spoil: 0.09,
      regen: 0,
      amount: [40, 110],
      radius: 3
    },
    scraps: {
      name: "human scraps",
      load: L_WET,
      quality: 1.4,
      carry: "cut",
      spoil: 0.07,
      regen: 0,
      amount: [30, 70],
      radius: 4
    }
  };

  // src/data/hazards.js
  var HAZARD_TYPES = {
    spider: {
      name: "spider",
      title: "Wolf spider",
      blurb: "Hunts by sight and takes ants one at a time. A determined defence can drive it off.",
      behaviour: "hunter",
      chance: [0.1, 0.14, 0.12, 0],
      health: 12,
      speed: 0.5,
      reach: 3,
      killPeriod: 45,
      life: 3,
      size: 5
    },
    beetle: {
      name: "ground beetle",
      title: "Ground beetle",
      blurb: "Armoured and bad tempered. It comes for food and kills ants that get in the way.",
      behaviour: "hunter",
      chance: [0.08, 0.1, 0.08, 0],
      health: 18,
      speed: 0.35,
      reach: 2.5,
      killPeriod: 70,
      life: 3,
      size: 5
    },
    lizard: {
      name: "lizard",
      title: "Common lizard",
      blurb: "Fast, and hard to hurt. It sits on warm ground and picks ants off a busy trail.",
      behaviour: "hunter",
      chance: [0.02, 0.05, 0.02, 0],
      health: 30,
      speed: 0.9,
      reach: 4,
      killPeriod: 22,
      life: 1,
      size: 11
    },
    bird: {
      name: "bird",
      title: "Blackbird",
      blurb: "Lands, snatches a mouthful of ants, and is gone before alarm has spread.",
      behaviour: "swoop",
      chance: [0.05, 0.05, 0.05, 0.02],
      health: 1e3,
      reach: 6,
      killPeriod: 6,
      life: 0.06,
      size: 14
    },
    antlion: {
      name: "antlion",
      title: "Antlion larva",
      blurb: "Waits at the bottom of a sand pit. Ants who stumble in rarely climb out.",
      behaviour: "trap",
      chance: [0.03, 0.05, 0.03, 0],
      health: 6,
      reach: 3,
      killPeriod: 60,
      life: 12,
      size: 3
    },
    mite: {
      name: "mites",
      title: "Parasitic mites",
      blurb: "Drift through a colony by hitching on bodies, passing disease from ant to ant.",
      behaviour: "infest",
      chance: [0.03, 0.04, 0.04, 0],
      health: 1,
      speed: 0.15,
      reach: 3,
      infect: 0.1,
      life: 5,
      size: 1
    },
    fly: {
      name: "parasitic fly",
      title: "Phorid fly",
      blurb: "Hovers above trails and injects eggs into workers. Foragers cower when one is near.",
      behaviour: "infest",
      chance: [0.02, 0.05, 0.03, 0],
      health: 2,
      speed: 0.8,
      reach: 2.5,
      infect: 0.35,
      life: 2,
      size: 2
    },
    spores: {
      name: "fungal spores",
      title: "Fungal spores",
      blurb: "A patch of infection on the ground. Ants carry it home on their bodies.",
      behaviour: "patch",
      chance: [0.04, 0.03, 0.08, 0],
      health: 1e6,
      reach: 7,
      infect: 0.06,
      life: 5,
      size: 7
    },
    pesticide: {
      name: "pesticide",
      title: "Pesticide",
      blurb: "Sprayed by the gardener. It lingers and kills anything that walks through it.",
      behaviour: "poison",
      chance: [0.015, 0.03, 0.015, 0],
      health: 1e6,
      reach: 16,
      life: 4,
      size: 16
    },
    foot: {
      name: "gardener's foot",
      title: "A gardener's foot",
      blurb: "Comes down with no warning at all. Then there is nothing to do but carry on.",
      behaviour: "stomp",
      chance: [0.03, 0.05, 0.03, 0.01],
      health: 1e6,
      reach: 7,
      life: 0.03,
      size: 7
    },
    hose: {
      name: "hose",
      title: "Garden hose",
      blurb: "A flood from the sky in a small circle. Trails wash away and low ground fills.",
      behaviour: "hose",
      chance: [0.015, 0.05, 0.015, 0],
      health: 1e6,
      reach: 14,
      life: 0.5,
      size: 14
    },
    mower: {
      name: "lawnmower",
      title: "Lawnmower",
      blurb: "A roar, a line of destruction from edge to edge, and silence.",
      behaviour: "mower",
      chance: [0.015, 0.03, 0.015, 0],
      health: 1e6,
      reach: 7,
      life: 0.4,
      size: 10,
      speed: 1.1
    }
  };
  var HAZARD_KEYS = Object.keys(HAZARD_TYPES);

  // src/surface/resources.js
  var SMELL_MARGIN = 7;
  function addResource(world, kind, x, y, amount, extra = {}) {
    const type = FOOD_TYPES[kind];
    const r = {
      id: world.nextResourceId++,
      kind,
      x,
      y,
      amount,
      max: amount,
      quality: type.quality,
      load: type.load,
      radius: extra.radius ?? type.radius,
      carry: type.carry,
      spoil: type.spoil,
      regen: extra.regen ?? type.regen,
      minCarriers: type.minCarriers ?? 0,
      carriers: 0,
      moved: 0,
      visits: 0,
      lastVisit: -1,
      bornAt: world.tick,
      discoveredBy: 0,
      herd: extra.herd ?? 0,
      tended: 0,
      placed: extra.placed ?? false
    };
    world.resources.push(r);
    world.foodWorld.created += amount;
    world.cache.resDirty = true;
    return r;
  }
  function refreshResourceGrid(world) {
    const { surface, resources, cache } = world;
    const { w, h } = surface;
    if (!cache.resAt) {
      cache.resAt = new Int32Array(w * h);
      cache.resHalo = new Int32Array(w * h);
    }
    cache.resAt.fill(0);
    cache.resHalo.fill(0);
    for (let k = 0; k < resources.length; k++) {
      const r = resources[k];
      const reach = r.radius + SMELL_MARGIN;
      const x0 = Math.max(0, Math.floor(r.x - reach));
      const x1 = Math.min(w - 1, Math.ceil(r.x + reach));
      const y0 = Math.max(0, Math.floor(r.y - reach));
      const y1 = Math.min(h - 1, Math.ceil(r.y + reach));
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = x + 0.5 - r.x;
          const dy = y + 0.5 - r.y;
          const d2 = dx * dx + dy * dy;
          if (d2 <= reach * reach) cache.resHalo[y * w + x] = k + 1;
          if (d2 <= r.radius * r.radius) cache.resAt[y * w + x] = k + 1;
        }
      }
    }
    cache.resDirty = false;
  }
  function takeFromResource(world, r, want) {
    const got = Math.min(want, r.amount);
    r.amount -= got;
    r.visits++;
    r.lastVisit = world.tick;
    world.foodWorld.harvested += got;
    return got;
  }
  function stepResources(world) {
    if (world.tick % 30 !== 0) return;
    const dt = 30 / TICKS_PER_DAY;
    const list = world.resources;
    let write2 = 0;
    for (let k = 0; k < list.length; k++) {
      const r = list[k];
      if (r.spoil > 0) {
        const lost = r.amount * r.spoil * dt;
        r.amount -= lost;
        world.foodWorld.decayed += lost;
      }
      if (r.regen > 0 && r.amount < r.max) {
        const gain = Math.min(r.regen * dt, r.max - r.amount);
        r.amount += gain;
        world.foodWorld.created += gain;
      }
      if (r.amount < 0.02 && r.regen === 0) {
        world.foodWorld.decayed += r.amount;
        world.chronicleEvents.push({
          type: "sourceGone",
          kind: r.kind,
          x: r.x,
          y: r.y,
          visits: r.visits,
          id: r.id,
          tick: world.tick
        });
        world.cache.resDirty = true;
        continue;
      }
      list[write2++] = r;
    }
    list.length = write2;
  }

  // src/surface/surface.js
  function createSurface(w, h) {
    const n = w * h;
    return {
      w,
      h,
      terrain: new Uint8Array(n),
      elevation: new Float32Array(n),
      block: new Uint8Array(n),
      speed: new Float32Array(n).fill(1),
      persist: new Float32Array(n).fill(1),
      water: new Float32Array(n),
      mound: new Uint16Array(n),
      bridge: new Int32Array(n).fill(-1),
      moisture: 0.3,
      floodLevel: 0,
      hose: []
    };
  }
  function setTerrain(surface, i, type) {
    surface.terrain[i] = type;
    surface.speed[i] = TERRAIN_SPEED[type];
    surface.persist[i] = TERRAIN_PERSIST[type];
    if (TERRAIN_SPEED[type] === 0) surface.block[i] |= BLOCK_SOLID;
    else surface.block[i] &= ~BLOCK_SOLID;
  }
  function nearestCell(surface, x, y, ok, maxRadius = 40) {
    const cx = Math.max(0, Math.min(surface.w - 1, Math.round(x)));
    const cy = Math.max(0, Math.min(surface.h - 1, Math.round(y)));
    for (let r = 0; r <= maxRadius; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < 0 || ny < 0 || nx >= surface.w || ny >= surface.h) continue;
          if (ok(ny * surface.w + nx)) return { x: nx, y: ny };
        }
      }
    }
    return null;
  }

  // src/player/commands.js
  var POLICY_MIN = 0.1;
  var POLICY_MAX = 4;
  var MAX_BRUSH_RADIUS = 24;
  var MAX_BRUSH_AMOUNT = 12;
  var MAX_MARKS = 16;
  var MAX_PLACED_FOOD = 200;
  var MAX_LINE = 80;
  var EXPEDITION_PAINT = 3;
  var EXPEDITION_SPACING = 2;
  var EXPEDITION_SCOUT_BIAS = 2.5;
  var EXPEDITION_DAYS = 3;
  var WAR_PARTY_SHARE = 0.25;
  var WAR_PARTY_MIN = 10;
  var WAR_DAYS = 4;
  var EVACUATE_DAYS = 2;
  var COUNTER_REACH = 18;
  var COUNTER_DAMAGE = 0.5;
  var ALATE_BOOST_DAYS = 12;
  var num = (v, lo, hi) => typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : null;
  var inMap = (world, x, y) => {
    const s = world.surface;
    return typeof x === "number" && typeof y === "number" && x >= 0 && y >= 0 && x < s.w && y < s.h;
  };
  function paint(world, c) {
    const field = world.fields[c.field === "repel" || c.field === "nogo" ? "repel" : "attract"];
    if (!inMap(world, c.x, c.y)) return false;
    const r = num(c.r ?? 3, 0.5, MAX_BRUSH_RADIUS);
    const amount = num(c.amount ?? 3, 0, MAX_BRUSH_AMOUNT) * (c.field === "nogo" ? 3 : 1);
    if (r === null || !amount) return false;
    const s = world.surface;
    for (let y = Math.floor(c.y - r); y <= Math.ceil(c.y + r); y++) {
      for (let x = Math.floor(c.x - r); x <= Math.ceil(c.x + r); x++) {
        if (x < 0 || y < 0 || x >= s.w || y >= s.h) continue;
        const d = Math.hypot(x - c.x, y - c.y);
        if (d > r || s.block[y * s.w + x] & 1) continue;
        deposit(field, x, y, amount * (1 - d / (r + 1)));
      }
    }
    world.stats.brushStrokes = (world.stats.brushStrokes ?? 0) + 1;
    return true;
  }
  function setPolicy(world, c) {
    const policy = world.colonies[0].policy;
    if (Number.isInteger(c.task) && c.task > 0 && c.task < NUM_TASKS) {
      const v = num(c.value, POLICY_MIN, POLICY_MAX);
      if (v === null) return false;
      policy.taskBias[c.task] = v;
      return true;
    }
    if (c.soldierBias !== void 0) {
      const v = num(c.soldierBias, 0, POLICY_MAX);
      if (v === null) return false;
      policy.soldierBias = v;
      return true;
    }
    return false;
  }
  function mark(world, c) {
    const nest = world.colonies[0].nest;
    if (!nest || nest.marks.length >= MAX_MARKS) return false;
    const x = num(c.x, 4, nest.w - 5);
    const y = num(c.y, 2, nest.h - 5);
    if (x === null || y === null) return false;
    if (c.kind === "chamber") {
      if (!Number.isInteger(c.chamberType) || c.chamberType < 1 || c.chamberType >= NUM_CHAMBER_TYPES - 1)
        return false;
      nest.marks.push({ kind: "chamber", type: c.chamberType, x: Math.round(x), y: Math.round(y) });
      return true;
    }
    if (c.kind === "tunnel") {
      const x1 = num(c.x1, 2, nest.w - 3);
      const y1 = num(c.y1, 1, nest.h - 3);
      if (x1 === null || y1 === null) return false;
      nest.marks.push({
        kind: "tunnel",
        x: Math.round(x),
        y: Math.round(y),
        x1: Math.round(x1),
        y1: Math.round(y1)
      });
      return true;
    }
    if (c.kind === "vent") {
      nest.marks.push({ kind: "vent", x: Math.round(x), y: Math.round(y) });
      return true;
    }
    return false;
  }
  function placeFood(world, c) {
    if (world.rules && (world.rules.interventions === false || world.rules.placedFood === false))
      return false;
    if (!FOOD_TYPES[c.kind] || !inMap(world, c.x, c.y)) return false;
    const amount = num(c.amount ?? 30, 1, MAX_PLACED_FOOD);
    if (amount === null) return false;
    const s = world.surface;
    const spot = nearestCell(s, c.x, c.y, (i) => s.block[i] === 0);
    if (!spot) return false;
    addResource(world, c.kind, spot.x + 0.5, spot.y + 0.5, amount, { placed: true });
    world.stats.foodPlaced = (world.stats.foodPlaced ?? 0) + amount;
    return true;
  }
  function cellsOnLine(x0, y0, x1, y1) {
    const cells = [];
    const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)));
    if (n > MAX_LINE) return cells;
    for (let k = 0; k <= n; k++) {
      const t = n ? k / n : 0;
      cells.push([Math.round(x0 + (x1 - x0) * t), Math.round(y0 + (y1 - y0) * t)]);
    }
    return cells;
  }
  function occupiedCells(world) {
    const s = world.surface;
    const A = world.ants;
    const set = /* @__PURE__ */ new Set();
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.layer[i] === 0) set.add((A.y[i] | 0) * s.w + (A.x[i] | 0));
    }
    return set;
  }
  function barrier(world, c) {
    if (world.rules && world.rules.interventions === false) return false;
    if (!inMap(world, c.x0, c.y0) || !inMap(world, c.x1, c.y1)) return false;
    const s = world.surface;
    const occupied = occupiedCells(world);
    const remove = c.remove === true;
    let changed = 0;
    for (const [x, y] of cellsOnLine(c.x0, c.y0, c.x1, c.y1)) {
      const i = y * s.w + x;
      if (remove) {
        if (s.terrain[i] === TR_BARRIER) {
          setTerrain(s, i, TR_DIRT);
          changed++;
        }
        continue;
      }
      if (occupied.has(i) || s.block[i] & 1 || nearDoor(world, x, y)) continue;
      setTerrain(s, i, TR_BARRIER);
      changed++;
    }
    world.cache.barrierChanged = true;
    return changed > 0;
  }
  function nearDoor(world, x, y) {
    const DOOR_CLEARANCE = 3;
    for (const col of world.colonies) {
      for (const e of col.entrances) {
        if (Math.hypot(e.x - x, e.y - y) < DOOR_CLEARANCE) return true;
      }
    }
    return false;
  }
  function plank(world, c) {
    if (world.rules && world.rules.interventions === false) return false;
    if (!inMap(world, c.x0, c.y0) || !inMap(world, c.x1, c.y1)) return false;
    const s = world.surface;
    let changed = 0;
    for (const [x, y] of cellsOnLine(c.x0, c.y0, c.x1, c.y1)) {
      const i = y * s.w + x;
      if (s.block[i] & 1) continue;
      if (s.bridge[i] === -1) {
        s.bridge[i] = -2;
        s.block[i] &= ~BLOCK_WATER;
        changed++;
      }
    }
    if (changed) world.stats.planks = (world.stats.planks ?? 0) + changed;
    return changed > 0;
  }
  function moveEntrance(world, c) {
    const colony = world.colonies[0];
    const nest = colony.nest;
    const s = world.surface;
    if (!nest || !inMap(world, c.x, c.y)) return false;
    const spot = nearestCell(s, c.x, c.y, (i) => s.block[i] === 0, 12);
    if (!spot) return false;
    const old = nest.entrances.find((e) => e.open) ?? nest.entrances[0];
    const nx = Math.round(Math.max(4, Math.min(nest.w - 5, old.nx + (spot.x - old.sx) * 0.5)));
    if (nest.entrances.some((e) => e.nx === nx)) return false;
    const start = nest.chambers.find((ch) => ch.state === "ready");
    const tunnel = planTunnel(
      world,
      colony,
      start ? start.cx : nx,
      start ? start.cy : 5,
      nx,
      0,
      false
    );
    if (!tunnel) return false;
    tunnel.newEntrance = { sx: spot.x, sy: spot.y, nx, keepOld: c.keepOld === true };
    return true;
  }
  function openPlannedEntrance(world, colony, chamber) {
    const plan = chamber.newEntrance;
    const nest = colony.nest;
    if (!plan || chamber.opened) return;
    chamber.opened = true;
    const entrance = { nx: plan.nx, sx: plan.sx, sy: plan.sy, open: true, id: nest.entrances.length };
    if (!plan.keepOld) for (const e of nest.entrances) e.open = false;
    nest.entrances.push(entrance);
    colony.entrances.unshift({ x: plan.sx, y: plan.sy, nx: plan.nx, open: true });
    nest.dirty = true;
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.colony[i] === colony.id) {
        A.homeX[i] = plan.sx;
        A.homeY[i] = plan.sy;
      }
    }
    world.chronicleEvents.push({ type: "entranceMoved", x: plan.sx, y: plan.sy, tick: world.tick });
  }
  function relocateBrood(world, c) {
    const nest = world.colonies[0].nest;
    if (!nest || !Number.isInteger(c.chamberId)) return false;
    const room = nest.chambers.find((ch) => ch.id === c.chamberId && ch.state === "ready");
    if (!room || room.type === 9) return false;
    room.type = CH_NURSERY;
    nest.preferredNursery = room.id;
    nest.dirty = true;
    return true;
  }
  function triggerNuptial(world) {
    const colony = world.colonies[0];
    colony.alateBoostUntil = world.tick + ALATE_BOOST_DAYS * TICKS_PER_DAY;
    colony.flightCall = true;
    return true;
  }
  function expedition(world, c) {
    if (!inMap(world, c.x, c.y)) return false;
    const colony = world.colonies[0];
    const e = colony.entrances[0];
    const n = Math.ceil(Math.hypot(c.x - e.x, c.y - e.y) / EXPEDITION_SPACING);
    for (let k = 0; k <= n; k++) {
      const t = n ? k / n : 0;
      const x = e.x + (c.x - e.x) * t;
      const y = e.y + (c.y - e.y) * t;
      if (!(world.surface.block[(y | 0) * world.surface.w + (x | 0)] & 1))
        deposit(world.fields.attract, x, y, EXPEDITION_PAINT);
    }
    colony.scoutBoostUntil = world.tick + EXPEDITION_DAYS * TICKS_PER_DAY;
    colony.scoutBoost = EXPEDITION_SCOUT_BIAS;
    return true;
  }
  function declareWar(world, c) {
    const colony = world.colonies[0];
    if (c.target === null || c.target === -1) {
      colony.policy.warTarget = -1;
      colony.raid = null;
      return true;
    }
    const target = world.colonies[c.target];
    if (!target || target === colony || target.extinct || areKin(world, colony, target)) return false;
    const adults2 = colony.counts.workers + colony.counts.soldiers;
    colony.policy.warTarget = target.id;
    colony.raid = {
      target: target.id,
      until: world.tick + WAR_DAYS * TICKS_PER_DAY,
      slots: Math.max(WAR_PARTY_MIN, adults2 * WAR_PARTY_SHARE)
    };
    colony.policy.taskBias[4] = Math.max(colony.policy.taskBias[4], 1.5);
    world.chronicleEvents.push({ type: "warDeclared", target: target.id, tick: world.tick });
    return true;
  }
  function sealDoors(world, c) {
    const nest = world.colonies[0].nest;
    if (!nest || typeof c.shut !== "boolean") return false;
    nest.sealOrder = c.shut;
    return true;
  }
  function evacuate(world) {
    const colony = world.colonies[0];
    if (!colony.nest) return false;
    colony.nest.evacuateUntil = world.tick + EVACUATE_DAYS * TICKS_PER_DAY;
    colony.alarm = 1;
    world.chronicleEvents.push({ type: "evacuation", tick: world.tick });
    return true;
  }
  function counterPest(world, c) {
    if (!inMap(world, c.x, c.y)) return false;
    let hit = 0;
    for (const h of world.hazards) {
      if (Math.hypot(h.x - c.x, h.y - c.y) > COUNTER_REACH) continue;
      const b = HAZARD_TYPES[h.key].behaviour;
      if (b === "infest" || b === "patch" || b === "poison") {
        h.until = world.tick;
        hit++;
      } else if (b === "hunter" || b === "trap") {
        h.health -= h.maxHealth * COUNTER_DAMAGE;
        hit++;
      }
    }
    return hit > 0;
  }
  var HANDLERS = {
    paint,
    policy: setPolicy,
    mark,
    clearMarks: (world) => {
      const nest = world.colonies[0].nest;
      if (nest) nest.marks.length = 0;
      return !!nest;
    },
    placeFood,
    barrier,
    plank,
    moveEntrance,
    relocateBrood,
    triggerNuptial,
    expedition,
    declareWar,
    evacuate,
    sealDoors,
    counterPest
  };
  function applyCommands(world) {
    if (!world.commands.length) return;
    const list = world.commands;
    world.commands = [];
    for (const c of list) {
      const handler = c && Object.hasOwn(HANDLERS, c.type) ? HANDLERS[c.type] : null;
      const ok = handler ? handler(world, c) : false;
      world.commandLog = world.commandLog ?? [];
      world.commandLog.push({ tick: world.tick, type: c?.type, ok });
      if (world.commandLog.length > 200) world.commandLog.shift();
    }
  }
  function issue(world, command) {
    world.commands.push(command);
  }

  // src/nest/digging.js
  var BROOD_PER_CELL = 2.2;
  var FOOD_PER_CELL = 2.5;
  var ADULTS_PER_CELL = 1.6;
  var WASTE_PER_CELL = 3;
  var MIN_NEED = 0.75;
  var MAX_DIG_NEED = 1;
  var IDEAL_DEPTH = {
    [CH_QUEEN]: 34,
    [CH_NURSERY]: 22,
    [CH_STORE]: 16,
    [CH_FUNGUS]: 40,
    [CH_WASTE]: 28,
    [CH_GRAVE]: 14,
    [CH_GUARD]: 6,
    [CH_HIBERNATE]: 62
  };
  var CANDIDATES = 40;
  var ROUTE_ATTEMPTS = 6;
  var MAX_OPEN_SITES = 3;
  var MARK_NUDGES = [
    [0, 0],
    [3, 0],
    [-3, 0],
    [0, 3],
    [0, -3],
    [5, 3],
    [-5, 3],
    [5, -3],
    [-5, -3]
  ];
  var CHAMBER_MARGIN = 3;
  var MAX_TUNNEL_LENGTH = 70;
  var WATER_TABLE_AVOID = 80;
  var TRAFFIC_BONUS = 0.02;
  var TRAFFIC_BONUS_MAX = 8;
  function chamberNeeds(world, colony) {
    const nest = colony.nest;
    const c = colony.counts;
    const adults2 = c.workers + c.soldiers;
    const brood = c.eggs + c.larvae + c.pupae;
    const food2 = colony.stores.dry + colony.stores.wet;
    const season = seasonOf(world.tick);
    const needs = {};
    const nursery = chamberArea(nest, CH_NURSERY);
    needs[CH_NURSERY] = nursery ? brood / (nursery * BROOD_PER_CELL) : brood > 3 && adults2 >= 8 ? 1.5 : 0;
    const store = chamberArea(nest, CH_STORE);
    needs[CH_STORE] = store ? food2 / (store * FOOD_PER_CELL) : food2 > 12 && adults2 >= 12 ? 1.2 : 0;
    const hibernate = chamberArea(nest, CH_HIBERNATE);
    const wantHib = season === SUMMER || season === AUTUMN;
    needs[CH_HIBERNATE] = hibernate ? wantHib ? adults2 / (hibernate * ADULTS_PER_CELL * 3) : 0 : wantHib && adults2 > 20 ? 1.1 : 0;
    const waste = chamberArea(nest, CH_WASTE);
    needs[CH_WASTE] = waste ? colony.waste / (waste * WASTE_PER_CELL) : adults2 > 40 ? 0.9 : 0;
    needs[CH_GRAVE] = hasChamber(nest, CH_GRAVE) ? 0 : adults2 > 80 ? 0.8 : 0;
    needs[CH_GUARD] = hasChamber(nest, CH_GUARD) ? 0 : adults2 > 150 && colony.alarmEver ? 0.85 : 0;
    needs[CH_FUNGUS] = hasChamber(nest, CH_FUNGUS) ? 0 : colony.substrateSeen > 8 && adults2 > 30 ? 1 : 0;
    let area = 0;
    for (const ch of nest.chambers) if (ch.state === "ready") area += ch.dug;
    needs[CH_HIBERNATE] = Math.max(
      needs[CH_HIBERNATE],
      adults2 / Math.max(1, area * ADULTS_PER_CELL * 4) * 0.9
    );
    return needs;
  }
  function updateDigNeed(world, colony) {
    const needs = chamberNeeds(world, colony);
    let top = 0;
    for (const k in needs) if (needs[k] > top) top = needs[k];
    const open = colony.nest.sites.length;
    const marks = colony.nest.marks.length;
    colony.digNeed = Math.min(MAX_DIG_NEED, Math.max(0, top - 0.5)) + (open ? 0.5 : 0) + (marks ? 0.7 : 0);
    colony.chamberNeeds = needs;
  }
  function nearestAir(nest, x, y, radius) {
    const { w, h, soil } = nest;
    let best = -1;
    let bestD = Infinity;
    for (let cy = Math.max(0, y - radius); cy <= Math.min(h - 1, y + radius); cy++) {
      for (let cx = Math.max(0, x - radius); cx <= Math.min(w - 1, x + radius); cx++) {
        if (soil[cy * w + cx] !== SOIL_AIR) continue;
        const d = (cx - x) * (cx - x) + (cy - y) * (cy - y);
        if (d < bestD) {
          bestD = d;
          best = cy * w + cx;
        }
      }
    }
    return best;
  }
  function routeCells(nest, x0, y0, x1, y1, ownerId) {
    const { w, soil, plan, chamberId } = nest;
    const out = [];
    let x = x0;
    let y = y0;
    let guard = 0;
    while ((x !== x1 || y !== y1) && guard++ < 400) {
      if (Math.abs(y1 - y) >= Math.abs(x1 - x)) y += Math.sign(y1 - y);
      else x += Math.sign(x1 - x);
      const i = y * w + x;
      if (soil[i] === SOIL_STONE) return null;
      if (soil[i] === SOIL_AIR) continue;
      if (chamberId[i] > 0 && chamberId[i] !== ownerId) return null;
      if (plan[i] > 0 && plan[i] !== ownerId) return null;
      out.push(i);
    }
    return out;
  }
  function scoreSite(world, nest, type, cx, cy, rx, ry) {
    const { w, h, soil, plan } = nest;
    if (cx - rx < 3 || cx + rx >= w - 3 || cy - ry < 3 || cy + ry >= h - 3) return -Infinity;
    let hardness = 0;
    let cells = 0;
    for (let y = cy - ry - CHAMBER_MARGIN; y <= cy + ry + CHAMBER_MARGIN; y++) {
      for (let x = cx - rx - CHAMBER_MARGIN; x <= cx + rx + CHAMBER_MARGIN; x++) {
        const i = y * w + x;
        const dx = (x - cx) / (rx + CHAMBER_MARGIN);
        const dy = (y - cy) / (ry + CHAMBER_MARGIN);
        if (dx * dx + dy * dy > 1) continue;
        if (plan[i] > 0 || soil[i] === SOIL_AIR) return -Infinity;
        const ex = (x - cx) / rx;
        const ey = (y - cy) / ry;
        if (ex * ex + ey * ey > 1) continue;
        if (soil[i] === SOIL_STONE || soil[i] === SOIL_WET) return -Infinity;
        hardness += SOIL_HARDNESS[soil[i]];
        cells++;
      }
    }
    const air = nearestAir(nest, cx, cy, 34);
    if (air < 0) return -Infinity;
    const ax = air % w;
    const ay = Math.floor(air / w);
    const run = Math.abs(ax - cx) + Math.abs(ay - cy);
    if (run > MAX_TUNNEL_LENGTH) return -Infinity;
    const ideal = IDEAL_DEPTH[type] ?? 25;
    let score = -Math.abs(cy - ideal) * 0.9;
    score -= hardness / Math.max(1, cells) * 5;
    score -= run * 0.4;
    score += Math.min(TRAFFIC_BONUS_MAX, nest.traffic[air] * TRAFFIC_BONUS);
    if (cy > WATER_TABLE_AVOID) score -= 30;
    if (type === CH_WASTE || type === CH_GRAVE) {
      const nursery = nest.chambers.find((c) => c.type === CH_NURSERY);
      if (nursery) score += Math.min(30, Math.abs(cx - nursery.cx)) * 0.5;
    }
    score += rand(world.rng) * 9;
    return score;
  }
  function chamberSize(world, colony, type) {
    const adults2 = colony.counts.workers + colony.counts.soldiers;
    const scale = Math.min(2.2, 1 + adults2 / 900);
    const baseRx = type === CH_GUARD ? 4 : type === CH_HIBERNATE ? 9 : 7;
    const baseRy = type === CH_GUARD ? 2 : 3;
    const rx = Math.round(baseRx * scale + rand(world.rng) * 2);
    return { rx, ry: Math.round(baseRy * Math.sqrt(scale)) + (rand(world.rng) < 0.5 ? 1 : 0) };
  }
  function planChamber(world, colony, type, cx, cy, rx, ry, fromMark) {
    const nest = colony.nest;
    const { w, h, soil, plan } = nest;
    const air = nearestAir(nest, cx, cy, 40);
    if (air < 0) return null;
    const chamber = addChamber(nest, type, cx, cy, rx, ry);
    const route = routeCells(nest, air % w, Math.floor(air / w), cx, cy, chamber.id);
    if (!route) {
      nest.chambers.pop();
      return null;
    }
    const site = { chamberId: chamber.id, remaining: 0 };
    const ellipse = [];
    for (let y = cy - ry; y <= cy + ry; y++) {
      for (let x = cx - rx; x <= cx + rx; x++) {
        if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) continue;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy > 1) continue;
        const i = y * w + x;
        if (soil[i] === SOIL_STONE || soil[i] === SOIL_AIR) continue;
        ellipse.push(i);
      }
    }
    for (const i of route) {
      if (plan[i] === 0) {
        plan[i] = chamber.id;
        site.remaining++;
      }
    }
    for (const i of ellipse) {
      if (plan[i] === 0) {
        plan[i] = chamber.id;
        site.remaining++;
      }
      chamber.cells.push(i);
    }
    chamber.createdAt = world.tick;
    chamber.fromMark = fromMark;
    nest.sites.push(site);
    nest.dirty = true;
    world.chronicleEvents.push({
      type: "chamberPlanned",
      chamberType: type,
      x: cx,
      y: cy,
      fromMark,
      tick: world.tick
    });
    return chamber;
  }
  function planTunnel(world, colony, x0, y0, x1, y1, isVent) {
    const nest = colony.nest;
    const chamber = addChamber(nest, CH_TUNNEL, x1, y1, 1, 1);
    const start = nearestAir(nest, x0, y0, 40);
    if (start < 0) {
      nest.chambers.pop();
      return null;
    }
    const route = routeCells(nest, start % nest.w, Math.floor(start / nest.w), x1, y1, chamber.id);
    if (!route || !route.length) {
      nest.chambers.pop();
      return null;
    }
    const site = { chamberId: chamber.id, remaining: 0 };
    for (const i of route) {
      if (nest.plan[i] === 0) {
        nest.plan[i] = chamber.id;
        site.remaining++;
      }
    }
    chamber.createdAt = world.tick;
    chamber.fromMark = true;
    chamber.isVent = isVent;
    nest.sites.push(site);
    nest.dirty = true;
    return chamber;
  }
  function processMark(world, colony) {
    const nest = colony.nest;
    const mark2 = nest.marks.shift();
    if (!mark2) return false;
    if (mark2.kind === "chamber") {
      const { rx, ry } = chamberSize(world, colony, mark2.type);
      for (const [dx, dy] of MARK_NUDGES) {
        if (scoreSite(world, nest, mark2.type, mark2.x + dx, mark2.y + dy, rx, ry) === -Infinity)
          continue;
        if (planChamber(world, colony, mark2.type, mark2.x + dx, mark2.y + dy, rx, ry, true))
          return true;
      }
      world.chronicleEvents.push({ type: "markFailed", chamberType: mark2.type, tick: world.tick });
      return false;
    }
    if (mark2.kind === "tunnel")
      return !!planTunnel(world, colony, mark2.x, mark2.y, mark2.x1, mark2.y1, false);
    if (mark2.kind === "vent") return !!planTunnel(world, colony, mark2.x, mark2.y, mark2.x, 0, true);
    return false;
  }
  function proposeSite(world, colony) {
    const nest = colony.nest;
    if (nest.marks.length && processMark(world, colony)) return true;
    if (nest.sites.length >= MAX_OPEN_SITES) return false;
    const needs = colony.chamberNeeds ?? chamberNeeds(world, colony);
    let type = -1;
    let top = MIN_NEED;
    const underway = new Set(
      nest.sites.map((s) => nest.chambers.find((c) => c.id === s.chamberId)?.type)
    );
    for (const k in needs) {
      if (needs[k] > top && !underway.has(Number(k))) {
        top = needs[k];
        type = Number(k);
      }
    }
    if (type < 0) return false;
    const { rx, ry } = chamberSize(world, colony, type);
    const scored = [];
    for (let n = 0; n < CANDIDATES; n++) {
      const cx = Math.floor(rand(world.rng) * (nest.w - 8)) + 4;
      const cy = Math.floor(rand(world.rng) * (nest.h - 8)) + 4;
      const score = scoreSite(world, nest, type, cx, cy, rx, ry);
      if (score !== -Infinity) scored.push({ score, cx, cy });
    }
    scored.sort((a, b) => b.score - a.score || a.cy - b.cy || a.cx - b.cx);
    for (const s of scored.slice(0, ROUTE_ATTEMPTS)) {
      if (planChamber(world, colony, type, s.cx, s.cy, rx, ry, false)) return true;
    }
    return false;
  }
  function onCellDug(world, colony, i) {
    const nest = colony.nest;
    const id = nest.plan[i];
    nest.plan[i] = 0;
    openCell(nest, i);
    const chamber = nest.chambers.find((c) => c.id === id);
    if (!chamber) return;
    const site = nest.sites.find((s) => s.chamberId === id);
    if (chamber.type !== CH_TUNNEL) {
      const dx = i % nest.w - chamber.cx;
      const dy = Math.floor(i / nest.w) - chamber.cy;
      const ex = dx / chamber.rx;
      const ey = dy / chamber.ry;
      if (ex * ex + ey * ey <= 1) {
        nest.chamberId[i] = id;
        chamber.dug++;
      }
      if (chamber.state === "digging" && chamber.dug >= chamber.cells.length * 0.7) {
        chamber.state = "ready";
        chamber.readyAt = world.tick;
        world.chronicleEvents.push({
          type: "chamberReady",
          chamberType: chamber.type,
          x: chamber.cx,
          y: chamber.cy,
          fromMark: chamber.fromMark,
          tick: world.tick
        });
      }
    }
    if (site) {
      site.remaining--;
      if (site.remaining <= 0) {
        nest.sites.splice(nest.sites.indexOf(site), 1);
        if (chamber.newEntrance) openPlannedEntrance(world, colony, chamber);
        if (chamber.isVent && !chamber.done) {
          chamber.done = true;
          nest.vents.push({ x: chamber.cx, tick: world.tick });
        }
        if (chamber.type === CH_TUNNEL) chamber.state = "ready";
      }
    }
  }
  function cancelSite(nest, chamberId) {
    nest.plan.forEach((v, i) => {
      if (v === chamberId) nest.plan[i] = 0;
    });
    const k = nest.sites.findIndex((s) => s.chamberId === chamberId);
    if (k >= 0) nest.sites.splice(k, 1);
    nest.dirty = true;
  }

  // src/ants/spawn.js
  var MALE_LIFESPAN_DAYS = 18;
  var GYNE_LIFESPAN_DAYS = 40;
  var LIFE_VARIATION = 0.18;
  var SOLDIER_SIZE = 1.45;
  var MALE_SIZE = 0.8;
  var QUEEN_SIZE = 1.9;
  function lifespanOf(world, caste) {
    const p = world.params;
    const r = world.rng;
    const noise = 1 + LIFE_VARIATION * gauss(r);
    if (caste === QUEEN) return p.queenLifespan * TICKS_PER_YEAR * Math.max(0.3, noise);
    if (caste === MALE) return MALE_LIFESPAN_DAYS * TICKS_PER_DAY * Math.max(0.3, noise);
    if (caste === GYNE) return GYNE_LIFESPAN_DAYS * TICKS_PER_DAY * Math.max(0.3, noise);
    return p.workerLifespan * TICKS_PER_DAY * Math.max(0.3, noise);
  }
  function spawnAdult(world, colony, caste, x, y, layer) {
    const A = world.ants;
    const i = allocAnt(A);
    if (i < 0) return -1;
    const r = world.rng;
    const species = colony.species;
    A.colony[i] = colony.id;
    A.caste[i] = caste;
    A.layer[i] = layer;
    A.x[i] = x;
    A.y[i] = y;
    A.h[i] = rand(r) * 2 * Math.PI;
    A.age[i] = 0;
    A.life[i] = lifespanOf(world, caste);
    A.noise[i] = Math.max(0.3, 1 + 0.35 * gauss(r));
    A.task[i] = T_IDLE;
    A.loadType[i] = L_NONE;
    A.crop[i] = 0;
    const main = colony.entrances[0];
    A.homeX[i] = main.x;
    A.homeY[i] = main.y;
    const heritable = colony.genome ? colony.genome.bodySize : 1;
    let size = species.size * heritable * (1 + 0.08 * gauss(r));
    if (caste === SOLDIER) size *= SOLDIER_SIZE;
    if (caste === MALE) size *= MALE_SIZE;
    if (caste === QUEEN || caste === GYNE) size *= QUEEN_SIZE;
    A.size[i] = size;
    A.maxHealth[i] = species.health * (caste === SOLDIER ? 2 : caste === QUEEN ? 4 : 1);
    A.health[i] = A.maxHealth[i];
    if (layer === LAYER_NEST) {
      A.state[i] = caste === QUEEN ? S_QUEEN : S_REST;
      A.timer[i] = 1 + Math.floor(rand(r) * 40);
    } else if (layer === LAYER_SURFACE) {
      A.state[i] = S_RETURN;
    }
    initThresholds(world, i, colony);
    return i;
  }

  // src/brood/brood.js
  var STAGE_DAYS = [3, 5, 4];
  var OPTIMAL_TEMP = 25;
  var TEMP_WIDTH = 10;
  var STALL_TEMP = 7;
  var LARVA_STARVE_DAYS = 4;
  var EGG_COST = 0.05;
  var FEED_AMOUNT = 0.18;
  var FLOOD_LETHAL = 160;
  var FLOOD_DEPTH = 0.5;
  var ALATE_MIN_ADULTS = 350;
  var ALATE_RATE = 0.05;
  var ALATE_BOOST = 3;
  var GYNE_SHARE = 0.35;
  var EMERGENCY_QUEEN_RATE = 0.2;
  var CANNIBAL_RETURN = 0.6;
  var EMERGE_CROP = 0.3;
  var BROOD_SCENT_PERIOD = 32;
  var BROOD_SCENT = 1.2;
  var BROOD_INFECTION_GROWTH = 2e-4;
  function createBroodPool(capacity = MAX_BROOD) {
    const n = capacity;
    const free = new Int32Array(n);
    for (let i = 0; i < n; i++) free[i] = n - 1 - i;
    return {
      capacity: n,
      free,
      freeTop: n,
      top: 0,
      count: 0,
      alive: new Uint8Array(n),
      stage: new Uint8Array(n),
      progress: new Float32Array(n),
      fed: new Float64Array(n),
      starving: new Float32Array(n),
      flooded: new Float32Array(n),
      infection: new Float32Array(n),
      x: new Float32Array(n),
      y: new Float32Array(n),
      carried: new Uint8Array(n),
      chamber: new Int16Array(n),
      mother: new Int32Array(n)
    };
  }
  function allocBrood(b) {
    if (b.freeTop === 0) return -1;
    const i = b.free[--b.freeTop];
    b.alive[i] = 1;
    b.count++;
    if (i >= b.top) b.top = i + 1;
    b.progress[i] = 0;
    b.fed[i] = 0;
    b.starving[i] = 0;
    b.flooded[i] = 0;
    b.infection[i] = 0;
    b.carried[i] = 0;
    return i;
  }
  function freeBrood(b, i) {
    b.alive[i] = 0;
    b.count--;
    b.free[b.freeTop++] = i;
    while (b.top > 0 && !b.alive[b.top - 1]) b.top--;
  }
  function layEgg(world, colony, queen, cell, chamberId) {
    const A = world.ants;
    const b = world.brood;
    if (A.crop[queen] < EGG_COST) return -1;
    const i = allocBrood(b);
    if (i < 0) return -1;
    const nest = colony.nest;
    b.stage[i] = EGG;
    b.x[i] = cell % nest.w + 0.2 + rand(world.rng) * 0.6;
    b.y[i] = Math.floor(cell / nest.w) + 0.2 + rand(world.rng) * 0.6;
    b.chamber[i] = chamberId;
    A.crop[queen] -= EGG_COST;
    colony.ledger.broodFed += EGG_COST;
    colony.stats.eggsLaid++;
    return i;
  }
  function developmentRate(temp) {
    if (temp <= STALL_TEMP) return 0;
    const d = (temp - OPTIMAL_TEMP) / TEMP_WIDTH;
    return Math.exp(-0.5 * d * d);
  }
  function feedLarva(world, colony, i, amount) {
    const b = world.brood;
    b.fed[i] += amount;
    b.starving[i] = 0;
    colony.ledger.broodFed += amount;
  }
  function isHungry(world, i) {
    const b = world.brood;
    return b.alive[i] === 1 && b.stage[i] === LARVA && b.fed[i] < world.params.larvaFood * (b.progress[i] + 0.15);
  }
  function chooseCaste(world, colony) {
    const p = world.params;
    const r = world.rng;
    const counts = colony.counts;
    if (colony.queenSignal < QUEEN_SIGNAL_FAILING && counts.gynes === 0 && rand(r) < EMERGENCY_QUEEN_RATE)
      return GYNE;
    const season = seasonOf(world.tick);
    const adults2 = counts.workers + counts.soldiers;
    const food2 = colony.stores.dry + colony.stores.wet;
    if ((season === SPRING || season === SUMMER) && adults2 > ALATE_MIN_ADULTS && food2 > adults2 * 0.8 && rand(r) < (colony.alateBoostUntil > world.tick ? ALATE_RATE * ALATE_BOOST : ALATE_RATE)) {
      return rand(r) < GYNE_SHARE ? GYNE : MALE;
    }
    if (rand(r) < p.soldierFraction * (colony.genome ? colony.genome.soldierLean : 1) * colony.policy.soldierBias * (1 + Math.min(2, colony.alarm * 2)))
      return SOLDIER;
    return WORKER;
  }
  function emerge(world, colony, i) {
    const b = world.brood;
    const caste = chooseCaste(world, colony);
    const a = spawnAdult(world, colony, caste, b.x[i], b.y[i], LAYER_NEST);
    if (a >= 0) {
      world.ants.crop[a] = EMERGE_CROP;
      colony.ledger.recycled += EMERGE_CROP;
      colony.stats.emerged++;
      if (colony.stats.emerged === 1)
        world.chronicleEvents.push({ type: "firstWorker", colony: colony.id, tick: world.tick });
      if (caste === GYNE)
        world.chronicleEvents.push({ type: "gyneEmerged", colony: colony.id, tick: world.tick });
    }
    freeBrood(b, i);
  }
  function dropCarriedBrood(world, antIndex) {
    const A = world.ants;
    const b = world.brood;
    const k = A.target[antIndex];
    if (k >= 0 && k < b.capacity && b.alive[k] && b.carried[k]) {
      b.carried[k] = 0;
      b.x[k] = A.x[antIndex];
      b.y[k] = A.y[antIndex];
    }
    A.loadType[antIndex] = L_NONE;
    A.load[antIndex] = 0;
  }
  function stepBrood(world) {
    const b = world.brood;
    if (!b.count) return;
    const colony = world.colonies[0];
    const nest = colony.nest;
    if (!nest) return;
    const p = world.params;
    const STARVE_LIMIT = LARVA_STARVE_DAYS * TICKS_PER_DAY;
    const speed = p.broodSpeed / TICKS_PER_DAY;
    for (let i = 0; i < b.top; i++) {
      if (!b.alive[i]) continue;
      const cell = (b.y[i] | 0) * nest.w + (b.x[i] | 0);
      if ((world.tick + i) % BROOD_SCENT_PERIOD === 0) {
        deposit(nest.fields.brood, b.x[i], b.y[i], BROOD_SCENT);
      }
      if (b.infection[i] > 0) {
        b.infection[i] += BROOD_INFECTION_GROWTH;
        if (b.infection[i] >= 1) {
          colony.stats.broodLost++;
          freeBrood(b, i);
          continue;
        }
      }
      if (b.carried[i] === 0 && nest.water[cell] > FLOOD_DEPTH) {
        b.flooded[i] += 1;
        if (b.flooded[i] > FLOOD_LETHAL) {
          colony.stats.broodLost++;
          colony.deaths[D_DROWN]++;
          freeBrood(b, i);
          continue;
        }
      }
      const stage = b.stage[i];
      let rate = developmentRate(nest.temp[cell]) * speed;
      if (stage === LARVA) {
        if (b.fed[i] < p.larvaFood * b.progress[i]) {
          rate = 0;
          b.starving[i] += 1;
          if (b.starving[i] > STARVE_LIMIT) {
            colony.stats.broodLost++;
            freeBrood(b, i);
            continue;
          }
        }
      }
      b.progress[i] += rate / STAGE_DAYS[stage];
      if (b.progress[i] >= 1) {
        if (stage === PUPA) {
          emerge(world, colony, i);
        } else {
          b.stage[i] = stage + 1;
          b.progress[i] = 0;
          if (stage === LARVA) b.fed[i] = 0;
        }
      }
    }
  }
  function cannibalise(world, colony, antIndex) {
    const b = world.brood;
    const A = world.ants;
    for (let tries = 0; tries < 6; tries++) {
      const i = Math.floor(rand(world.rng) * b.top);
      if (!b.alive[i] || b.carried[i] || b.stage[i] !== EGG) continue;
      freeBrood(b, i);
      const got = EGG_COST * CANNIBAL_RETURN;
      A.crop[antIndex] += got;
      colony.ledger.recycled += got;
      colony.stats.broodEaten++;
      return got;
    }
    return 0;
  }

  // src/ants/death.js
  var CORPSE_LIMIT = 800;
  var DEATH_SCENT = 6;
  function killAnt(world, i, cause) {
    const A = world.ants;
    if (!A.alive[i]) return;
    const colony = world.colonies[A.colony[i]];
    const layer = A.layer[i];
    let lost = A.crop[i];
    if (A.loadType[i] >= L_DRY && A.loadType[i] <= L_SUBSTRATE) lost += A.load[i];
    colony.ledger.lost += lost;
    if (A.loadType[i] === L_BROOD) dropCarriedBrood(world, i);
    colony.deaths[cause]++;
    colony.deathsToday++;
    if (world.stats) world.stats.deathsToday[cause]++;
    if (A.state[i] === S_BRIDGE) releaseBridgeCell(world, i);
    if (A.state[i] === S_GROUP_CARRY) releaseCarrier(world, i);
    if (A.state[i] === S_RAFT) world.raftedToday = (world.raftedToday ?? 0) + 1;
    const caste = A.caste[i];
    if (caste === QUEEN) {
      world.chronicleEvents.push({
        type: "queenDied",
        colony: colony.id,
        cause,
        age: A.age[i],
        tick: world.tick
      });
    }
    if (cause !== D_FLIGHT && layer !== LAYER_HOME && caste !== MALE && caste !== GYNE) {
      addCorpse(world, A.x[i], A.y[i], layer, colony.id);
      if (layer === LAYER_SURFACE) deposit(world.fields.death, A.x[i], A.y[i], DEATH_SCENT);
      else if (layer === LAYER_NEST && colony.nest)
        deposit(colony.nest.fields.death, A.x[i], A.y[i], DEATH_SCENT);
    }
    freeAnt(A, i);
  }
  function addCorpse(world, x, y, layer, colonyId) {
    if (world.corpses.length >= CORPSE_LIMIT) world.corpses.shift();
    world.corpses.push({ x, y, layer, colony: colonyId, born: world.tick });
    if (layer === LAYER_NEST) {
      const colony = world.colonies[colonyId];
      if (colony.nest) colony.nest.dirty = true;
    }
  }
  function releaseBridgeCell(world, i) {
    const s = world.surface;
    const A = world.ants;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (s.bridge[c] === i) {
      s.bridge[c] = -1;
      if (s.water[c] > 0) s.block[c] |= 2;
    }
  }
  function releaseCarrier(world, i) {
    const A = world.ants;
    const r = world.resources.find((res) => res.id === A.target[i]);
    if (r && r.carriers > 0) r.carriers--;
  }

  // src/ants/spatial.js
  function buildSpatial(world) {
    const { ants: A, surface, cache } = world;
    const sw = (surface.w >> 1) + 1;
    const sh = (surface.h >> 1) + 1;
    if (!cache.spatialS) {
      cache.spatialS = new Int32Array(sw * sh);
      cache.spatialW = sw;
      cache.spatialH = sh;
      cache.spatialNext = new Int32Array(A.capacity);
      const nest = world.colonies.find((c) => c.nest)?.nest;
      cache.spatialNestW = nest ? (nest.w >> 1) + 1 : 1;
      cache.spatialNestH = nest ? (nest.h >> 1) + 1 : 1;
      cache.spatialN = new Int32Array(cache.spatialNestW * cache.spatialNestH);
    }
    const headS = cache.spatialS;
    const headN = cache.spatialN;
    const next = cache.spatialNext;
    const nw = cache.spatialNestW;
    headS.fill(-1);
    headN.fill(-1);
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i]) continue;
      const layer = A.layer[i];
      if (layer === LAYER_SURFACE) {
        const c = (A.y[i] / SPATIAL_CELL | 0) * sw + (A.x[i] / SPATIAL_CELL | 0);
        next[i] = headS[c];
        headS[c] = i;
      } else if (layer === LAYER_NEST) {
        const c = (A.y[i] / SPATIAL_CELL | 0) * nw + (A.x[i] / SPATIAL_CELL | 0);
        next[i] = headN[c];
        headN[c] = i;
      }
    }
  }
  function anyNeighbour(world, i, radius, fn) {
    const { ants: A, cache } = world;
    const surface = A.layer[i] === LAYER_SURFACE;
    const head = surface ? cache.spatialS : cache.spatialN;
    const gw = surface ? cache.spatialW : cache.spatialNestW;
    const gh = surface ? cache.spatialH : cache.spatialNestH;
    const next = cache.spatialNext;
    const x = A.x[i];
    const y = A.y[i];
    const r2 = radius * radius;
    const x0 = Math.max(0, (x - radius) / SPATIAL_CELL | 0);
    const x1 = Math.min(gw - 1, (x + radius) / SPATIAL_CELL | 0);
    const y0 = Math.max(0, (y - radius) / SPATIAL_CELL | 0);
    const y1 = Math.min(gh - 1, (y + radius) / SPATIAL_CELL | 0);
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        for (let j = head[cy * gw + cx]; j !== -1; j = next[j]) {
          if (j === i || !A.alive[j] || A.layer[j] !== A.layer[i]) continue;
          const dx = A.x[j] - x;
          const dy = A.y[j] - y;
          if (dx * dx + dy * dy <= r2 && fn(j)) return true;
        }
      }
    }
    return false;
  }
  function forAntsNear(world, x, y, radius, fn) {
    const { ants: A, cache } = world;
    const head = cache.spatialS;
    const gw = cache.spatialW;
    const gh = cache.spatialH;
    const next = cache.spatialNext;
    const r2 = radius * radius;
    const x0 = Math.max(0, (x - radius) / SPATIAL_CELL | 0);
    const x1 = Math.min(gw - 1, (x + radius) / SPATIAL_CELL | 0);
    const y0 = Math.max(0, (y - radius) / SPATIAL_CELL | 0);
    const y1 = Math.min(gh - 1, (y + radius) / SPATIAL_CELL | 0);
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        for (let j = head[cy * gw + cx]; j !== -1; j = next[j]) {
          if (!A.alive[j] || A.layer[j] !== LAYER_SURFACE) continue;
          const dx = A.x[j] - x;
          const dy = A.y[j] - y;
          if (dx * dx + dy * dy <= r2) fn(j);
        }
      }
    }
  }

  // src/ants/move.js
  var TABLE_BITS = 12;
  var TABLE_SIZE = 1 << TABLE_BITS;
  var TABLE_MASK = TABLE_SIZE - 1;
  var TABLE_SCALE = TABLE_SIZE / (2 * Math.PI);
  var SIN = new Float32Array(TABLE_SIZE);
  var COS = new Float32Array(TABLE_SIZE);
  for (let i = 0; i < TABLE_SIZE; i++) {
    SIN[i] = Math.sin(i / TABLE_SIZE * 2 * Math.PI);
    COS[i] = Math.cos(i / TABLE_SIZE * 2 * Math.PI);
  }
  var sinOf = (h) => SIN[h * TABLE_SCALE & TABLE_MASK];
  var cosOf = (h) => COS[h * TABLE_SCALE & TABLE_MASK];
  function angleDiff(to, from) {
    let d = (to - from) % (2 * Math.PI);
    if (d > Math.PI) d -= 2 * Math.PI;
    else if (d < -Math.PI) d += 2 * Math.PI;
    return d;
  }
  function isBlocked(surface, x, y, mask) {
    const cx = x | 0;
    const cy = y | 0;
    if (x < 0 || y < 0 || cx >= surface.w || cy >= surface.h) return true;
    return (surface.block[cy * surface.w + cx] & mask) !== 0;
  }
  function lineClear(surface, x0, y0, x1, y1, mask = BLOCK_SOLID | BLOCK_WATER) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      if (isBlocked(surface, x0 + dx * t, y0 + dy * t, mask)) return false;
    }
    return true;
  }
  var WALL_MEMORY = 24;
  var WALL_TURN = 0.45;
  var WALL_TRIES = 8;
  var WALL_HUG = 0.1;
  var WALL_SNIFF = 5;
  var STEER_FRACTION = 0.45;
  var BELOW_CELL_EDGE = 0.999;
  function placeAnt(A, i, x, y) {
    A.x[i] = x;
    A.y[i] = y;
    if ((A.x[i] | 0) !== (x | 0)) A.x[i] = (x | 0) + BELOW_CELL_EDGE;
    if ((A.y[i] | 0) !== (y | 0)) A.y[i] = (y | 0) + BELOW_CELL_EDGE;
  }
  function chooseWallSide(world, i, h, guide) {
    if (guide) {
      const A = world.ants;
      const w = world.surface.w;
      const hh = world.surface.h;
      const read = (sign) => {
        const a = h + sign * Math.PI * 0.5;
        const x = A.x[i] + cosOf(a) * WALL_SNIFF | 0;
        const y = A.y[i] + sinOf(a) * WALL_SNIFF | 0;
        return x >= 0 && y >= 0 && x < w && y < hh ? guide[y * w + x] : 0;
      };
      const left = read(-1);
      const right = read(1);
      if (left > right) return -1;
      if (right > left) return 1;
    }
    return rand(world.rng) < 0.5 ? -1 : 1;
  }
  function stepForward(world, i, speed, mask = BLOCK_SOLID | BLOCK_WATER, guide = null) {
    const A = world.ants;
    const s = world.surface;
    const h = A.h[i];
    const nx = A.x[i] + cosOf(h) * speed;
    const ny = A.y[i] + sinOf(h) * speed;
    const outX = nx < 0 || nx >= s.w;
    const outY = ny < 0 || ny >= s.h;
    if (outX || outY) {
      A.h[i] = outX && outY ? h + Math.PI : outX ? Math.PI - h : -h;
      A.wall[i] = 0;
      return false;
    }
    if (!isBlocked(s, nx, ny, mask)) {
      placeAnt(A, i, nx, ny);
      A.tripLen[i] += speed;
      if (A.wall[i] > 0) {
        A.wall[i]--;
        A.h[i] = h - A.side[i] * WALL_HUG;
      }
      return true;
    }
    if (A.wall[i] === 0) {
      A.side[i] = chooseWallSide(world, i, h, guide);
      A.wallD[i] = Math.hypot(A.homeX[i] - A.x[i], A.homeY[i] - A.y[i]);
    }
    A.wall[i] = WALL_MEMORY;
    const side = A.side[i];
    for (let k = 1; k <= WALL_TRIES; k++) {
      const nh = h + side * k * WALL_TURN;
      const tx = A.x[i] + cosOf(nh) * speed;
      const ty = A.y[i] + sinOf(nh) * speed;
      if (!isBlocked(s, tx, ty, mask)) {
        A.h[i] = nh;
        placeAnt(A, i, tx, ty);
        A.tripLen[i] += speed;
        return true;
      }
    }
    A.side[i] = -side;
    A.h[i] = h + Math.PI;
    return false;
  }
  function senseAlong(a, block, fw, fh, x, y, heading, dist) {
    const c = cosOf(heading);
    const s = sinOf(heading);
    const sx = x + c * dist | 0;
    const sy = y + s * dist | 0;
    if (sx < 0 || sy < 0 || sx >= fw || sy >= fh) return 0;
    if (block[sy * fw + sx] & BLOCK_SOLID) return 0;
    const x1 = x + c * dist / 3 | 0;
    const y1 = y + s * dist / 3 | 0;
    if (block[y1 * fw + x1] & BLOCK_SOLID) return 0;
    const x2 = x + c * dist * 2 / 3 | 0;
    const y2 = y + s * dist * 2 / 3 | 0;
    if (block[y2 * fw + x2] & BLOCK_SOLID) return 0;
    return a[sy * fw + sx];
  }
  function steerByField(world, i, a, fw, fh, turnScale = 1) {
    const A = world.ants;
    const p = world.params;
    const x = A.x[i];
    const y = A.y[i];
    const h = A.h[i];
    const ang = p.senseAngle;
    const dist = p.senseDist;
    const k = p.senseK;
    const block = world.surface.block;
    const L = senseAlong(a, block, fw, fh, x, y, h - ang, dist);
    const F = senseAlong(a, block, fw, fh, x, y, h, dist);
    const R = senseAlong(a, block, fw, fh, x, y, h + ang, dist);
    const best = L > F ? L > R ? L : R : F > R ? F : R;
    if (best <= 0) return 0;
    const wL = (k + L) * (k + L);
    const wF = (k + F) * (k + F);
    const wR = (k + R) * (k + R);
    const t = rand(world.rng) * (wL + wF + wR);
    const turn = ang * STEER_FRACTION * turnScale;
    if (t < wL) A.h[i] = h - turn;
    else if (t >= wL + wF) A.h[i] = h + turn;
    return best;
  }

  // src/surface/weather.js
  var SEASON_MEAN = 14;
  var SEASON_AMPLITUDE = 11;
  var PEAK_FRACTION = 0.38;
  var DIURNAL_AMPLITUDE = 4;
  var SEA_LEVEL_BASE = 0.2;
  var RAIN_LEVEL_GAIN = 0.1;
  var ACCUM_MAX = 4;
  var ACCUM_DRAIN_PER_DAY = 0.35;
  var WATER_UPDATE = 30;
  var KINDS = [
    { id: "clear", w: [5, 7, 4, 4], rain: 0, wind: 0.15, dT: 1 },
    { id: "cloudy", w: [3, 2, 4, 4], rain: 0, wind: 0.25, dT: -1 },
    { id: "rain", w: [2.5, 1, 2.8, 1.5], rain: 0.55, wind: 0.35, dT: -2 },
    { id: "storm", w: [0.6, 0.5, 0.8, 0.2], rain: 1, wind: 0.9, dT: -3 },
    { id: "windy", w: [1, 0.6, 1.4, 1.2], rain: 0, wind: 1, dT: -1 },
    { id: "heatwave", w: [0, 1, 0, 0], rain: 0, wind: 0.1, dT: 7 },
    { id: "coldsnap", w: [0.4, 0, 0.5, 1.2], rain: 0, wind: 0.4, dT: -8 },
    { id: "drought", w: [0, 0.6, 0.2, 0], rain: 0, wind: 0.2, dT: 3 }
  ];
  function createWeather() {
    return {
      kind: "clear",
      temp: 10,
      meanTemp: 10,
      rain: 0,
      rainTarget: 0,
      windX: 0,
      windY: 0,
      windTargetX: 0,
      windTargetY: 0,
      dT: 0,
      accum: 0.6,
      waterLevel: 0,
      extraWater: 0
    };
  }
  function seasonalMean(world, frac) {
    const severity = world.params.winterSeverity;
    const wave = Math.cos((frac - PEAK_FRACTION) * 2 * Math.PI);
    const amp = wave < 0 ? SEASON_AMPLITUDE * severity : SEASON_AMPLITUDE;
    return SEASON_MEAN + amp * wave;
  }
  function chooseWeather(world) {
    const w = world.weather;
    const season = seasonOf(world.tick);
    const rainFreq = world.params.rainFrequency;
    const kind = pickWeighted(
      world.rng,
      KINDS,
      (k) => k.rain > 0 ? k.w[season] * rainFreq : k.w[season]
    );
    w.kind = kind.id;
    w.rainTarget = kind.rain;
    w.dT = kind.dT;
    const a = rand(world.rng) * 2 * Math.PI;
    w.windTargetX = Math.cos(a) * kind.wind;
    w.windTargetY = Math.sin(a) * kind.wind;
    if (kind.id !== "clear" && kind.id !== "cloudy") {
      world.chronicleEvents.push({ type: "weather", kind: kind.id, tick: world.tick });
    }
  }
  function updateWaterMap(world) {
    const s = world.surface;
    const level = SEA_LEVEL_BASE + RAIN_LEVEL_GAIN * world.weather.accum + world.weather.extraWater;
    world.weather.waterLevel = level;
    const n = s.w * s.h;
    const { elevation, water, block, bridge } = s;
    for (let i = 0; i < n; i++) {
      const below = elevation[i] < level;
      const wet = below ? 1 : 0;
      if (water[i] !== wet) {
        water[i] = wet;
        if (wet && bridge[i] === -1) block[i] |= BLOCK_WATER;
        else block[i] &= ~BLOCK_WATER;
      }
    }
    for (const h of s.hose) paintHose(s, h);
  }
  function paintHose(s, h) {
    const r = h.r;
    for (let y = Math.max(0, Math.floor(h.y - r)); y <= Math.min(s.h - 1, Math.ceil(h.y + r)); y++) {
      for (let x = Math.max(0, Math.floor(h.x - r)); x <= Math.min(s.w - 1, Math.ceil(h.x + r)); x++) {
        const dx = x - h.x;
        const dy = y - h.y;
        if (dx * dx + dy * dy > r * r) continue;
        const i = y * s.w + x;
        s.water[i] = 1;
        if (s.bridge[i] === -1) s.block[i] |= BLOCK_WATER;
      }
    }
  }
  function stepWeather(world) {
    const w = world.weather;
    const tick = world.tick;
    if (tick % TICKS_PER_DAY === 1) chooseWeather(world);
    w.rain += (w.rainTarget - w.rain) * 0.01;
    if (w.rain < 1e-3) w.rain = 0;
    w.windX += (w.windTargetX - w.windX) * 0.01;
    w.windY += (w.windTargetY - w.windY) * 0.01;
    if (tick % WATER_UPDATE === 0) {
      const dt = WATER_UPDATE / TICKS_PER_DAY;
      w.accum = Math.min(ACCUM_MAX, w.accum + w.rain * 1.5 * dt - ACCUM_DRAIN_PER_DAY * dt);
      if (w.kind === "drought") w.accum -= ACCUM_DRAIN_PER_DAY * dt;
      if (w.accum < 0) w.accum = 0;
      const s = world.surface;
      s.moisture = Math.min(1, s.moisture * 0.99 + w.rain * 0.03);
      for (let k = s.hose.length - 1; k >= 0; k--) if (s.hose[k].until < tick) s.hose.splice(k, 1);
      updateWaterMap(world);
      const diurnal = Math.cos((dayFraction(tick) - 0.5) * 2 * Math.PI);
      w.meanTemp = seasonalMean(world, yearFraction(tick)) + w.dT;
      w.temp = w.meanTemp + diurnal * DIURNAL_AMPLITUDE;
      const speedFromTemp = (w.temp - 2) / 14;
      world.activity = speedFromTemp < 0.3 ? 0.3 : speedFromTemp > 1 ? 1 : speedFromTemp;
    }
  }

  // src/nest/climate.js
  var CLIMATE_PERIOD = 60;
  var TRAFFIC_FADE = 0.97;
  var PLUG_TICKS = 150;
  var PLUG_FULL_HANDS = 12;
  var CAVE_ALARM = 10;
  var QUEEN_ROOF_WOUND = 0.3;
  var THERMAL_DEPTH = 28;
  var SOIL_WARMTH = 5;
  var ANT_HEAT = 0.4;
  var VENT_RADIUS = 10;
  var VENT_COOL = 0.15;
  var MOIST_DRY_RATE = 2e-3;
  var WATER_PERIOD = 6;
  var WATER_FLOW = 0.5;
  var WATER_DRAIN = 4e-3;
  var WATER_MIN = 0.02;
  var ENTRANCE_FLOOD_RADIUS = 2;
  var CAVE_SPAN_REFERENCE = 12;
  var CAVE_FALL_FRACTION = 0.1;
  var MIN_CAVE_SPAN = 6;
  function soilTemperature(world, depth) {
    const frac = yearFraction(world.tick);
    const lag = depth / THERMAL_DEPTH;
    const mean = seasonalMean(world, frac - lag * (1 / (2 * Math.PI)));
    const annual = (seasonalMean(world, PEAK_FRACTION + 0.25) + seasonalMean(world, PEAK_FRACTION - 0.25)) * 0.5;
    return annual + SOIL_WARMTH + (mean - annual) * Math.exp(-lag);
  }
  function stepClimate(world, colony) {
    const nest = colony.nest;
    if (world.tick % CLIMATE_PERIOD !== 0) return;
    const { w, h, temp, hum, moist, soil, traffic } = nest;
    const rain = world.weather.rain;
    for (let i = 0; i < traffic.length; i++) traffic[i] *= TRAFFIC_FADE;
    const profile = new Float32Array(h);
    for (let y = 0; y < h; y++) profile[y] = soilTemperature(world, y);
    const rainIn = rain * world.params.moistureGain * CLIMATE_PERIOD / TICKS_PER_DAY;
    for (let y = 0; y < h; y++) {
      const row = y * w;
      const soak = rainIn * Math.exp(-y / 18);
      const t = profile[y];
      for (let x = 0; x < w; x++) {
        const i = row + x;
        temp[i] = t;
        const m = moist[i] + soak - MOIST_DRY_RATE * (moist[i] - 0.15 - y / h * 0.55);
        moist[i] = m < 0 ? 0 : m > 1 ? 1 : m;
        if (soil[i] === SOIL_AIR) hum[i] = hum[i] + (moist[i] * 0.9 + 0.1 - hum[i]) * 0.2;
      }
    }
    for (const v of nest.vents) {
      const surfaceTemp = world.weather.temp;
      for (let y = 0; y < Math.min(h, VENT_RADIUS * 3); y++) {
        for (let x = Math.max(0, v.x - VENT_RADIUS); x < Math.min(w, v.x + VENT_RADIUS); x++) {
          const i = y * w + x;
          temp[i] += (surfaceTemp - temp[i]) * VENT_COOL;
          hum[i] *= 0.92;
        }
      }
    }
    let sum = 0;
    let cells = 0;
    const adults2 = colony.counts.workers + colony.counts.soldiers;
    for (const c of nest.chambers) {
      if (c.state !== "ready" || !c.dug) continue;
      const occupancy = Math.min(1, adults2 / (nest.chambers.length * 40 + 1));
      const warmth = ANT_HEAT * occupancy * 8;
      for (const cell of c.cells) {
        if (soil[cell] === SOIL_AIR) {
          temp[cell] += warmth;
          sum += temp[cell];
          cells++;
        }
      }
      c.temp = temp[c.cells[0]];
      c.hum = hum[c.cells[0]];
    }
    colony.nestTemp = cells ? sum / cells : profile[Math.min(h - 1, 20)];
  }
  var doorsShut = (nest) => nest.doorPlug >= 1;
  function stepDoors(world, colony) {
    const nest = colony.nest;
    const target = nest.sealOrder ? 1 : 0;
    if (nest.doorPlug === target) return;
    const hands = Math.min(1, colony.counts.workers / PLUG_FULL_HANDS);
    const step = hands / PLUG_TICKS;
    nest.doorPlug = nest.doorPlug < target ? Math.min(target, nest.doorPlug + step) : Math.max(target, nest.doorPlug - step);
    if (nest.doorPlug === target) {
      world.chronicleEvents.push({
        type: target ? "doorsSealed" : "doorsOpened",
        colony: colony.id,
        tick: world.tick
      });
    }
  }
  function stepFlood(world, colony) {
    const nest = colony.nest;
    const s = world.surface;
    const { w, h, soil, water } = nest;
    const rate = world.params.floodRate;
    let inflow = false;
    const sealed = colony.stats.emerged === 0 && colony.counts.workers === 0;
    for (const e of nest.entrances) {
      if (!e.open || sealed || doorsShut(nest)) continue;
      const cx = Math.round(e.sx);
      const cy = Math.round(e.sy);
      let wet = 0;
      for (let y = cy - ENTRANCE_FLOOD_RADIUS; y <= cy + ENTRANCE_FLOOD_RADIUS; y++) {
        for (let x = cx - ENTRANCE_FLOOD_RADIUS; x <= cx + ENTRANCE_FLOOD_RADIUS; x++) {
          if (x >= 0 && y >= 0 && x < s.w && y < s.h && s.water[y * s.w + x] > 0) wet = 1;
        }
      }
      if (wet) {
        water[e.nx] = Math.min(1, water[e.nx] + rate);
        inflow = true;
      }
    }
    const active = inflow || nest.waterTotal > WATER_MIN;
    if (!active || world.tick % WATER_PERIOD !== 0) {
      return;
    }
    if (inflow && !nest.floodActive) {
      nest.floodActive = true;
      world.chronicleEvents.push({ type: "floodStart", colony: colony.id, tick: world.tick });
      colony.alarm = 1;
      deposit(nest.fields.alarm, nest.entrances[0].nx % w, 1, CAVE_ALARM);
    }
    let total = 0;
    for (let y = h - 2; y >= 0; y--) {
      const row = y * w;
      for (let x = 0; x < w; x++) {
        const i = row + x;
        let v = water[i];
        if (v <= 0) continue;
        if (soil[i] !== SOIL_AIR) {
          water[i] = 0;
          continue;
        }
        const below = i + w;
        if (soil[below] === SOIL_AIR && water[below] < 1) {
          const move = Math.min(v, 1 - water[below]) * WATER_FLOW;
          water[below] += move;
          v -= move;
        }
        const spread = v * 0.12;
        if (x > 0 && soil[i - 1] === SOIL_AIR && water[i - 1] < v) {
          water[i - 1] += spread;
          v -= spread;
        }
        if (x < w - 1 && soil[i + 1] === SOIL_AIR && water[i + 1] < v) {
          water[i + 1] += spread;
          v -= spread;
        }
        v -= WATER_DRAIN;
        water[i] = v < WATER_MIN ? 0 : v;
        total += water[i];
      }
    }
    nest.waterTotal = total;
    if (total <= WATER_MIN && nest.floodActive) {
      nest.floodActive = false;
      world.chronicleEvents.push({ type: "floodEnd", colony: colony.id, tick: world.tick });
    }
  }
  function queenScramblesClear(world, nest, i, chamber, filled) {
    const A = world.ants;
    const cx = A.x[i];
    const cy = A.y[i];
    let best = -1;
    let bestD = Infinity;
    for (const cell of chamber.cells) {
      if (nest.soil[cell] !== SOIL_AIR || filled.has(cell)) continue;
      const d = Math.hypot(cell % nest.w + 0.5 - cx, Math.floor(cell / nest.w) + 0.5 - cy);
      if (d < bestD) {
        bestD = d;
        best = cell;
      }
    }
    if (best < 0) return false;
    A.x[i] = best % nest.w + 0.5;
    A.y[i] = Math.floor(best / nest.w) + 0.5;
    A.health[i] -= A.maxHealth[i] * QUEEN_ROOF_WOUND;
    return A.health[i] > 0;
  }
  function crushContents(world, colony, filled, roofOf = null) {
    const nest = colony.nest;
    const A = world.ants;
    const set = new Set(filled);
    let deaths = 0;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== LAYER_NEST || A.colony[i] !== colony.id) continue;
      if (set.has((A.y[i] | 0) * nest.w + (A.x[i] | 0))) {
        if (roofOf && A.caste[i] === QUEEN && queenScramblesClear(world, nest, i, roofOf, set)) {
          continue;
        }
        killAnt(world, i, D_CAVE);
        deaths++;
      }
    }
    const b = world.brood;
    for (let i = 0; i < b.top; i++) {
      if (!b.alive[i]) continue;
      if (set.has((b.y[i] | 0) * nest.w + (b.x[i] | 0))) {
        freeBrood(b, i);
        colony.stats.broodLost++;
        deaths++;
      }
    }
    return deaths;
  }
  function caveInChance(world, nest, chamber) {
    const roofCell = (chamber.cy - chamber.ry - 1) * nest.w + chamber.cx;
    const soilType = nest.soil[roofCell];
    const strength = SOIL_STRENGTH[soilType] || 0.5;
    const moisture = nest.moist[roofCell];
    const span = chamber.rx / CAVE_SPAN_REFERENCE;
    return world.params.caveInRisk * span * span * (1 + moisture * 2) * (1 / strength);
  }
  function isRoofCell(nest, chamber, cell) {
    const w = nest.w;
    if (cell < w || nest.soil[cell - w] === SOIL_AIR) return false;
    for (const n of [cell - 1, cell + 1, cell + w]) {
      if (nest.soil[n] === SOIL_AIR && nest.chamberId[n] !== chamber.id) return false;
    }
    return true;
  }
  function checkCaveIns(world, colony) {
    const nest = colony.nest;
    for (const c of nest.chambers) {
      if (c.state !== "ready" || c.type === CH_ENTRANCE || c.rx < MIN_CAVE_SPAN) continue;
      if (rand(world.rng) >= caveInChance(world, nest, c)) continue;
      const air = c.cells.filter((cell) => nest.soil[cell] === SOIL_AIR);
      const roof = air.filter((cell) => isRoofCell(nest, c, cell)).sort((a, b) => a - b);
      if (!roof.length) continue;
      const fall = Math.max(1, Math.floor(air.length * CAVE_FALL_FRACTION));
      const filled = roof.slice(0, fall);
      const deaths = crushContents(world, colony, filled, c);
      for (const cell of filled) fillCell(nest, cell);
      deposit(nest.fields.alarm, c.cx, c.cy, CAVE_ALARM);
      c.dug = Math.max(0, c.dug - filled.length);
      world.chronicleEvents.push({
        type: "caveIn",
        colony: colony.id,
        chamberType: c.type,
        x: c.cx,
        y: c.cy,
        deaths,
        tick: world.tick
      });
      planRepair(world, nest, c, filled);
      enforceConnectivity(world, colony);
    }
  }
  function planRepair(world, nest, c, filled) {
    let site = nest.sites.find((s) => s.chamberId === c.id);
    if (!site) {
      site = { chamberId: c.id, remaining: 0 };
      nest.sites.push(site);
    }
    for (const cell of filled) {
      if (nest.plan[cell] === 0) {
        nest.plan[cell] = c.id;
        site.remaining++;
      }
    }
    nest.dirty = true;
  }
  function collapseChamber(world, colony, c) {
    const nest = colony.nest;
    c.state = "collapsed";
    const air = c.cells.filter((cell) => nest.soil[cell] === SOIL_AIR);
    crushContents(world, colony, air);
    for (const cell of air) fillCell(nest, cell);
    c.dug = 0;
    cancelSite(nest, c.id);
    world.chronicleEvents.push({
      type: "chamberLost",
      colony: colony.id,
      chamberType: c.type,
      tick: world.tick
    });
  }
  function enforceConnectivity(world, colony) {
    const nest = colony.nest;
    const { w, h, soil } = nest;
    const reach = new Uint8Array(w * h);
    const stack = [];
    for (const e of nest.entrances) {
      if (e.open && soil[e.nx] === SOIL_AIR) {
        reach[e.nx] = 1;
        stack.push(e.nx);
      }
    }
    while (stack.length) {
      const c = stack.pop();
      const x = c % w;
      const y = Math.floor(c / w);
      if (x > 0 && soil[c - 1] === SOIL_AIR && !reach[c - 1]) reach[c - 1] = 1, stack.push(c - 1);
      if (x < w - 1 && soil[c + 1] === SOIL_AIR && !reach[c + 1])
        reach[c + 1] = 1, stack.push(c + 1);
      if (y > 0 && soil[c - w] === SOIL_AIR && !reach[c - w]) reach[c - w] = 1, stack.push(c - w);
      if (y < h - 1 && soil[c + w] === SOIL_AIR && !reach[c + w])
        reach[c + w] = 1, stack.push(c + w);
    }
    for (const c of nest.chambers) {
      if (c.state !== "ready") continue;
      const air = c.cells.filter((cell) => soil[cell] === SOIL_AIR);
      if (air.length && !air.some((cell) => reach[cell])) collapseChamber(world, colony, c);
      else if (!air.length && c.type !== 9) c.state = "collapsed";
    }
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== LAYER_NEST || A.colony[i] !== colony.id) continue;
      if (!reach[(A.y[i] | 0) * w + (A.x[i] | 0)]) killAnt(world, i, D_ENTOMB);
    }
    const b = world.brood;
    for (let i = 0; i < b.top; i++) {
      if (b.alive[i] && !reach[(b.y[i] | 0) * w + (b.x[i] | 0)]) {
        freeBrood(b, i);
        colony.stats.broodLost++;
      }
    }
    nest.dirty = true;
  }
  function dailyNest(world, colony) {
    if (world.tick % TICKS_PER_DAY !== 7 || colony.ended) return;
    checkCaveIns(world, colony);
  }

  // src/ants/recruitment.js
  var REPORT_SLOTS = 16;
  var REPORT_LIFETIME = 900;
  var TRIP_OVERHEAD = 20;
  var SWITCH_MARGIN = 1.15;
  var HEED_CHANCE = 0.7;
  var DOOR_RING = 8;
  var DOOR_DIRECTIONS = 12;
  var DOOR_WEIGHTS = new Float64Array(DOOR_DIRECTIONS);
  var DOOR_NO_TRAIL = 0.05;
  var EXPLORE_CHANCE = 0.06;
  var MEMORY_LEAN = 0.3;
  var PAINT_CURIOSITY = 0.3;
  var PAINT_NOTICED = 0.5;
  function reportSite(world, i, colony) {
    const A = world.ants;
    const value = A.loadQ[i] / (A.tripLen[i] + TRIP_OVERHEAD);
    A.memV[i] = value;
    colony.dayDirect = (colony.dayDirect ?? 0) + Math.hypot(A.memX[i] - A.homeX[i], A.memY[i] - A.homeY[i]);
    colony.dayWalked += A.tripLen[i];
    const entry = { x: A.memX[i], y: A.memY[i], q: A.memQ[i], v: value, t: world.tick };
    if (colony.reports.length < REPORT_SLOTS) colony.reports.push(entry);
    else colony.reports[colony.reportAt] = entry;
    colony.reportAt = (colony.reportAt + 1) % REPORT_SLOTS;
  }
  function listenForNews(world, i, colony) {
    const A = world.ants;
    const reports = colony.reports;
    if (!reports || !reports.length || rand(world.rng) >= HEED_CHANCE) return;
    const r = reports[Math.floor(rand(world.rng) * reports.length)];
    if (world.tick - r.t > REPORT_LIFETIME) return;
    const own = A.memQ[i] > 0 ? A.memV[i] : 0;
    if (r.v <= own * SWITCH_MARGIN) return;
    A.memX[i] = r.x;
    A.memY[i] = r.y;
    A.memQ[i] = r.q;
    A.memV[i] = r.v;
    colony.stats.recruited = (colony.stats.recruited ?? 0) + 1;
  }
  function headingFromScent(world, i, field, minimum) {
    const A = world.ants;
    const s = world.surface;
    const k = world.params.senseK;
    let total = 0;
    let scent = 0;
    for (let d = 0; d < DOOR_DIRECTIONS; d++) {
      const a = d / DOOR_DIRECTIONS * 2 * Math.PI;
      const c = senseAlong(field, s.block, s.w, s.h, A.x[i], A.y[i], a, DOOR_RING);
      scent += c;
      DOOR_WEIGHTS[d] = (k + c) * (k + c);
      total += DOOR_WEIGHTS[d];
    }
    if (scent < minimum) return null;
    let t = rand(world.rng) * total;
    let pick3 = 0;
    for (; pick3 < DOOR_DIRECTIONS - 1; pick3++) {
      t -= DOOR_WEIGHTS[pick3];
      if (t <= 0) break;
    }
    return pick3 / DOOR_DIRECTIONS * 2 * Math.PI;
  }
  function curiousAboutPaint(world, i, colony) {
    if (colony.id !== 0 || rand(world.rng) >= PAINT_CURIOSITY * (colony.brushTrust ?? 1))
      return false;
    const heading = headingFromScent(world, i, world.fields.attract.a, PAINT_NOTICED);
    if (heading === null) return false;
    world.ants.h[i] = heading;
    world.ants.memQ[i] = 0;
    world.ants.brush[i] = BRUSH_FOLLOWING;
    return true;
  }
  function chooseDeparture(world, i, colony) {
    const A = world.ants;
    A.brush[i] = BRUSH_NONE;
    if (rand(world.rng) < EXPLORE_CHANCE * A.noise[i]) {
      A.memQ[i] = 0;
      A.h[i] = rand(world.rng) * 2 * Math.PI;
      return;
    }
    if (curiousAboutPaint(world, i, colony)) return;
    listenForNews(world, i, colony);
    const x = A.x[i];
    const y = A.y[i];
    if (A.memQ[i] > 0 && lineClear(world.surface, x, y, A.memX[i], A.memY[i], BLOCK_SOLID)) {
      A.h[i] = Math.atan2(A.memY[i] - y, A.memX[i] - x);
      return;
    }
    A.h[i] = headingFromScent(world, i, colony.fields.food.a, DOOR_NO_TRAIL) ?? rand(world.rng) * 2 * Math.PI;
    if (A.memQ[i] > 0) {
      A.h[i] += angleDiff(Math.atan2(A.memY[i] - y, A.memX[i] - x), A.h[i]) * MEMORY_LEAN;
    }
  }

  // src/ants/nestAnt.js
  var NEST_SPEED = 1;
  var LOADED_SPEED = 0.8;
  var TASK_PERIOD_REFERENCE = 70;
  var NURSE_SHIFT = 140;
  var NURSE_PERIOD = 10;
  var NURSE_SAMPLES = 8;
  var HUNGRY = 0.25;
  var EAT_TO = 0.85;
  var WANDER_PERIOD = 25;
  var WANDER_STEP = 0.5;
  var DOOR_SHUT_REST = 40;
  var SPREAD_STEP_A = 0.7548776662;
  var SPREAD_STEP_B = 0.569840291;
  var SETTLE_PERIOD = 6;
  var SETTLE_STEP = 0.9;
  var SETTLE_REACH = 0.85;
  var SETTLE_CLOSE = 0.6;
  var DIG_SHIFT = 200;
  var FARM_SHIFT = 160;
  var FARM_RATE = 0.012;
  var SOLICIT_RADIUS = 2;
  var SOLICIT_AMOUNT = 0.3;
  var SOLICIT_MIN_DONOR = 0.55;
  var SICK_LEAVE_LEVEL = 0.45;
  var BROOD_MOVE_CHANCE = 0.08;
  var WARM_ENOUGH_GAIN = 3;
  var FARMER_SUBSTRATE_YIELD = 0.8;
  var BROOD_CONTACT_RISK = 8;
  var BROOD_INFECTION_DOSE = 0.1;
  var HEAL_RATE = 6e-4;
  var HEAL_MIN_CROP = 0.3;
  var ALARM_WAKES = 0.5;
  var ALARM_FELT = 0.02;
  var NEST_ALARM_REST_TICKS = 4;
  function startWalk(world, i, nav, after) {
    const A = world.ants;
    A.nav[i] = nav;
    A.after[i] = after;
    A.state[i] = S_WALK;
  }
  function walkSpeed(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    return (A.load[i] > 0 || A.loadType[i] !== L_NONE ? LOADED_SPEED : NEST_SPEED) * world.params.antSpeed * colony.species.speed;
  }
  function walkOnMap(world, i, nest, map) {
    const A = world.ants;
    const w = nest.w;
    const cx = A.x[i] | 0;
    const cy = A.y[i] | 0;
    const c = cy * w + cx;
    const d = map[c];
    if (d <= 0) return true;
    let best = -1;
    let bestD = d;
    const start = i + world.tick & 3;
    for (let k = 0; k < 4; k++) {
      const dir = k + start & 3;
      const nx = cx + DX4[dir];
      const ny = cy + DY4[dir];
      if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
      const n = ny * w + nx;
      const nd = map[n];
      if (nd >= 0 && nd < bestD && nest.soil[n] === SOIL_AIR) {
        bestD = nd;
        best = dir;
      }
    }
    if (best < 0) return true;
    const offset = (i % 7 - 3) * 0.07;
    const tx = cx + DX4[best] + 0.5 + offset;
    const ty = cy + DY4[best] + 0.5 + offset;
    const dx = tx - A.x[i];
    const dy = ty - A.y[i];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const v = walkSpeed(world, i);
    const step = v < len ? v : len;
    A.x[i] += dx / len * step;
    A.y[i] += dy / len * step;
    A.h[i] = Math.atan2(dy, dx);
    nest.traffic[c] += 1;
    return false;
  }
  function wander(world, i, nest) {
    const A = world.ants;
    const r = world.rng;
    const nx = A.x[i] + (rand(r) - 0.5) * 2 * WANDER_STEP;
    const ny = A.y[i] + (rand(r) - 0.5) * 2 * WANDER_STEP;
    const cx = nx | 0;
    const cy = ny | 0;
    if (nx < 0 || ny < 0 || cx >= nest.w || cy >= nest.h) return;
    if (nest.soil[cy * nest.w + cx] === SOIL_AIR) {
      A.h[i] = Math.atan2(ny - A.y[i], nx - A.x[i]);
      placeAnt(A, i, nx, ny);
    }
  }
  function restingSpot(i) {
    const angle = i * SPREAD_STEP_A % 1 * 2 * Math.PI;
    const reach = Math.sqrt(i * SPREAD_STEP_B % 1) * SETTLE_REACH;
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
  }
  function settleIn(world, i, nest) {
    const A = world.ants;
    const id = nest.chamberId[(A.y[i] | 0) * nest.w + (A.x[i] | 0)];
    if (!id) return;
    const room = nest.chambers.find((r) => r.id === id);
    if (!room) return;
    const spot = restingSpot(i);
    const dx = room.cx + spot.x * room.rx - A.x[i];
    const dy = room.cy + spot.y * room.ry - A.y[i];
    const len = Math.sqrt(dx * dx + dy * dy);
    if (len < SETTLE_CLOSE) return;
    const step = len < SETTLE_STEP ? len : SETTLE_STEP;
    const nx = A.x[i] + dx / len * step;
    const ny = A.y[i] + dy / len * step;
    const cell = (ny | 0) * nest.w + (nx | 0);
    if (nest.soil[cell] === SOIL_AIR && nest.chamberId[cell] === id) {
      A.h[i] = Math.atan2(dy, dx);
      placeAnt(A, i, nx, ny);
    }
  }
  function climbOrWander(world, i, nest, scent) {
    const A = world.ants;
    const w = nest.w;
    const cx = A.x[i] | 0;
    const cy = A.y[i] | 0;
    let best = scent[cy * w + cx];
    let bx = -1;
    let by = -1;
    for (let k = 0; k < 4; k++) {
      const nx = cx + DX4[k];
      const ny = cy + DY4[k];
      if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
      const n = ny * w + nx;
      if (nest.soil[n] === SOIL_AIR && scent[n] > best) {
        best = scent[n];
        bx = nx;
        by = ny;
      }
    }
    if (bx < 0) {
      wander(world, i, nest);
      return;
    }
    placeAnt(A, i, bx + 0.5, by + 0.5);
    A.h[i] = Math.atan2(by - cy, bx - cx);
  }
  function nextJob(world, i) {
    reconsiderTask(world, i);
    startTask(world, i);
  }
  var shift = (world, base) => base * world.params.taskPeriod / TASK_PERIOD_REFERENCE;
  function rest(world, i, ticks = world.params.taskPeriod) {
    const A = world.ants;
    A.state[i] = S_REST;
    A.timer[i] = ticks;
  }
  function startTask(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const nest = colony.nest;
    if (A.infection[i] > SICK_LEAVE_LEVEL) {
      startWalk(world, i, CH_ENTRANCE, S_ISOLATE);
      return;
    }
    switch (A.task[i]) {
      case T_NURSE:
        startWalk(world, i, CH_NURSERY, S_NURSE);
        A.timer[i] = shift(world, NURSE_SHIFT);
        return;
      case T_DIG:
        if (nest.marks.length) proposeSite(world, colony);
        if (!world.cache.frontierOpen && !nest.dirty && !proposeSite(world, colony)) {
          rest(world, i);
          return;
        }
        if (nest.dirty) {
          rest(world, i, 8);
          return;
        }
        startWalk(world, i, NAV_FRONTIER, S_DIG);
        A.timer[i] = shift(world, DIG_SHIFT);
        return;
      case T_FORAGE:
      case T_SCOUT:
        if (surfaceWarmth(world.weather.temp) <= 0) {
          rest(world, i);
          return;
        }
        startWalk(world, i, CH_ENTRANCE, S_SEARCH);
        return;
      case T_GUARD:
        if (colony.raid && colony.raid.slots > 0) {
          colony.raid.slots--;
          startWalk(world, i, CH_ENTRANCE, S_RAID);
        } else {
          startWalk(world, i, CH_ENTRANCE, S_GUARD);
        }
        return;
      case T_UNDERTAKE:
        if (world.cache.corpseOpen) {
          startWalk(world, i, NAV_CORPSE, S_SEEK_CORPSE);
          return;
        }
        if (colony.surfaceDead > 0) {
          startWalk(world, i, CH_ENTRANCE, S_SEEK_CORPSE_OUTSIDE);
          return;
        }
        if (colony.waste >= 1) {
          colony.waste -= 1;
          A.loadType[i] = L_WASTE;
          A.load[i] = 1;
          startWalk(world, i, hasChamber(nest, CH_WASTE) ? CH_WASTE : CH_ENTRANCE, S_CARRY_WASTE);
          return;
        }
        rest(world, i);
        return;
      case T_FARM:
        startWalk(world, i, CH_FUNGUS, S_FARM);
        A.timer[i] = shift(world, FARM_SHIFT);
        return;
      default:
        rest(world, i);
    }
  }
  function eatFromStore(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const want = EAT_TO - A.crop[i];
    if (want <= 0) return true;
    const stores = colony.stores;
    const fromWet = Math.min(want, stores.wet);
    stores.wet -= fromWet;
    const fromDry = Math.min(want - fromWet, stores.dry);
    stores.dry -= fromDry;
    A.crop[i] += fromWet + fromDry;
    return fromWet + fromDry > 0;
  }
  function solicit(world, i) {
    const A = world.ants;
    const colony = A.colony[i];
    return anyNeighbour(world, i, SOLICIT_RADIUS, (j) => {
      if (A.colony[j] !== colony || A.crop[j] < SOLICIT_MIN_DONOR) return false;
      A.contactTick[i] = world.tick;
      A.contactTick[j] = world.tick;
      A.crop[j] -= SOLICIT_AMOUNT;
      A.crop[i] += SOLICIT_AMOUNT;
      if (world.stats) world.stats.trophallaxisToday++;
      transmit(world, j, i);
      return true;
    });
  }
  function transmit(world, from, to) {
    const A = world.ants;
    if (A.infection[from] <= 0) return;
    const genome = world.colonies[A.colony[to]].genome;
    const resist = genome ? genome.resistance : 1;
    const rate = world.params.diseaseTransmission * A.infection[from] / resist;
    if (rand(world.rng) < rate * 8) {
      A.infection[to] = Math.min(1, A.infection[to] + Math.max(rate, 0.03));
    }
  }
  function pickHungryLarva(world, chamberId) {
    const b = world.brood;
    for (let k = 0; k < NURSE_SAMPLES; k++) {
      const i = Math.floor(rand(world.rng) * b.top);
      if (isHungry(world, i) && !b.carried[i] && (chamberId === 0 || b.chamber[i] === chamberId))
        return i;
    }
    return -1;
  }
  function maybeMoveBrood(world, i, nest) {
    const b = world.brood;
    const A = world.ants;
    if (rand(world.rng) > BROOD_MOVE_CHANCE) return false;
    const nursery = firstChamber(nest, CH_NURSERY);
    if (!nursery) return false;
    for (let k = 0; k < NURSE_SAMPLES; k++) {
      const j = Math.floor(rand(world.rng) * b.top);
      if (!b.alive[j] || b.carried[j]) continue;
      const cell = (b.y[j] | 0) * nest.w + (b.x[j] | 0);
      const here = nest.chambers.find((c) => c.id === b.chamber[j]);
      const flooding = nest.water[cell] > 0.2 || nest.evacuateUntil > world.tick;
      const misplaced = !here || here.type !== CH_NURSERY || here.state === "collapsed";
      const colder = nest.temp[nursery.cells[0]] > nest.temp[cell] + WARM_ENOUGH_GAIN;
      if (!misplaced && !flooding && !colder) continue;
      b.carried[j] = 1;
      A.target[i] = j;
      A.loadType[i] = L_BROOD;
      A.load[i] = 0;
      startWalk(world, i, CH_NURSERY, S_CARRY_BROOD);
      return true;
    }
    return false;
  }
  function stepNurse(world, i, nest) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (--A.timer[i] <= 0) {
      nextJob(world, i);
      return;
    }
    if ((world.tick + i) % WANDER_PERIOD === 0) climbOrWander(world, i, nest, nest.fields.brood.a);
    if ((world.tick + i) % NURSE_PERIOD !== 0) return;
    if (maybeMoveBrood(world, i, nest)) return;
    if (A.crop[i] < FEED_AMOUNT + 0.05) {
      if (!eatFromStore(world, i) && cannibalise(world, colony, i) === 0 && !solicit(world, i))
        return;
    }
    const larva = pickHungryLarva(world, 0);
    if (larva >= 0 && A.crop[i] >= FEED_AMOUNT) {
      A.crop[i] -= FEED_AMOUNT;
      feedLarva(world, colony, larva, FEED_AMOUNT);
      tendBroodHygiene(world, i, larva);
      colony.stats.feedings++;
    }
  }
  function tendBroodHygiene(world, i, larva) {
    const A = world.ants;
    const b = world.brood;
    const p = world.params;
    if (A.infection[i] > 0) {
      if (rand(world.rng) < p.diseaseTransmission * BROOD_CONTACT_RISK) {
        b.infection[larva] = Math.min(1, b.infection[larva] + BROOD_INFECTION_DOSE);
      }
    } else if (b.infection[larva] > 0) {
      b.infection[larva] = Math.max(0, b.infection[larva] - p.groomEffect);
    }
  }
  function adjacentPlanned(nest, x, y) {
    const w = nest.w;
    for (let k = 0; k < 4; k++) {
      const nx = x + DX4[k];
      const ny = y + DY4[k];
      if (nx < 0 || ny < 0 || nx >= w || ny >= nest.h) continue;
      const c = ny * w + nx;
      if (nest.plan[c] > 0 && nest.soil[c] !== SOIL_AIR && nest.soil[c] !== SOIL_STONE) return c;
    }
    return -1;
  }
  function stepDig(world, i, nest) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (--A.timer[i] <= 0) {
      nextJob(world, i);
      return;
    }
    const c = adjacentPlanned(nest, A.x[i] | 0, A.y[i] | 0);
    if (c < 0) {
      if (world.cache.frontierOpen && !nest.dirty) {
        const here = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
        if (world.cache.nav[NAV_FRONTIER][here] > 0) {
          startWalk(world, i, NAV_FRONTIER, S_DIG);
          return;
        }
      }
      if (!nest.dirty) nextJob(world, i);
      return;
    }
    A.h[i] = Math.atan2(Math.floor(c / nest.w) + 0.5 - A.y[i], c % nest.w + 0.5 - A.x[i]);
    nest.work[c] += world.params.digRate * A.size[i] / SOIL_HARDNESS[nest.soil[c]];
    if (nest.work[c] >= 1) {
      onCellDug(world, colony, c);
      colony.stats.cellsDug++;
      A.loadType[i] = L_SOIL;
      A.load[i] = 1;
      startWalk(world, i, CH_ENTRANCE, S_CARRY_SOIL);
    }
  }
  function unloadFood(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const type = A.loadType[i];
    if (type === L_SUBSTRATE) {
      colony.fungus.substrate += A.load[i];
      colony.substrateSeen = (colony.substrateSeen ?? 0) + A.load[i];
    } else if (type === L_DRY) {
      colony.stores.dry += A.load[i];
    } else if (type === L_WET) {
      colony.stores.wet += A.load[i];
    }
    A.load[i] = 0;
    A.loadType[i] = L_NONE;
  }
  function stepFarm(world, i, nest) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (--A.timer[i] <= 0) {
      nextJob(world, i);
      return;
    }
    if ((world.tick + i) % WANDER_PERIOD === 0) wander(world, i, nest);
    const f = colony.fungus;
    const take = Math.min(FARM_RATE, f.biomass);
    if (take > 0) {
      f.biomass -= take;
      f.harvested = (f.harvested ?? 0) + take;
      const keep = take * FARMER_SUBSTRATE_YIELD;
      colony.stores.wet += keep;
      colony.ledger.spoiled += take - keep;
    }
  }
  function arrive(world, i, nest) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const after = A.after[i];
    switch (after) {
      case S_EAT:
        if (!eatFromStore(world, i)) solicit(world, i);
        nextJob(world, i);
        return;
      case S_NURSE:
      case S_DIG:
      case S_FARM:
        A.state[i] = after;
        return;
      case S_UNLOAD:
        unloadFood(world, i);
        if (A.crop[i] < EAT_TO * 0.6) eatFromStore(world, i);
        nextJob(world, i);
        return;
      case S_SEARCH:
      case S_GUARD:
      case S_RAID:
      case S_ISOLATE:
      case S_NUPTIAL:
      case S_SEEK_CORPSE_OUTSIDE:
        exitNest(world, i, after);
        return;
      case S_CARRY_SOIL:
        exitNest(world, i, S_DUMP_SOIL);
        return;
      case S_CARRY_WASTE:
        if (hasChamber(nest, CH_WASTE)) {
          A.loadType[i] = L_NONE;
          A.load[i] = 0;
          colony.stats.wasteMoved++;
          nextJob(world, i);
        } else {
          exitNest(world, i, S_DUMP_SOIL);
        }
        return;
      case S_SEEK_CORPSE:
        pickCorpse(world, i, nest);
        return;
      case S_CARRY_CORPSE:
        if (hasChamber(nest, CH_GRAVE)) {
          A.loadType[i] = L_NONE;
          colony.stats.buried++;
          nextJob(world, i);
        } else {
          exitNest(world, i, S_DUMP_SOIL);
        }
        return;
      case S_CARRY_BROOD:
        dropBroodHere(world, i, nest);
        nextJob(world, i);
        return;
      case S_DORMANT:
        A.state[i] = S_DORMANT;
        return;
      default:
        rest(world, i);
    }
  }
  function pickCorpse(world, i, nest) {
    const A = world.ants;
    const cx = A.x[i] | 0;
    const cy = A.y[i] | 0;
    for (let k = 0; k < world.corpses.length; k++) {
      const b = world.corpses[k];
      if (b.layer === LAYER_NEST && Math.abs((b.x | 0) - cx) <= 1 && Math.abs((b.y | 0) - cy) <= 1) {
        world.corpses.splice(k, 1);
        nest.dirty = true;
        A.loadType[i] = L_CORPSE;
        A.load[i] = 1;
        startWalk(world, i, hasChamber(nest, CH_GRAVE) ? CH_GRAVE : CH_ENTRANCE, S_CARRY_CORPSE);
        return;
      }
    }
    nest.dirty = true;
    nextJob(world, i);
  }
  function broodDestination(world, nest) {
    if (!(nest.evacuateUntil > world.tick) && !nest.floodActive)
      return firstChamber(nest, CH_NURSERY);
    let best = null;
    for (const c of nest.chambers) {
      if (c.state !== "ready" || c.type === CH_TUNNEL || !c.dug) continue;
      if (!best || c.cy < best.cy) best = c;
    }
    return best;
  }
  function dropBroodHere(world, i, nest) {
    const A = world.ants;
    const b = world.brood;
    const j = A.target[i];
    if (j >= 0 && b.alive[j] && b.carried[j]) {
      const nursery = broodDestination(world, nest);
      const cell = nursery ? randomChamberCell(world, nest, nursery) : null;
      if (cell !== null && nest.water[cell] <= 0.2) {
        b.x[j] = cell % nest.w + 0.5;
        b.y[j] = Math.floor(cell / nest.w) + 0.5;
        b.chamber[j] = nursery.id;
      } else {
        b.x[j] = A.x[i];
        b.y[j] = A.y[i];
      }
      b.carried[j] = 0;
    }
    A.loadType[i] = L_NONE;
    A.load[i] = 0;
  }
  function stepNestAnt(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const nest = colony.nest;
    const state = A.state[i];
    const hungry = A.crop[i] < HUNGRY;
    if (hungry && (world.tick + i) % 16 === 0 && (state === S_REST || state === S_NURSE || state === S_DIG || state === S_FARM || // A sleeper who runs low wakes to eat. Otherwise a colony could starve beside a full larder.
    state === S_DORMANT)) {
      if (!solicit(world, i)) startWalk(world, i, CH_STORE, S_EAT);
      return;
    }
    switch (state) {
      case S_WALK: {
        const map = world.cache.nav[A.nav[i]];
        if (walkOnMap(world, i, nest, map)) arrive(world, i, nest);
        return;
      }
      case S_REST:
        if ((world.tick + i) % SETTLE_PERIOD === 0) settleIn(world, i, nest);
        if (A.health[i] < A.maxHealth[i] && A.crop[i] > HEAL_MIN_CROP) {
          A.health[i] = Math.min(A.maxHealth[i], A.health[i] + HEAL_RATE);
        }
        if ((world.tick + i) % WANDER_PERIOD === 0) {
          wander(world, i, nest);
          if (nest.fields.alarm.a[(A.y[i] | 0) * nest.w + (A.x[i] | 0)] > ALARM_WAKES) {
            A.timer[i] = Math.min(A.timer[i], NEST_ALARM_REST_TICKS);
            colony.alarm = Math.min(1, colony.alarm + ALARM_FELT);
          }
        }
        if (--A.timer[i] <= 0) nextJob(world, i);
        return;
      case S_NURSE:
        stepNurse(world, i, nest);
        return;
      case S_DIG:
        stepDig(world, i, nest);
        return;
      case S_FARM:
        stepFarm(world, i, nest);
        return;
      case S_DORMANT:
        if ((world.tick + i) % SETTLE_PERIOD === 0) settleIn(world, i, nest);
        return;
      default:
        rest(world, i);
    }
  }
  function enterNest(world, i, entrance) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    A.layer[i] = LAYER_NEST;
    A.x[i] = entrance.nx % colony.nest.w + 0.5;
    A.y[i] = Math.floor(entrance.nx / colony.nest.w) + 0.5;
    A.steps[i] = 0;
    A.wall[i] = 0;
    if (world.tripLog && A.load[i] > 0) {
      world.tripLog.push({ tick: world.tick, kind: "home", len: A.tripLen[i], id: A.target[i] });
    }
    if (A.load[i] > 0 && A.loadType[i] <= L_SUBSTRATE && A.loadType[i] >= L_DRY)
      reportSite(world, i, colony);
    A.tripLen[i] = 0;
    const type = A.loadType[i];
    if (type === L_DRY || type === L_WET) {
      colony.dayDelivered = (colony.dayDelivered ?? 0) + A.load[i];
      startWalk(world, i, CH_STORE, S_UNLOAD);
    } else if (type === L_SUBSTRATE) {
      startWalk(world, i, CH_FUNGUS, S_UNLOAD);
    } else {
      A.load[i] = 0;
      A.loadType[i] = L_NONE;
      if (A.crop[i] < HUNGRY) startWalk(world, i, CH_STORE, S_EAT);
      else nextJob(world, i);
    }
  }
  function exitNest(world, i, state) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (doorsShut(colony.nest)) {
      if (A.loadType[i] === L_NONE) rest(world, i, DOOR_SHUT_REST);
      else if (A.crop[i] < HUNGRY) eatFromStore(world, i);
      return;
    }
    const here = A.x[i] | 0;
    let best = colony.nest.entrances[0];
    for (const e of colony.nest.entrances) {
      if (e.open && Math.abs(e.nx % colony.nest.w - here) <= Math.abs(best.nx % colony.nest.w - here))
        best = e;
    }
    A.layer[i] = LAYER_SURFACE;
    A.x[i] = best.sx + (rand(world.rng) - 0.5);
    A.y[i] = best.sy + (rand(world.rng) - 0.5);
    A.homeX[i] = best.sx;
    A.homeY[i] = best.sy;
    A.steps[i] = 0;
    A.tripLen[i] = 0;
    A.wall[i] = 0;
    A.state[i] = state;
    A.timer[i] = 0;
    logHistory(world, i, 32 + state);
    if (state === S_SEARCH && A.task[i] !== T_SCOUT) chooseDeparture(world, i, colony);
    else A.h[i] = rand(world.rng) * 2 * Math.PI;
  }

  // src/colony/genetics.js
  var FOUNDER_SPREAD = 0.2;
  var DRIFT = 0.06;
  var MIN_THRESHOLD2 = 0.15;
  var MAX_THRESHOLD2 = 1.2;
  function createGenome(rng2) {
    const thresholds = new Float64Array(NUM_TASKS);
    for (let t = 0; t < NUM_TASKS; t++) thresholds[t] = 0.5 * Math.exp(FOUNDER_SPREAD * gauss(rng2));
    thresholds[T_IDLE] = 1;
    return {
      thresholds,
      /** Reduces infection received. Costs nothing here, since variation is what matters. */
      resistance: Math.exp(0.25 * gauss(rng2)),
      /** Larger bodies carry more and eat more. */
      bodySize: Math.exp(0.06 * gauss(rng2)),
      /** Fraction of larvae leaning towards soldier. */
      soldierLean: Math.exp(0.3 * gauss(rng2)),
      coldHardy: 0.5 * gauss(rng2)
    };
  }
  function driftGenome(world, colony) {
    const g = colony.genome;
    if (!g) return;
    const r = world.rng;
    for (let t = 0; t < NUM_TASKS; t++) {
      if (t === T_IDLE) continue;
      const v = g.thresholds[t] * Math.exp(DRIFT * gauss(r));
      g.thresholds[t] = Math.min(MAX_THRESHOLD2, Math.max(MIN_THRESHOLD2, v));
    }
    g.resistance *= Math.exp(DRIFT * gauss(r));
    g.bodySize *= Math.exp(DRIFT * 0.3 * gauss(r));
    g.soldierLean *= Math.exp(DRIFT * gauss(r));
  }

  // src/colony/queen.js
  var SEASON_LAYING = [1, 1, 0.45, 0];
  var FOUNDING_RATE_LIMIT = 0.3;
  var MATURITY_WORKERS = 110;
  var MATURITY_CAP = 12;
  var OLD_AGE_FRACTION = 0.85;
  var OLD_QUEEN_FLOOR = 0.25;
  var MIN_LAY_TEMP = 10;
  var FEEDING_PERIOD = 20;
  var FOUNDER_WORKERS = 4;
  var FOUNDING_BROOD_LIMIT = 6;
  var QUEEN_APPETITE = 0.7;
  var RESERVE_DAYS_FOR_FULL_RATE = 12;
  var PLENTY_RESERVE_DAYS = 24;
  var BROOD_PER_WORKER_LIMIT = 2;
  var BROOD_FLOOR = 10;
  var MAX_QUEENS = 4;
  var ADOPT_MIN_ADULTS = 500;
  var ADOPT_CHANCE = 0.15;
  var POLITICS_PERIOD = TICKS_PER_DAY;
  var SCENT_PERIOD = 8;
  var QUEEN_FLEES_WATER = 0.25;
  var FLIGHT_CHECK_TICK = 300;
  var FLIGHT_MIN_TEMP = 15;
  var FLIGHT_MAX_RAIN = 0.1;
  var FLIGHT_MAX_WIND = 0.5;
  var FLIGHT_DAMP_GROUND = 0.8;
  var FLIGHT_SEASON = [0.12, 0.3, 0.05, 0];
  var QUEEN_SCENT = 4;
  var QUEEN_SCENT_FULL = 45;
  var SIGNAL_RESPONSE = 0.1;
  function fertility(lifeFraction) {
    if (lifeFraction <= OLD_AGE_FRACTION) return 1;
    return Math.max(OLD_QUEEN_FLOOR, (1 - lifeFraction) / (1 - OLD_AGE_FRACTION));
  }
  function layingRate(world, colony, i) {
    const A = world.ants;
    const p = world.params;
    const c = colony.counts;
    const adults2 = c.workers + c.soldiers;
    const food2 = colony.stores.dry + colony.stores.wet;
    const daily = adults2 * p.metabolism * TICKS_PER_DAY + c.larvae * 0.25 + 0.3;
    const reserveDays = food2 / daily;
    const surplus = Math.min(
      1,
      Math.max(0, reserveDays - RESERVE_DAYS_FOR_FULL_RATE) / PLENTY_RESERVE_DAYS
    );
    const foodFactor = Math.min(1, reserveDays / RESERVE_DAYS_FOR_FULL_RATE) * (1 + p.plentyLaying * surplus);
    const brood = c.eggs + c.larvae;
    const founder = adults2 < FOUNDER_WORKERS;
    const limit = founder ? FOUNDING_BROOD_LIMIT : BROOD_FLOOR + adults2 * BROOD_PER_WORKER_LIMIT;
    const broodRoom = brood < limit ? 1 : founder ? 0 : 0.1;
    const maturity = Math.min(MATURITY_CAP, 1 + adults2 / MATURITY_WORKERS);
    const founding = founder ? FOUNDING_RATE_LIMIT : 1;
    const f = A.age[i] / A.life[i];
    const age = fertility(f);
    const season = SEASON_LAYING[seasonOf(world.tick)];
    return p.eggRate / TICKS_PER_DAY * maturity * foodFactor * broodRoom * founding * age * season;
  }
  function stepQueen(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const nest = colony.nest;
    if (!nest) return;
    if (A.crop[i] < QUEEN_APPETITE) {
      const want = 1 - A.crop[i];
      const wet = Math.min(want, colony.stores.wet);
      colony.stores.wet -= wet;
      const dry = Math.min(want - wet, colony.stores.dry);
      colony.stores.dry -= dry;
      A.crop[i] += wet + dry;
    }
    const cell = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
    const nav = world.cache.nav;
    if (nav) {
      if (nest.water[cell] > QUEEN_FLEES_WATER && cell >= nest.w && nest.water[cell - nest.w] < nest.water[cell]) {
        walkOnMap(world, i, nest, nav[CH_ENTRANCE]);
        return;
      }
      if (!nest.floodActive && nav[CH_QUEEN][cell] > 0) {
        walkOnMap(world, i, nest, nav[CH_QUEEN]);
        return;
      }
    }
    if (nest.temp[cell] >= MIN_LAY_TEMP) {
      A.timer[i] += layingRate(world, colony, i) * 1e3;
      if (A.timer[i] >= 1e3) {
        A.timer[i] -= 1e3;
        const nursery = firstChamber(nest, CH_NURSERY);
        const room = nursery ?? firstChamber(nest, CH_QUEEN);
        const target = room ? randomChamberCell(world, nest, room) : cell;
        if (target !== null) layEgg(world, colony, i, target, room ? room.id : 0);
      }
    }
    if ((world.tick + i) % FEEDING_PERIOD === 0 && colony.counts.workers < FOUNDER_WORKERS) {
      const b = world.brood;
      for (let k = 0; k < 6; k++) {
        const j = Math.floor(rand(world.rng) * b.top);
        if (isHungry(world, j) && A.crop[i] > FEED_AMOUNT) {
          A.crop[i] -= FEED_AMOUNT;
          feedLarva(world, colony, j, FEED_AMOUNT);
          break;
        }
      }
    }
    if ((world.tick + i) % SCENT_PERIOD === 0)
      deposit(nest.fields.queen, A.x[i], A.y[i], QUEEN_SCENT * fertility(A.age[i] / A.life[i]));
  }
  function updateQueenSignal(colony) {
    const felt = Math.min(1, totalOf(colony.nest.fields.queen) / QUEEN_SCENT_FULL);
    colony.queenSignal += (felt - colony.queenSignal) * SIGNAL_RESPONSE;
  }
  function queenPolitics(world, colony) {
    if (world.tick % POLITICS_PERIOD !== 0 || !colony.nest) return;
    const A = world.ants;
    const queens = [];
    const gynes = [];
    let males = 0;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.colony[i] !== colony.id) continue;
      if (A.caste[i] === QUEEN) queens.push(i);
      else if (A.caste[i] === GYNE && A.layer[i] === LAYER_NEST) gynes.push(i);
      else if (A.caste[i] === MALE) males++;
    }
    const r = world.rng;
    const adults2 = colony.counts.workers + colony.counts.soldiers;
    if (queens.length === 0 && gynes.length > 0) {
      promote(world, colony, gynes[0], males > 0);
      return;
    }
    if (gynes.length && queens.length < MAX_QUEENS && colony.queenSignal < QUEEN_SIGNAL_FAILING) {
      world.chronicleEvents.push({ type: "supersedure", colony: colony.id, tick: world.tick });
      promote(world, colony, gynes[0], true);
      return;
    }
    if (gynes.length && queens.length < MAX_QUEENS && colony.species.polygyne && adults2 > ADOPT_MIN_ADULTS && rand(r) < ADOPT_CHANCE) {
      promote(world, colony, gynes[0], true);
      return;
    }
    const food2 = colony.stores.dry + colony.stores.wet;
    if (queens.length > 1 && (!colony.species.polygyne || food2 < adults2 * 0.25) && rand(r) < 0.2) {
      let weakest = queens[0];
      for (const q of queens)
        if (A.health[q] * A.crop[q] < A.health[weakest] * A.crop[weakest]) weakest = q;
      world.chronicleEvents.push({ type: "queenFight", colony: colony.id, tick: world.tick });
      killAnt(world, weakest, D_COMBAT);
    }
  }
  function considerFlight(world, colony) {
    if (world.tick % TICKS_PER_DAY !== FLIGHT_CHECK_TICK || !colony.nest) return;
    const w = world.weather;
    const season = seasonOf(world.tick);
    const fairWeather = w.meanTemp >= FLIGHT_MIN_TEMP && w.rain < FLIGHT_MAX_RAIN && Math.hypot(w.windX, w.windY) < FLIGHT_MAX_WIND;
    if (!fairWeather || FLIGHT_SEASON[season] === 0) return;
    const called = colony.flightCall === true;
    const chance2 = called ? 1 : FLIGHT_SEASON[season] * (w.accum > FLIGHT_DAMP_GROUND ? 2 : 1);
    if (rand(world.rng) >= chance2) return;
    const A = world.ants;
    let flew = 0;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.colony[i] !== colony.id || A.layer[i] !== LAYER_NEST) continue;
      const keep = A.caste[i] === GYNE && colony.queenSignal < QUEEN_SIGNAL_FAILING;
      if (!keep && (A.caste[i] === GYNE || A.caste[i] === MALE) && A.state[i] !== S_WALK) {
        startWalk(world, i, CH_ENTRANCE, S_NUPTIAL);
        A.timer[i] = 0;
        flew++;
      }
    }
    colony.flightCall = false;
    if (flew)
      world.chronicleEvents.push({
        type: "nuptialFlight",
        colony: colony.id,
        flew,
        tick: world.tick
      });
  }
  function promote(world, colony, i, mated) {
    const A = world.ants;
    A.caste[i] = QUEEN;
    A.state[i] = S_QUEEN;
    A.timer[i] = 0;
    A.life[i] = world.params.queenLifespan * TICKS_PER_DAY * 40 * (0.7 + 0.6 * rand(world.rng));
    A.age[i] = 0;
    A.maxHealth[i] = colony.species.health * 4;
    A.health[i] = A.maxHealth[i];
    colony.counts.queens++;
    colony.queenGeneration = (colony.queenGeneration ?? 0) + 1;
    world.chronicleEvents.push({
      type: "newQueen",
      colony: colony.id,
      mated,
      generation: colony.queenGeneration,
      tick: world.tick
    });
    driftGenome(world, colony);
  }

  // src/colony/demographics.js
  var ALARM_DECAY = 0.985;
  var WASTE_PER_ANT_DAY = 0.05;
  var FUNGUS_GROWTH_PER_DAY = 0.35;
  var FUNGUS_YIELD = 0.75;
  var FARMING_PROVEN = 2;
  var FOOD_PER_STORE_CELL = 4;
  var OVERFLOW_SPOIL_FACTOR = 4;
  var HUMID_SPOIL_FACTOR = 1.5;
  var WASTE_INFECTION_LEVEL = 40;
  var WASTE_INFECTION_CHANCE = 0.02;
  var WASTE_INFECTION_DOSE = 0.08;
  var DORMANT_BELOW = 6;
  var WAKE_ABOVE = 9;
  var CORPSE_SCENT = 0.4;
  var SURFACE_CORPSE_ROTS = 4 * TICKS_PER_DAY;
  var NEST_CORPSE_ROTS = 12 * TICKS_PER_DAY;
  var CORPSE_WASTE = 2;
  var UNDERTAKER_RANGE = 30;
  function updateCounts(world) {
    const A = world.ants;
    for (const colony of world.colonies) {
      const c = colony.counts;
      c.workers = 0;
      c.soldiers = 0;
      c.queens = 0;
      c.males = 0;
      c.gynes = 0;
      c.byTask.fill(0);
      colony.infected = 0;
    }
    let infected = 0;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i]) continue;
      const colony = world.colonies[A.colony[i]];
      const c = colony.counts;
      switch (A.caste[i]) {
        case WORKER:
          c.workers++;
          c.byTask[A.task[i]]++;
          break;
        case SOLDIER:
          c.soldiers++;
          c.byTask[A.task[i]]++;
          break;
        case QUEEN:
          c.queens++;
          break;
        case MALE:
          c.males++;
          break;
        case GYNE:
          c.gynes++;
          break;
      }
      if (A.infection[i] > 0) {
        infected++;
        colony.infected++;
      }
    }
    world.diseasePresent = infected > 0;
    const b = world.brood;
    if (b) {
      let eggs = 0;
      let larvae = 0;
      let pupae = 0;
      for (let i = 0; i < b.top; i++) {
        if (!b.alive[i]) continue;
        if (b.stage[i] === EGG) eggs++;
        else if (b.stage[i] === LARVA) larvae++;
        else if (b.stage[i] === PUPA) pupae++;
      }
      const c = world.colonies[0].counts;
      c.eggs = eggs;
      c.larvae = larvae;
      c.pupae = pupae;
    }
    for (const colony of world.colonies) {
      const c = colony.counts;
      c.total = c.workers + c.soldiers + c.queens + c.males + c.gynes;
    }
  }
  function spoilStores(world, colony) {
    const nest = colony.nest;
    const base = world.params.spoilRate * NEED_INTERVAL;
    const stores = colony.stores;
    const room = Math.max(1, chamberArea(nest, 3) * FOOD_PER_STORE_CELL);
    const over = stores.wet + stores.dry > room ? OVERFLOW_SPOIL_FACTOR : 1;
    const humid = 1 + (colony.nestHumidity ?? 0.5) * HUMID_SPOIL_FACTOR;
    const lost = Math.min(stores.wet, stores.wet * base * over * humid);
    stores.wet -= lost;
    colony.ledger.spoiled += lost;
  }
  function growFungus(world, colony) {
    const f = colony.fungus;
    if (!colony.hasFungusGarden || f.substrate <= 0) return;
    const garden = colony.nest.chambers.find((c) => c.type === CH_FUNGUS && c.state === "ready");
    const hum = garden?.hum ?? 0.5;
    const temp = garden?.temp ?? 16;
    const suit = Math.max(0, Math.min(1, hum * 1.4)) * Math.max(0, 1 - Math.abs(temp - 22) / 14);
    const dt = NEED_INTERVAL / TICKS_PER_DAY;
    const used = Math.min(f.substrate, f.substrate * FUNGUS_GROWTH_PER_DAY * suit * dt);
    f.substrate -= used;
    f.biomass += used * FUNGUS_YIELD;
    colony.ledger.spoiled += used * (1 - FUNGUS_YIELD);
    if ((f.harvested ?? 0) > FARMING_PROVEN && !colony.discoveries.fungus) {
      colony.discoveries.fungus = world.tick;
      world.chronicleEvents.push({ type: "fungusFarming", colony: colony.id, tick: world.tick });
    }
  }
  function wasteAndHygiene(world, colony) {
    const dt = NEED_INTERVAL / TICKS_PER_DAY;
    const adults2 = colony.counts.workers + colony.counts.soldiers;
    colony.waste += adults2 * WASTE_PER_ANT_DAY * dt;
    if (colony.waste > WASTE_INFECTION_LEVEL && rand(world.rng) < WASTE_INFECTION_CHANCE) {
      const A = world.ants;
      for (let tries = 0; tries < 6; tries++) {
        const i = Math.floor(rand(world.rng) * A.top);
        if (A.alive[i] && A.colony[i] === colony.id) {
          A.infection[i] = Math.min(0.9, A.infection[i] + WASTE_INFECTION_DOSE);
          world.diseasePresent = true;
          break;
        }
      }
    }
  }
  function updateDormancy(world, colony) {
    const t = world.weather.meanTemp;
    if (!colony.dormant && t < DORMANT_BELOW && (colony.dormantChill = (colony.dormantChill ?? 0) + 1) > 30) {
      colony.dormant = true;
      world.chronicleEvents.push({
        type: "dormancy",
        colony: colony.id,
        entering: true,
        tick: world.tick
      });
    } else if (t >= DORMANT_BELOW) {
      colony.dormantChill = 0;
    }
    if (colony.dormant && t > WAKE_ABOVE) {
      colony.dormant = false;
      world.chronicleEvents.push({
        type: "dormancy",
        colony: colony.id,
        entering: false,
        tick: world.tick
      });
    }
  }
  function tendCorpses(world) {
    const list = world.corpses;
    let nestDead = 0;
    for (const colony of world.colonies) colony.surfaceDead = 0;
    let write2 = 0;
    for (let k = 0; k < list.length; k++) {
      const b = list[k];
      const age = world.tick - b.born;
      const colony = world.colonies[b.colony];
      if (b.layer === 1) {
        if (age > NEST_CORPSE_ROTS) {
          colony.waste += CORPSE_WASTE;
          if (colony.nest) colony.nest.dirty = true;
          continue;
        }
        nestDead++;
        if (colony.nest) deposit(colony.nest.fields.death, b.x, b.y, CORPSE_SCENT);
      } else {
        if (age > SURFACE_CORPSE_ROTS) continue;
        deposit(world.fields.death, b.x, b.y, CORPSE_SCENT);
        const home = colony.entrances[0];
        if ((b.x - home.x) ** 2 + (b.y - home.y) ** 2 < UNDERTAKER_RANGE * UNDERTAKER_RANGE)
          colony.surfaceDead++;
      }
      list[write2++] = b;
    }
    list.length = write2;
    world.corpsesInNest = nestDead;
  }
  function noticeTheEnd(world, colony) {
    const c = colony.counts;
    if (colony.ended || c.total > 0 || c.eggs + c.larvae + c.pupae > 0) return;
    colony.ended = true;
    colony.extinct = true;
    world.chronicleEvents.push({ type: "colonyEnded", tick: world.tick });
  }
  function reviewWar(world, colony) {
    const raid = colony.raid;
    if (!raid || world.tick <= raid.until) return;
    world.chronicleEvents.push({ type: "warEnded", target: raid.target, tick: world.tick });
    colony.raid = null;
    colony.policy.warTarget = -1;
  }
  function stepColonyNeeds(world) {
    updateCounts(world);
    tendCorpses(world);
    for (const colony of world.colonies) {
      colony.alarm *= ALARM_DECAY;
      if (colony.abstractNest) continue;
      colony.hasFungusGarden = hasChamber(colony.nest, CH_FUNGUS);
      updateQueenSignal(colony);
      updateDigNeed(world, colony);
      spoilStores(world, colony);
      growFungus(world, colony);
      wasteAndHygiene(world, colony);
      updateDormancy(world, colony);
      queenPolitics(world, colony);
      considerFlight(world, colony);
      noticeTheEnd(world, colony);
      reviewWar(world, colony);
      computeStimuli(world, colony);
    }
  }

  // src/surface/terrain.js
  var GRASS_LEVEL = 0.53;
  var LITTER_LEVEL = 0.6;
  var BARE_LEVEL = 0.4;
  var NEST_MIN_ELEVATION = 0.44;
  var NEST_EDGE_MARGIN = 12;
  var NEST_CLEARANCE = 5;
  var NEST_SEARCH_TRIES = 500;
  var NEST_RING_STEP = 4;
  var NEST_RING_MAX = 40;
  var BEDS = 4;
  var TWIGS_MIN = 18;
  var TWIGS_EXTRA = 14;
  var TWIG_LENGTH_MIN = 5;
  var TWIG_LENGTH_MAX = 14;
  var TWIG_RADIUS = 0.7;
  function paintDisc(s, cx, cy, r, type, wobble = 0, seed = 0) {
    const { w, h } = s;
    const R = r + wobble;
    for (let y = Math.max(0, Math.floor(cy - R)); y <= Math.min(h - 1, Math.ceil(cy + R)); y++) {
      for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(w - 1, Math.ceil(cx + R)); x++) {
        const a = Math.atan2(y - cy, x - cx);
        const edge = r + wobble * (valueNoise(a * 2 + seed, seed, 2) * 2 - 1);
        if (Math.hypot(x - cx, y - cy) <= edge) setTerrain(s, y * w + x, type);
      }
    }
  }
  function paintCapsule(s, x0, y0, x1, y1, r, type) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.max(1, Math.ceil(len / Math.max(0.5, r * 0.5)));
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      paintDisc(s, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, type);
    }
  }
  function generateTerrain(world) {
    const s = world.surface;
    const r = world.rng;
    const { w, h } = s;
    const off = rand(r) * 500;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        s.elevation[i] = valueNoise(x * 0.018 + off, y * 0.018 - off, 4);
        const g = valueNoise(x * 0.03 - off, y * 0.03 + off * 2, 4);
        const l = valueNoise(x * 0.05 + off * 3, y * 0.05 + off, 3);
        let t = TR_DIRT;
        if (g > GRASS_LEVEL) t = TR_GRASS;
        else if (g < BARE_LEVEL) t = TR_BARE;
        if (l > LITTER_LEVEL) t = TR_LITTER;
        setTerrain(s, i, t);
      }
    }
    const area = areaScaleOf(w, h);
    const paths = Math.round(Math.sqrt(area));
    for (let n = 0; n < paths; n++) {
      const horizontal = rand(r) < 0.5;
      const pathPos = range(r, 0.2, 0.8) * (horizontal ? h : w);
      const pathDrift = range(r, -0.15, 0.15);
      for (let k = 0; k <= (horizontal ? w : h); k++) {
        const p = pathPos + pathDrift * k + Math.sin(k * 0.03 + off) * 6;
        if (horizontal) paintDisc(s, k, p, 4, TR_PATH);
        else paintDisc(s, p, k, 4, TR_PATH);
      }
    }
    const beds = [];
    for (let k = 0; k < Math.round(BEDS * area); k++) {
      const b = { x: range(r, 20, w - 20), y: range(r, 20, h - 20), r: range(r, 9, 15) };
      paintDisc(s, b.x, b.y, b.r, TR_FLOWERS, 2, k + off);
      beds.push(b);
    }
    const edge = randInt(r, 4);
    const thick = 5;
    for (let k = 0; k < (edge < 2 ? w : h); k++) {
      for (let t = 0; t < thick; t++) {
        const x = edge === 0 ? k : edge === 1 ? k : edge === 2 ? t : w - 1 - t;
        const y = edge === 0 ? t : edge === 1 ? h - 1 - t : k;
        setTerrain(s, y * w + x, TR_WALL);
      }
    }
    const stoneCount = Math.round((7 + randInt(r, 7)) * area);
    for (let k = 0; k < stoneCount; k++) {
      paintDisc(
        s,
        range(r, 8, w - 8),
        range(r, 8, h - 8),
        range(r, 2.5, 7),
        TR_STONE,
        1.5,
        k * 3 + off
      );
    }
    for (let n = 0; n < Math.round(area); n++) {
      const logA = rand(r) * Math.PI;
      const logX = range(r, n === 0 ? 0.25 : 0.1, n === 0 ? 0.75 : 0.9) * w;
      const logY = range(r, n === 0 ? 0.25 : 0.1, n === 0 ? 0.75 : 0.9) * h;
      const logL = range(r, 25, 45);
      const log = {
        x0: logX - Math.cos(logA) * logL,
        y0: logY - Math.sin(logA) * logL,
        x1: logX + Math.cos(logA) * logL,
        y1: logY + Math.sin(logA) * logL,
        r: range(r, 3, 5)
      };
      paintCapsule(s, log.x0, log.y0, log.x1, log.y1, log.r, TR_LOG);
    }
    const twigCount = Math.round((TWIGS_MIN + randInt(r, TWIGS_EXTRA)) * area);
    for (let k = 0; k < twigCount; k++) {
      const a = rand(r) * Math.PI;
      const len = range(r, TWIG_LENGTH_MIN, TWIG_LENGTH_MAX);
      const tx = range(r, 10, w - 10);
      const ty = range(r, 10, h - 10);
      paintCapsule(s, tx, ty, tx + Math.cos(a) * len, ty + Math.sin(a) * len, TWIG_RADIUS, TR_TWIG);
    }
    return { beds, wallEdge: edge };
  }
  function isFree(s, x, y, rad) {
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) return false;
        if (s.block[ny * s.w + nx]) return false;
      }
    }
    return true;
  }
  var clearOf = (avoid, x, y, minDistance) => !avoid.some((a) => Math.hypot(a.x - x, a.y - y) < minDistance);
  function isGoodNestSite(world, x, y, avoid, minDistance) {
    const s = world.surface;
    return x >= NEST_EDGE_MARGIN && y >= NEST_EDGE_MARGIN && x < s.w - NEST_EDGE_MARGIN && y < s.h - NEST_EDGE_MARGIN && isFree(s, x, y, NEST_CLEARANCE) && s.elevation[y * s.w + x] >= NEST_MIN_ELEVATION && clearOf(avoid, x, y, minDistance);
  }
  function searchForNestSite(world, avoid, minDistance) {
    const s = world.surface;
    const r = world.rng;
    for (let attempt = 0; attempt < NEST_SEARCH_TRIES; attempt++) {
      const x = Math.floor(range(r, 0.15, 0.85) * s.w);
      const y = Math.floor(range(r, 0.15, 0.85) * s.h);
      if (isGoodNestSite(world, x, y, avoid, minDistance)) return { x, y };
    }
    return null;
  }
  function nestSiteNear(world, x, y, avoid, minDistance) {
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    if (isGoodNestSite(world, cx, cy, avoid, minDistance)) return { x: cx, y: cy };
    for (let radius = NEST_RING_STEP; radius <= NEST_RING_MAX; radius += NEST_RING_STEP) {
      const steps = Math.ceil(2 * Math.PI * radius / NEST_RING_STEP);
      for (let k = 0; k < steps; k++) {
        const a = k / steps * 2 * Math.PI;
        const nx = Math.round(cx + Math.cos(a) * radius);
        const ny = Math.round(cy + Math.sin(a) * radius);
        if (isGoodNestSite(world, nx, ny, avoid, minDistance)) return { x: nx, y: ny };
      }
    }
    return null;
  }
  function chooseNestSite(world, avoid = [], minDistance = 0) {
    const s = world.surface;
    const { w, h } = s;
    const good = searchForNestSite(world, avoid, minDistance);
    if (good) return good;
    for (let y = 10; y < h - 10; y++) {
      for (let x = 10; x < w - 10; x++) {
        if (isFree(s, x, y, 3) && clearOf(avoid, x, y, minDistance / 2)) return { x, y };
      }
    }
    return { x: w >> 1, y: h >> 1 };
  }

  // src/rivals/rivals.js
  var FOUNDING_STORE = 30;
  var FOUNDING_WORKERS = 18;
  var BIRTH_COST = 1.4;
  var BIRTH_PER_DAY_PER_ANT = 0.05;
  var BIRTH_FLOOR_PER_DAY = 1.5;
  var MIN_RESERVE_DAYS = [3, 5, 30, 99];
  var MIN_RAID_WORKERS = 60;
  var RAID_DAILY_CHANCE = 0.035;
  var RAID_DAYS = 1.5;
  var RAID_PARTY_BASE = 4;
  var RAID_PARTY_PER_DEFENDER = 0.2;
  var RAID_PARTY_SHARE = 0.12;
  var RAID_PARTY_MAX = 60;
  var RAID_FIRST_DAY = 75;
  var RAID_BASE_INCLINATION = 0.15;
  var RIVAL_GROWTH_DAYS = 160;
  var HOME_HEAL_PER_DAY = 0.05;
  var MIN_RIVAL_DISTANCE = 75;
  var BIVOUAC_DAYS = 6;
  var BIVOUAC_MIN_DISTANCE = 40;
  var SOLDIER_SHARE = 0.1;
  var GARDEN_RATE = 2e-3;
  var GARDEN_YIELD = 0.85;
  var DAUGHTER_WORKERS = 6;
  var DAUGHTER_STORE = 12;
  var DAUGHTER_MAX_POPULATION = 400;
  var MIN_FOUNDING_SPACING = 40;
  var hasRoomForRival = (world) => world.colonies.length < MAX_COLONIES_EVER && world.colonies.filter((c) => c.id !== 0 && !c.extinct).length < rivalCapFor(world.surface.w, world.surface.h);
  function addRivalColony(world, speciesId, site, workers = FOUNDING_WORKERS, store = FOUNDING_STORE, opts = {}) {
    if (!hasRoomForRival(world)) return null;
    const colony = createColony(world, world.colonies.length, speciesId, site, {
      abstractNest: true,
      genome: createGenome(world.rng),
      ...opts
    });
    colony.home = { health: 1, birthDebt: 0, stolen: 0 };
    colony.stores.dry = store;
    colony.ledger.initial = store;
    colony.queenSignal = 1;
    initColonyStats(colony);
    world.colonies.push(colony);
    for (let k = 0; k < workers; k++) birth(world, colony);
    world.chronicleEvents.push({
      type: "rivalFounded",
      colony: colony.id,
      speciesId,
      x: site.x,
      y: site.y,
      parent: opts.parent ?? -1,
      tick: world.tick
    });
    return colony;
  }
  function initColonyStats(colony) {
    colony.stats = {
      eggsLaid: 0,
      emerged: 0,
      broodLost: 0,
      broodEaten: 0,
      feedings: 0,
      cellsDug: 0,
      wasteMoved: 0,
      buried: 0
    };
  }
  function birth(world, colony) {
    const caste = rand(world.rng) < SOLDIER_SHARE ? SOLDIER : WORKER;
    const home = colony.entrances[0];
    const i = spawnAdult(world, colony, caste, home.x, home.y, LAYER_HOME);
    if (i < 0) return -1;
    world.ants.state[i] = S_HOME;
    world.ants.timer[i] = 1 + Math.floor(rand(world.rng) * 80);
    return i;
  }
  function extinguish(world, colony, cause) {
    const A = world.ants;
    colony.extinct = true;
    colony.raid = null;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.colony[i] === colony.id) killAnt(world, i, D_COMBAT);
    }
    colony.fields = null;
    world.chronicleEvents.push({
      type: "rivalFell",
      colony: colony.id,
      speciesId: colony.speciesId,
      cause,
      x: colony.entrances[0].x,
      y: colony.entrances[0].y,
      killer: colony.lastAttacker ?? -1,
      tick: world.tick
    });
  }
  function chooseRaidTarget(world, colony) {
    const home = colony.entrances[0];
    let best = null;
    let bestD = Infinity;
    for (const c of world.colonies) {
      if (c === colony || c.extinct || areKin(world, c, colony)) continue;
      const e = c.entrances[0];
      const d = Math.hypot(e.x - home.x, e.y - home.y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }
  function raidPartySize(adults2, target) {
    const defenders = target.counts.workers + target.counts.soldiers;
    return Math.min(
      RAID_PARTY_MAX,
      RAID_PARTY_BASE + adults2 * RAID_PARTY_SHARE,
      RAID_PARTY_BASE + defenders * RAID_PARTY_PER_DEFENDER
    );
  }
  function moveBivouac(world, colony) {
    const avoid = world.colonies.filter((c) => c !== colony && !c.extinct).map((c) => c.entrances[0]);
    const site = chooseNestSite(world, avoid, BIVOUAC_MIN_DISTANCE);
    colony.entrances[0].x = site.x;
    colony.entrances[0].y = site.y;
    const A = world.ants;
    for (let i = 0; i < A.top; i++) {
      if (A.alive[i] && A.colony[i] === colony.id) {
        A.homeX[i] = site.x;
        A.homeY[i] = site.y;
      }
    }
    world.chronicleEvents.push({
      type: "bivouacMoved",
      colony: colony.id,
      x: site.x,
      y: site.y,
      tick: world.tick
    });
  }
  function dailyDecisions(world, colony) {
    if (colony.species.nomad && Math.floor(world.tick / TICKS_PER_DAY) % BIVOUAC_DAYS === 0) {
      moveBivouac(world, colony);
    }
    const p = world.params;
    const c = colony.counts;
    const adults2 = c.workers + c.soldiers;
    colony.home.health = Math.min(1, colony.home.health + HOME_HEAL_PER_DAY);
    const day = Math.floor(world.tick / TICKS_PER_DAY);
    const warm = world.weather.temp > 10;
    if (colony.raid && world.tick > colony.raid.until) {
      world.chronicleEvents.push({
        type: "raidEnded",
        colony: colony.id,
        target: colony.raid.target,
        tick: world.tick
      });
      colony.raid = null;
    }
    const raidChance = (colony.species.raidBias + RAID_BASE_INCLINATION) * RAID_DAILY_CHANCE * p.rivalAggression;
    if (!colony.raid && warm && day >= (colony.raidsFrom ?? RAID_FIRST_DAY) && adults2 > MIN_RAID_WORKERS && chance(world.rng, raidChance)) {
      const target = chooseRaidTarget(world, colony);
      if (target) {
        colony.raid = {
          target: target.id,
          until: world.tick + RAID_DAYS * TICKS_PER_DAY,
          slots: raidPartySize(adults2, target)
        };
        world.chronicleEvents.push({
          type: "raidStarted",
          colony: colony.id,
          target: target.id,
          adults: adults2,
          tick: world.tick
        });
      }
    }
  }
  function farmFungus(colony) {
    const f = colony.fungus;
    const used = f.substrate * GARDEN_RATE;
    if (used <= 0) return;
    f.substrate -= used;
    colony.stores.dry += used * GARDEN_YIELD;
    colony.ledger.spoiled += used * (1 - GARDEN_YIELD);
  }
  function stepRival(world, colony) {
    if (colony.extinct) return;
    const p = world.params;
    const c = colony.counts;
    const adults2 = c.workers + c.soldiers;
    const dt = NEED_INTERVAL;
    const winter = seasonOf(world.tick) === WINTER;
    const scale = winter ? p.dormancyMetabolism : 1;
    const need = adults2 * p.metabolism * colony.species.size * colony.species.burn * scale * dt;
    const eaten = Math.min(need, colony.stores.dry);
    colony.stores.dry -= eaten;
    colony.ledger.metabolised += eaten;
    if (eaten < need) {
      const missing = (need - eaten) / Math.max(need, 1e-9);
      const A = world.ants;
      for (let i = 0; i < A.top; i++) {
        if (A.alive[i] && A.colony[i] === colony.id && rand(world.rng) < missing * 0.01)
          killAnt(world, i, D_STARVE);
      }
    }
    if (!winter && colony.home.health > 0) {
      const reserveDays = colony.stores.dry / Math.max(1, adults2 * p.metabolism * TICKS_PER_DAY);
      if (reserveDays > MIN_RESERVE_DAYS[seasonOf(world.tick)] && adults2 < colony.species.maxPopulation * Math.min(1, 0.25 + world.tick / TICKS_PER_DAY / RIVAL_GROWTH_DAYS)) {
        const perDay = (adults2 * BIRTH_PER_DAY_PER_ANT + BIRTH_FLOOR_PER_DAY) * colony.species.growth * p.rivalGrowth;
        colony.home.birthDebt += perDay * dt / TICKS_PER_DAY;
        while (colony.home.birthDebt >= 1 && colony.stores.dry > BIRTH_COST) {
          colony.home.birthDebt -= 1;
          colony.stores.dry -= BIRTH_COST;
          colony.ledger.broodFed += BIRTH_COST;
          if (birth(world, colony) < 0) break;
          colony.stats.emerged++;
        }
      }
    }
    while (colony.home.stolen >= 1) {
      colony.home.stolen--;
      colony.stats.captives = (colony.stats.captives ?? 0) + 1;
      if (birth(world, colony) < 0) break;
    }
    if (colony.species.farmer) farmFungus(colony);
    if (world.tick % TICKS_PER_DAY === 0) dailyDecisions(world, colony);
    computeStimuli(world, colony);
    if (colony.home.health <= 0 || adults2 === 0 && colony.stores.dry < BIRTH_COST) {
      extinguish(world, colony, colony.home.health <= 0 ? "raid" : "starvation");
    }
  }
  function foundDaughterColony(world, parent, x, y) {
    const avoid = world.colonies.filter((c) => !c.extinct).map((c) => c.entrances[0]);
    const site = hasRoomForRival(world) && (nestSiteNear(world, x, y, avoid, MIN_FOUNDING_SPACING) ?? searchForNestSite(world, avoid, MIN_FOUNDING_SPACING));
    if (!site) {
      world.chronicleEvents.push({
        type: "noRoomForQueen",
        colony: parent.id,
        x,
        y,
        tick: world.tick
      });
      return null;
    }
    const colony = addRivalColony(world, parent.speciesId, site, DAUGHTER_WORKERS, DAUGHTER_STORE, {
      parent: parent.id,
      name: `Daughter of the ${parent.species.name}`
    });
    const limits = { maxPopulation: DAUGHTER_MAX_POPULATION, polygyne: false };
    colony.species = { ...colony.species, ...limits };
    colony.speciesOverrides = { ...parent.speciesOverrides, ...limits };
    world.hasKin = true;
    return colony;
  }
  function placeRivals(world, count) {
    const placed = world.colonies.map((c) => c.entrances[0]);
    for (let k = 0; k < count; k++) {
      const site = chooseNestSite(world, placed, MIN_RIVAL_DISTANCE);
      const speciesId = pick(world.rng, RIVAL_SPECIES);
      const colony = addRivalColony(world, speciesId, site);
      if (colony) placed.push(site);
    }
  }

  // src/data/tunables.js
  var TUNABLES = [
    // Pheromones
    {
      key: "foodEvap",
      def: 16e-4,
      min: 2e-4,
      max: 0.02,
      group: "pheromone",
      effect: "Food trail evaporation. Low: stale trails linger. High: trails vanish between ants."
    },
    {
      key: "homeEvap",
      def: 8e-4,
      min: 1e-4,
      max: 0.01,
      group: "pheromone",
      effect: "Home trail evaporation. High: returning ants depend on their vector."
    },
    {
      key: "trailDiffusion",
      def: 0.03,
      min: 0,
      max: 0.2,
      group: "pheromone",
      effect: "Spread of trail chemicals. High: wide vague trails that are harder to follow."
    },
    {
      key: "depositBase",
      def: 1.5,
      min: 0.1,
      max: 8,
      group: "pheromone",
      effect: "Chemical per deposit. Low: weak recruitment. High: strong lock-in on first source."
    },
    {
      key: "depositDecay",
      def: 260,
      min: 40,
      max: 2e3,
      group: "pheromone",
      effect: "Steps over which deposit strength falls by 1/e. This creates the shorter-path advantage."
    },
    {
      key: "senseK",
      def: 0.15,
      min: 0.01,
      max: 3,
      group: "pheromone",
      effect: "Choice function constant. Low: follow weak trails. High: ignore weak trails."
    },
    // Movement
    {
      key: "antSpeed",
      def: 0.7,
      min: 0.2,
      max: 1.4,
      group: "movement",
      effect: "Worker speed in cells per tick. Sets trips per day and so food income."
    },
    {
      key: "turnNoise",
      def: 0.24,
      min: 0.02,
      max: 1.5,
      group: "movement",
      effect: "Random heading noise. Low: loyal, slow to explore. High: ants lose trails."
    },
    {
      key: "senseAngle",
      def: 0.62,
      min: 0.2,
      max: 1.3,
      group: "movement",
      effect: "Angle between sensors. Wide: follows curves but zigzags."
    },
    {
      key: "senseDist",
      def: 5,
      min: 1,
      max: 8,
      group: "movement",
      effect: "How far ahead an ant smells. Long: smoother trails, can cut corners."
    },
    {
      key: "vectorWeight",
      def: 0.35,
      min: 0,
      max: 1,
      group: "movement",
      effect: "Weight of path integration when returning. 0: trail only. 1: straight line home."
    },
    {
      key: "searchRadius",
      def: 130,
      min: 20,
      max: 220,
      group: "movement",
      effect: "How far an ant strays before giving up and turning home."
    },
    // Foraging
    {
      key: "loadCapacity",
      def: 2,
      min: 0.5,
      max: 5,
      group: "foraging",
      effect: "Food carried per trip. Direct multiplier on food income."
    },
    {
      key: "qualityWeight",
      def: 1.2,
      min: 0,
      max: 3,
      group: "foraging",
      effect: "How strongly food quality scales the trail. 0: all food looks alike."
    },
    {
      key: "resourceAbundance",
      def: 1,
      min: 0.1,
      max: 4,
      group: "foraging",
      effect: "Food appearing in the world. The main carrying-capacity control."
    },
    {
      key: "tandemRate",
      def: 0.25,
      min: 0,
      max: 1,
      group: "foraging",
      effect: "Chance a successful small-colony forager leads a tandem run."
    },
    {
      key: "forageNightFactor",
      def: 0.25,
      min: 0,
      max: 1,
      group: "foraging",
      effect: "Foraging activity at night relative to day."
    },
    // Metabolism and food
    {
      key: "metabolism",
      def: 35e-5,
      min: 1e-4,
      max: 2e-3,
      group: "metabolism",
      effect: "Food burned per worker per tick. 0.00042 is about 4 days per unit."
    },
    {
      key: "starveRate",
      def: 5e-4,
      min: 2e-4,
      max: 0.02,
      group: "metabolism",
      effect: "Health lost per tick with an empty crop."
    },
    {
      key: "spoilRate",
      def: 3e-5,
      min: 0,
      max: 5e-4,
      group: "metabolism",
      effect: "Wet food spoilage per tick in storage."
    },
    {
      key: "dormancyMetabolism",
      def: 0.14,
      min: 0.02,
      max: 0.7,
      group: "metabolism",
      effect: "Metabolism multiplier while dormant. High: winter eats the stores."
    },
    // Life cycle
    {
      key: "eggRate",
      def: 7,
      min: 2,
      max: 60,
      group: "lifecycle",
      effect: "Eggs per day from a mature well-fed queen."
    },
    {
      key: "plentyLaying",
      def: 1.5,
      min: 0,
      max: 4,
      group: "lifecycle",
      effect: "Extra laying when the stores are far above need. 0: food stops mattering once there is enough."
    },
    {
      key: "broodSpeed",
      def: 1,
      min: 0.25,
      max: 3,
      group: "lifecycle",
      effect: "Brood development speed multiplier."
    },
    {
      key: "larvaFood",
      def: 1.3,
      min: 0.3,
      max: 3,
      group: "lifecycle",
      effect: "Food a larva needs to pupate. High: growth is expensive."
    },
    {
      key: "workerLifespan",
      def: 65,
      min: 15,
      max: 300,
      group: "lifecycle",
      effect: "Mean worker lifespan in days. Sets the steady population."
    },
    {
      key: "queenLifespan",
      def: 15,
      min: 2,
      max: 40,
      group: "lifecycle",
      effect: "Mean queen lifespan in years."
    },
    {
      key: "soldierFraction",
      def: 0.06,
      min: 0,
      max: 0.5,
      group: "lifecycle",
      effect: "Base chance a larva becomes a soldier. Soldiers defend but do not gather."
    },
    // Task allocation
    {
      key: "thresholdNoise",
      def: 0.28,
      min: 0,
      max: 1,
      group: "tasks",
      effect: "Individual variation in thresholds. 0: all ants respond alike, tasks switch in lurches."
    },
    {
      key: "taskReinforce",
      def: 35e-4,
      min: 0,
      max: 0.03,
      group: "tasks",
      effect: "How quickly doing a task makes an ant a specialist."
    },
    {
      key: "taskPeriod",
      def: 70,
      min: 10,
      max: 600,
      group: "tasks",
      effect: "Ticks of rest between jobs, and the scale of every shift. High: a slow to adapt colony."
    },
    {
      key: "forageDrive",
      def: 1,
      min: 0.2,
      max: 4,
      group: "tasks",
      effect: "Base stimulus to forage."
    },
    {
      key: "nurseDrive",
      def: 1,
      min: 0.2,
      max: 4,
      group: "tasks",
      effect: "Base stimulus to nurse."
    },
    {
      key: "digDrive",
      def: 1,
      min: 0.1,
      max: 4,
      group: "tasks",
      effect: "Base stimulus to dig. High: sprawling nests and fewer foragers."
    },
    {
      key: "guardDrive",
      def: 1,
      min: 0.1,
      max: 4,
      group: "tasks",
      effect: "Base stimulus to guard."
    },
    // Disease
    {
      key: "diseaseTransmission",
      def: 0.012,
      min: 0,
      max: 0.2,
      group: "disease",
      effect: "Infection passed per contact. High: epidemics."
    },
    {
      key: "diseaseProgress",
      def: 12e-5,
      min: 1e-5,
      max: 2e-3,
      group: "disease",
      effect: "Infection growth per tick. High: faster deaths."
    },
    {
      key: "groomEffect",
      def: 0.05,
      min: 0,
      max: 0.3,
      group: "disease",
      effect: "Infection removed by a grooming contact."
    },
    // Nest
    {
      key: "digRate",
      def: 0.09,
      min: 0.01,
      max: 0.6,
      group: "nest",
      effect: "Soil work per tick by a digger. High: fast nest growth."
    },
    {
      key: "caveInRisk",
      def: 8e-3,
      min: 0,
      max: 0.2,
      group: "nest",
      effect: "Daily base chance of roof falls in a wide chamber."
    },
    {
      key: "moistureGain",
      def: 0.5,
      min: 0,
      max: 2,
      group: "nest",
      effect: "How quickly rain soaks into the nest soil."
    },
    {
      key: "floodRate",
      def: 0.25,
      min: 0,
      max: 1.5,
      group: "nest",
      effect: "Water entering the nest from a flooded entrance."
    },
    // Hazards and rivals
    {
      key: "hazardRate",
      def: 1,
      min: 0,
      max: 5,
      group: "hazards",
      effect: "Multiplier on hazard appearances."
    },
    {
      key: "predatorStrength",
      def: 1,
      min: 0.2,
      max: 4,
      group: "hazards",
      effect: "Multiplier on predator health and kill rate."
    },
    {
      key: "antAttack",
      def: 0.02,
      min: 5e-3,
      max: 0.2,
      group: "combat",
      effect: "Damage per tick by a worker in a fight. Soldiers multiply it."
    },
    {
      key: "rivalGrowth",
      def: 1,
      min: 0,
      max: 4,
      group: "rivals",
      effect: "Multiplier on rival colony growth."
    },
    {
      key: "rivalAggression",
      def: 1,
      min: 0,
      max: 4,
      group: "rivals",
      effect: "Multiplier on rival raid frequency."
    },
    // Weather
    {
      key: "rainFrequency",
      def: 1,
      min: 0,
      max: 4,
      group: "weather",
      effect: "Multiplier on rain probability. High: washed-out trails and floods."
    },
    {
      key: "winterSeverity",
      def: 1,
      min: 0,
      max: 2.5,
      group: "weather",
      effect: "Depth of the winter temperature drop."
    }
  ];
  var GROUP_ORDER = [...new Set(TUNABLES.map((t) => t.group))];
  function defaultParams(overrides = {}) {
    const p = {};
    for (const t of TUNABLES) {
      const v = overrides[t.key];
      p[t.key] = typeof v === "number" && Number.isFinite(v) ? Math.min(t.max, Math.max(t.min, v)) : t.def;
    }
    return p;
  }

  // src/surface/ecology.js
  var SPAWN_RATES = {
    seed: [3, 4, 7, 0.2],
    insect: [3, 4.5, 3, 0],
    fruit: [0, 1, 2.5, 0],
    substrate: [0.3, 0.3, 0.8, 0],
    scraps: [0.08, 0.14, 0.08, 0.02]
  };
  var MAX_RESOURCES = 160;
  var SUGAR_DAILY_CHANCE = 0.35;
  var SCRAPS_DAILY_CHANCE = 0.25;
  var FLOWER_PATCHES_PER_BED = 3;
  var NECTAR_SEASONS = [true, true, false, false];
  var HERD_START = 12;
  var HERD_GROWTH = 0.04;
  var HERD_DECAY = 0.05;
  var HERD_MAX = 60;
  var HONEYDEW_PER_APHID = 0.5;
  var TENDED_MULTIPLIER = 2.5;
  var TENDED_WINDOW = TICKS_PER_DAY;
  var APHID_DAILY_CHANCE = [0.25, 0.25, 0.05, 0];
  var MAX_HERDS = 5;
  function findSpot(world, preferred) {
    const s = world.surface;
    for (let k = 0; k < 60; k++) {
      const x = range(world.rng, 4, s.w - 4);
      const y = range(world.rng, 4, s.h - 4);
      const i = (y | 0) * s.w + (x | 0);
      if (s.block[i] & (BLOCK_SOLID | BLOCK_WATER)) continue;
      if (preferred !== void 0 && k < 40 && s.terrain[i] !== preferred) continue;
      return { x, y };
    }
    return null;
  }
  function makeRoom(world) {
    const list = world.resources;
    let stale = -1;
    let oldest = Infinity;
    for (let k = 0; k < list.length; k++) {
      const r = list[k];
      if (r.regen > 0 || r.placed || r.carriers > 0) continue;
      const seen = Math.max(r.lastVisit, r.bornAt ?? 0);
      if (seen < oldest) {
        oldest = seen;
        stale = k;
      }
    }
    if (stale < 0) return false;
    world.foodWorld.decayed += list[stale].amount;
    list.splice(stale, 1);
    world.cache.resDirty = true;
    return true;
  }
  var areaOf = (world) => areaScaleOf(world.surface.w, world.surface.h);
  function spawn(world, kind, preferred) {
    if (world.resources.length >= MAX_RESOURCES * areaOf(world) && !makeRoom(world)) return null;
    const spot = findSpot(world, preferred);
    if (!spot) return null;
    const t = FOOD_TYPES[kind];
    const amount = range(world.rng, t.amount[0], t.amount[1]);
    return addResource(world, kind, spot.x, spot.y, amount);
  }
  function reviveFlowers(world) {
    for (const r of world.resources) {
      if (r.kind === "nectar") {
        r.regen = FOOD_TYPES.nectar.regen * world.params.resourceAbundance;
      }
    }
  }
  function stepAphids(world) {
    const season = seasonOf(world.tick);
    let herds = 0;
    for (const r of world.resources) {
      if (r.kind !== "honeydew") continue;
      herds++;
      const tended = world.tick - r.lastVisit < TENDED_WINDOW && r.lastVisit >= 0;
      if (tended) {
        r.herd = Math.min(HERD_MAX, r.herd * (1 + HERD_GROWTH));
        r.tended++;
        if (r.tended === 8 && r.discoveredBy) {
          world.chronicleEvents.push({
            type: "aphidsHerded",
            colony: r.discoveredBy - 1,
            x: r.x,
            y: r.y,
            herd: r.herd,
            tick: world.tick
          });
          const colony = world.colonies[r.discoveredBy - 1];
          if (colony) colony.discoveries.aphids = world.tick;
        }
      } else {
        r.herd *= 1 - HERD_DECAY;
      }
      if (season === WINTER) r.herd *= 0.8;
      r.regen = r.herd * HONEYDEW_PER_APHID * (tended ? TENDED_MULTIPLIER : 1) * world.params.resourceAbundance;
      r.max = 6 + r.herd;
      if (r.herd < 1) r.regen = 0;
    }
    const area = areaOf(world);
    if (herds < MAX_HERDS * area && rand(world.rng) < APHID_DAILY_CHANCE[season] * area) {
      const r = spawn(world, "honeydew", TR_FLOWERS);
      if (r) {
        r.herd = HERD_START;
        r.regen = 1;
      }
    }
  }
  function dailySpawn(world) {
    const season = seasonOf(world.tick);
    const abundance = world.params.resourceAbundance;
    for (const kind in SPAWN_RATES) {
      let expect = SPAWN_RATES[kind][season] * abundance * areaOf(world);
      const preferred = kind === "substrate" ? TR_LITTER : kind === "scraps" ? TR_PATH : void 0;
      while (expect > 0) {
        if (rand(world.rng) < expect) spawn(world, kind, preferred);
        expect -= 1;
      }
    }
    for (const r of world.resources) {
      if (r.kind === "nectar") {
        r.regen = NECTAR_SEASONS[season] ? FOOD_TYPES.nectar.regen * abundance : 0;
      }
    }
    if (season === SPRING) reviveFlowers(world);
    if (world.humanGarden) {
      if (rand(world.rng) < SUGAR_DAILY_CHANCE) spawn(world, "sugar", TR_PATH);
      if (rand(world.rng) < SCRAPS_DAILY_CHANCE) spawn(world, "scraps", TR_PATH);
    }
    stepAphids(world);
  }
  function seedEcology(world, features) {
    const s = world.surface;
    for (const bed of features.beds) {
      for (let k = 0; k < FLOWER_PATCHES_PER_BED; k++) {
        const a = rand(world.rng) * 2 * Math.PI;
        const d = rand(world.rng) * bed.r * 0.7;
        const x = bed.x + Math.cos(a) * d;
        const y = bed.y + Math.sin(a) * d;
        const i = (y | 0) * s.w + (x | 0);
        if (i < 0 || i >= s.block.length || s.block[i]) continue;
        addResource(world, "nectar", x, y, range(world.rng, 20, 40));
      }
    }
    const area = areaOf(world);
    for (let k = 0; k < 14 * area; k++) spawn(world, "seed");
    for (let k = 0; k < 3 * area; k++) spawn(world, "insect");
  }
  function stepEcology(world) {
    if (world.tick % TICKS_PER_DAY === 2) dailySpawn(world);
  }

  // src/sim/stats.js
  var HISTORY_LIMIT = 4e3;
  var TERRITORY_THRESHOLD = 0.5;
  function createStats() {
    return {
      history: [],
      deathsToday: new Int32Array(DEATH_CAUSES.length),
      trophallaxisToday: 0,
      groomingsToday: 0,
      peakPopulation: 0
    };
  }
  function territoryArea(colony) {
    const f = colony.fields.identity;
    let n = 0;
    for (let i = 0; i < f.a.length; i++) if (f.a[i] > TERRITORY_THRESHOLD) n++;
    return n;
  }
  function sampleDay(world) {
    const stats2 = world.stats;
    const colony = world.colonies[0];
    const c = colony.counts;
    const nest = colony.nest;
    let area = 0;
    let chambers = 0;
    if (nest) {
      for (const ch of nest.chambers) {
        if (ch.state === "ready") {
          area += ch.dug;
          if (ch.type !== 9) chambers++;
        }
      }
    }
    const delivered = colony.dayForaged;
    const adults2 = c.workers + c.soldiers;
    const row = {
      day: Math.floor(world.tick / TICKS_PER_DAY),
      pop: adults2,
      workers: c.workers,
      soldiers: c.soldiers,
      queens: c.queens,
      eggs: c.eggs,
      larvae: c.larvae,
      pupae: c.pupae,
      stores: colony.stores.dry + colony.stores.wet,
      income: delivered,
      deaths: Array.from(stats2.deathsToday),
      tasks: {
        idle: c.byTask[T_IDLE],
        nurse: c.byTask[T_NURSE],
        dig: c.byTask[T_DIG],
        forage: c.byTask[T_FORAGE],
        guard: c.byTask[T_GUARD],
        undertake: c.byTask[T_UNDERTAKE],
        scout: c.byTask[T_SCOUT],
        farm: c.byTask[T_FARM]
      },
      area,
      chambers,
      trailStrength: totalOf(colony.fields.food),
      territory: territoryArea(colony),
      trailEfficiency: colony.dayWalked > 0 ? Math.min(1, colony.dayDirect / colony.dayWalked) : 0,
      temp: world.weather.temp,
      infected: colony.infected ?? 0,
      food: colonyFoodHeld(world, colony),
      rivals: world.colonies.slice(1).map((r) => r.extinct ? 0 : r.counts.workers + r.counts.soldiers)
    };
    stats2.history.push(row);
    if (stats2.history.length > HISTORY_LIMIT) stats2.history.shift();
    if (adults2 > stats2.peakPopulation) stats2.peakPopulation = adults2;
    stats2.deathsToday.fill(0);
    stats2.trophallaxisToday = 0;
    stats2.groomingsToday = 0;
    colony.dayForaged = 0;
    colony.dayDirect = 0;
    colony.dayWalked = 0;
    colony.deathsToday = 0;
    for (const r of world.colonies.slice(1)) {
      r.dayForaged = 0;
      r.deathsToday = 0;
    }
  }

  // src/chronicle/prose.js
  var T = {
    firstWorker: [
      "The first worker chewed free of her cocoon today. The queen is no longer alone.",
      "A worker walked out of the brood pile, small and pale. After weeks of waiting, there are two of them.",
      "The queen has company at last: her first daughter has hatched, tiny from a thin diet, and {already|straight away} went looking for the way out."
    ],
    sourceFound: [
      "A forager found {akind} {dist} paces to the {dir}.",
      "Word went round about {akind} to the {dir}, some {dist} paces out.",
      "{akind:cap} turned up {dist} paces {dir} of the nest, found by {a forager|an old worker|a wandering ant}.",
      "New food to the {dir}: {akind}. {Within hours|Before long|Soon} there was a trail."
    ],
    sourceFoundScout: [
      "A scout, walking far from any trail, found {akind} {dist} paces to the {dir}.",
      "It took a scout to find it: {akind}, {dist} paces {dir}, where no trail had ever gone."
    ],
    sourceGone: [
      "The {kind} to the {dir} ran out after {loads} loads, and the trail began to fade.",
      "Foragers carried away the last of the {kind} to the {dir}, {loads} loads in all. Those still following the trail found nothing and turned back.",
      "Nothing is left of the {kind} to the {dir}. It fed the colony for {loads} trips.",
      "A good source is finished: {loads} loads of {kind}, over on the {dir} side.",
      "Foragers reached the end of the {kind} to the {dir}, and stood about for a while before giving up on it."
    ],
    trailWashedOut: [
      "The rain washed out the trail to the {dir}, and foragers lost the way to the {kind}.",
      "The trail to the {kind} on the {dir} side died in the rain. Foragers came back with nothing.",
      "Water took the {dir} trail. There is still food out there, but nobody can smell the way to it."
    ],
    trailRecovered: [
      "Foragers took {days} {days:days} to find the {kind} to the {dir} again.",
      "After {days} {days:days} of searching, the {dir} trail to the {kind} is back.",
      "A forager stumbled on the {kind} to the {dir}, and within the day a trail had grown back. It had been {days} {days:days}."
    ],
    weather_rain: [
      "Rain set in.",
      "It began to rain, and the foragers hurried home.",
      "A soft rain all day. The trails are going."
    ],
    weather_snow: [
      "Snow on the ground. Nothing stirs up top.",
      "It snowed. Down below, nobody noticed.",
      "Sleet all day, and a hard crust on the soil by night."
    ],
    weather_storm: [
      "A storm came through, hard enough to wash the ground clean.",
      "A violent storm. Nothing moved on the surface.",
      "Thunder through the soil, and the water came down in sheets."
    ],
    weather_heatwave: [
      "A heatwave. The topsoil baked, and foraging moved to the edges of the day.",
      "The ground is too hot to walk at noon."
    ],
    weather_coldsnap: [
      "A cold snap caught the colony out.",
      "A hard frost, unexpected. Everyone went below.",
      "The cold came early and all at once."
    ],
    weather_windy: [
      "A strong wind today, carrying the scent of everything sideways.",
      "Wind all day. Trails drifted off their lines."
    ],
    weather_drought: [
      "No rain for a long time now. The puddles have gone.",
      "The ground is cracking. The nearest water is a memory."
    ],
    dormancyStart: [
      "Winter. {pop} ants went below and slowed down to wait it out, with {food} food put by.",
      "The cold has settled in. The colony sleeps, {pop} strong, on {food} food.",
      "Nothing moves up top now. {pop} ants lie packed together below ground, living on {food} food."
    ],
    dormancyEnd: [
      "Spring. The first ants came up into the light, {pop} of them left, with {food} food remaining.",
      "The soil warmed. {pop} ants stirred, and the entrance was busy again by noon.",
      "Winter is over. {pop} ants made it through, and {food} food is left in store."
    ],
    humanArrives: [
      "The {name} came through to the {dir}. There is no warning of these things.",
      "Without warning, the {name}, over to the {dir}."
    ],
    hazardKilled: [
      "The colony killed a {name} on the {dir} side, at a cost of {kills} {kills:workers}. They carried it home in pieces.",
      "A {name} died to the {dir} with ants on every leg. It had taken {kills} {kills:workers} first.",
      "Guards brought down a {name} to the {dir}, after it had killed {kills}."
    ],
    hazardDrivenOff: [
      "A {name} took {kills} {kills:workers} from the {dir} patch before the guards drove it off.",
      "Guards drove off a {name} to the {dir}. It had already killed {kills}.",
      "Bitten and harried, a {name} left the {dir} side, leaving {kills} dead behind it."
    ],
    hazardLeft: [
      "A {name} hunted the {dir} patch and moved on, with {kills} {kills:workers} dead.",
      "The {name} on the {dir} side had killed {kills} by the time it wandered off. Nobody could stop it.",
      "For a while a {name} worked the {dir} trail unopposed. It took {kills}."
    ],
    hazardInfected: [
      "A {name} on the {dir} side left {infected} ants carrying something.",
      "{infected} foragers came back from the {dir} with signs of the {name}."
    ],
    queenDied: [
      "The queen is dead, of {cause}. The scent of her fades through the nest, and the workers are growing restless.",
      "The queen has died of {cause}. Without her there will be no more eggs, and everyone in the nest will know it within days."
    ],
    queenDiedOthers: [
      "One of the queens died of {cause}. The others go on laying.",
      "A queen is gone, of {cause}. The colony has others, and barely paused."
    ],
    newQueen: [
      "A new queen has taken over, the {generation:ord} of this line.",
      "A young queen mated close to home and has been accepted. The colony lives on.",
      "The nursery raised a successor. Her scent went through the nest, and the workers settled."
    ],
    secondQueen: [
      "A second queen has been accepted. The colony can now lay faster than ever.",
      "The workers have taken in another queen. For now, they share the nest in peace."
    ],
    queenFight: [
      "With food running short, the queens stopped tolerating each other. One of them is dead.",
      "The peace between the queens ended today. The workers helped kill the weaker."
    ],
    gyneEmerged: [
      "A winged young queen hatched in the nursery. She waits for the right day.",
      "There is a virgin queen in the nest.",
      "A princess, winged and huge beside her sisters."
    ],
    chamberReady: [
      "Diggers finished a new {name} at depth {depth}.",
      "A new {name} has opened up, {depth} cells down.",
      "The nest grew: there is now a {name} at depth {depth}.",
      "Nobody planned it, but there is a {name} now, {depth} cells down, and it looks as if it was always there."
    ],
    chamberReadyMarked: [
      "Diggers finished the {name} you marked.",
      "The {name} you asked for is done, though nobody down there knows you asked.",
      "Your mark has become a {name}. It took a while."
    ],
    markFailed: [
      "Diggers could not make anything of your mark for a {name}: the ground there is too hard, or there is no way to reach it."
    ],
    caveIn: [
      "The roof of a {name} came down, killing {deaths}. Diggers started clearing the rubble.",
      "A cave-in in a {name}: {deaths} {deaths:ants} crushed.",
      "Damp soil gave way over a {name}. {deaths} dead, and the diggers were at work on it within the hour."
    ],
    chamberLost: [
      "A {name} has been cut off and lost.",
      "A whole {name} is gone, sealed behind fallen soil."
    ],
    floodStart: [
      "Water is pouring in through the entrance. Nurses have begun carrying the brood upward.",
      "The nest is flooding. Everything that can move is moving up."
    ],
    floodEnd: [
      "The water has drained away. The colony is counting what is left.",
      "The flood is over. The tunnels are wet, and the diggers have work to do."
    ],
    rivalFounded: [
      "A colony of {name}s has settled to the {dir}.",
      "There are {name}s to the {dir} now. Foragers have begun to smell them."
    ],
    daughterColony: [
      "One of the young queens survived the flight. A daughter colony has started to the {dir}.",
      "A new nest to the {dir} smells nearly like home: a daughter of this colony."
    ],
    noRoomForQueen: [
      "A young queen came down safely, but this garden has no room for another colony. She did not last long.",
      "Another queen landed with nowhere left to dig. Every spot worth having is already somebody else's.",
      "The flight went well, and still no new nest came of it. There is no room left out there."
    ],
    rivalFell: [
      "The {name}s to the {dir} are gone. Their entrance stands empty, and nobody goes near it.",
      "The {name} colony to the {dir} has fallen, to {how}."
    ],
    raidStarted: [
      "A column of {name}s has set out from the {dir}, and it is heading this way.",
      "Raiders. {name}s are marching from the {dir}. Alarm scent went down the tunnels ahead of them."
    ],
    raidEnded: [
      "The {name} raid is over. The colony lost {lost} adults, and has its queen.",
      "The {name}s have gone home. {lost} dead, and the door held.",
      "The raid has ended. {lost} {lost:adults} lost to the {name}s."
    ],
    warDeclared: [
      "You have turned the colony against the {name}s. Parties are gathering at the door.",
      "War with the {name}s. The bravest are leaving first."
    ],
    warEnded: [
      "The parties sent against the {name}s have come home.",
      "The fighting with the {name}s has died down, and the colony has gone back to its work."
    ],
    bivouacMoved: [
      "The army ants have moved their bivouac, and now hang somewhere to the {dir}.",
      "A river of army ants crossed the garden overnight. They are to the {dir} now."
    ],
    supersedure: [
      "The old queen is failing, and her scent has thinned. The workers have accepted a daughter in her place.",
      "A young queen is laying alongside the old one now. The colony has chosen its next generation."
    ],
    colonyEnded: [
      "The last of them is gone. The colony lived {age} years. The tunnels will stand empty for a while, until the rain finds them.",
      "That is the end of it, after {age} years. Nothing moves in the nest now."
    ],
    doorsSealed: [
      "The last pellet went into place, and the doors are shut. Nothing goes out now, and nothing comes in to eat.",
      "The doors are plugged with soil. Whatever is out there will have to wait, and so will the larder.",
      "Sealed in. The colony is living on what it has."
    ],
    doorsOpened: [
      "The plugs are dug out, and the first foragers are feeling their way back along fading trails.",
      "The doors are open again. The old trails have gone stale, and it will take a while to find them.",
      "Daylight in the shaft again. The colony goes back to work."
    ],
    evacuation: ["At your urging, the alarm has gone through the nest. Nurses are moving the brood."],
    entranceMoved: [
      "The diggers broke through to daylight, and the colony has a new door to the {dir}.",
      "A new entrance has opened to the {dir}. The old way has been closed."
    ],
    nuptialFlight: [
      "{flew} winged ants climbed the grass stems and took to the air. Almost none of them will live.",
      "A warm still day, and the colony let its young go: {flew} flyers in the air at once."
    ],
    firstTandem: [
      "A forager tapped a sister on the head and led her out, one slow step at a time. It is a slow way to teach someone a route, but it works.",
      "A tandem run: one ant showing another the way to food, stopping whenever she falls behind."
    ],
    firstBridge: [
      "Ants linked their bodies across the water to the {dir}, and others walked over them. No ant knows it is part of a bridge.",
      "A living bridge has formed to the {dir}."
    ],
    groupCarry: [
      "{carriers} ants hauled {akind} home whole. Nobody was in charge.",
      "{akind:cap} went past on {carriers} sets of legs, heading for the door.",
      "Too big for one, so {carriers} of them took it together: {akind}, on the way home."
    ],
    fungusFarming: [
      "Something new: the leaf litter in the deep chamber has grown a garden of fungus, and gardeners are tending it.",
      "The colony has started to farm. Fungus grows on the leaves below ground, and the ants eat the fungus."
    ],
    aphidsHerded: [
      "Foragers keep going back to {herd} aphids to the {dir}. They stroke them for honeydew, and the herd is growing.",
      "The colony now has livestock: {herd} aphids to the {dir}, guarded and milked."
    ],
    discovery: [
      "Something new: {title}. {text}",
      "The colony has found a new way of living. {title}: {text}",
      "Nobody taught them this. {title}. {text}"
    ],
    achievement: ["Achieved: {title}."],
    scenarioWon: ["The goal has been met. The colony does not know, and carries on."],
    scenarioLost: ["It is over. The colony could not do what was asked."],
    milestone: [
      "{n} adults now, in {season}.",
      "The colony has reached {n}.",
      "There are {n} of them now.",
      "{n} workers and soldiers. There is more traffic at the door than there used to be."
    ],
    epidemic: [
      "{infected} ants are carrying an infection. Some have walked out of the nest and not come back. They do this on purpose.",
      "Sickness: {infected} infected, and the groomers are busy."
    ],
    famine: [
      "The stores are nearly empty, with {pop} mouths to feed. Nurses have started eating the eggs.",
      "Hunger. {pop} ants, and almost nothing in store."
    ],
    crash: [
      "A hard few days: down from {from} to {to}, most of them to {cause}.",
      "The colony has lost a third of itself in days, from {from} to {to}. Mainly {cause}."
    ],
    boom: [
      "Foragers brought in {income} loads today, far more than of late.",
      "A good day on the trails: {income} food came in."
    ],
    court: [
      "There are {n} queens in the nest now.",
      "The colony has {n} queens, and an egg pile to match."
    ]
  };
  var ORDINALS = [
    "zeroth",
    "first",
    "second",
    "third",
    "fourth",
    "fifth",
    "sixth",
    "seventh",
    "eighth"
  ];
  var MEMORY = 30;
  var cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function fill(world, template, data) {
    const r = world.chronicle.rng;
    return template.replace(/\{([^{}]+)\}/g, (_m, body) => {
      if (body.includes("|")) {
        const options = body.split("|");
        return options[Math.floor(rand(r) * options.length)];
      }
      const [key, mod] = body.split(":");
      const v = data[key];
      if (mod === "cap") return cap(String(v));
      if (mod === "ord") return ORDINALS[v] ?? `${v}th`;
      if (mod === "days") return v === 1 ? "day" : "days";
      if (mod === "workers") return v === 1 ? "worker" : "workers";
      if (mod === "ants") return v === 1 ? "ant" : "ants";
      if (mod === "adults") return v === 1 ? "adult" : "adults";
      return v === void 0 ? "" : String(v);
    });
  }
  function describe(world, type, data) {
    const ch = world.chronicle;
    let shapes = T[type];
    if (type === "sourceFound" && data.scout) shapes = T.sourceFoundScout;
    if (!shapes) return "";
    const r = ch.rng;
    let best = shapes[0];
    let bestScore = -1;
    for (let k = 0; k < shapes.length; k++) {
      const used = ch.recentPhrases.lastIndexOf(`${type}:${k}`);
      const score = (used < 0 ? MEMORY + 1 : ch.recentPhrases.length - used) + rand(r) * 2;
      if (score > bestScore) {
        bestScore = score;
        best = shapes[k];
        data.__k = k;
      }
    }
    ch.recentPhrases.push(`${type}:${data.__k}`);
    if (ch.recentPhrases.length > MEMORY) ch.recentPhrases.shift();
    return cap(fill(world, best, data));
  }
  var OPENERS = [
    (s) => `End of ${s}.`,
    (s) => `${s} is over.`,
    (s) => `Another ${s} gone.`,
    (s) => `So ends ${s}.`
  ];
  function daySummary(world) {
    const r = world.chronicle.rng;
    const colony = world.colonies[0];
    const c = colony.counts;
    const adults2 = c.workers + c.soldiers;
    const food2 = Math.round(colony.stores.dry + colony.stores.wet);
    const prevSeason = seasonName(world.tick - 600).toLowerCase();
    const open = OPENERS[Math.floor(rand(r) * OPENERS.length)](prevSeason);
    const hist = world.stats.history;
    const back = hist[Math.max(0, hist.length - 10)];
    const change = back ? adults2 - back.pop : 0;
    let trend;
    if (change > adults2 * 0.25) trend = `The colony grew by ${change}, to ${adults2}.`;
    else if (change < -adults2 * 0.25)
      trend = `It has been a hard season: ${-change} fewer than before, ${adults2} now.`;
    else if (adults2 === 0 && c.queens > 0) trend = "The queen is still alone with her brood.";
    else if (adults2 === 0)
      trend = "There is no queen and there are no workers. What brood remains is on its own.";
    else trend = `The colony holds at ${adults2}.`;
    const larder = adults2 === 0 ? `Her reserves stand at ${food2}.` : food2 > adults2 ? `The stores are full, at ${food2}.` : food2 > adults2 * 0.2 ? `There is ${food2} food in store.` : `Only ${food2} food in store.`;
    const year = yearOf(world.tick) + 1;
    const when = dayOf(world.tick) % 40 === 0 ? ` Year ${year} begins.` : "";
    return `${cap(open)} ${trend} ${larder}${when}`;
  }
  var TEMPLATE_KEYS = Object.keys(T);

  // src/chronicle/chronicle.js
  var ENTRY_LIMIT = 600;
  var RAIN_TRAIL_WINDOW = TICKS_PER_DAY * 2;
  var KILLS_WORTH_TELLING = 3;
  var MILESTONES = [
    10,
    25,
    50,
    100,
    200,
    350,
    500,
    750,
    1e3,
    1500,
    2e3,
    3e3,
    5e3,
    7500,
    1e4,
    15e3,
    2e4
  ];
  var SOURCE_VISITS_TO_MATTER = 18;
  var SOURCE_NEWS_DAYS = 9;
  var LOST_TRAIL_DAYS_WORTH_TELLING = 6;
  var LOSSES_WORTH_TELLING = 15;
  var SIMILAR_WINDOW_DAYS = 3;
  var NO_ROOM_REPEAT_DAYS = 30;
  var DOORS_REPEAT_DAYS = 6;
  var FROZEN_BELOW = 1;
  function createChronicle(rng2) {
    return {
      rng: rng2,
      entries: [],
      seen: {},
      milestone: 0,
      counters: {},
      openTrails: {},
      lastSaid: {},
      lastSummaryDay: -1,
      recentPhrases: []
    };
  }
  function write(world, key, text, big = false) {
    const ch = world.chronicle;
    ch.entries.push({ tick: world.tick, date: dateString(world.tick), text, big, key });
    if (ch.entries.length > ENTRY_LIMIT) ch.entries.shift();
  }
  function discover(world, id, title, latin, text) {
    const ch = world.chronicle;
    if (ch.seen[id]) return;
    ch.seen[id] = { id, title, latin, text, tick: world.tick, date: dateString(world.tick) };
    world.lastDiscovery = { id, title, tick: world.tick };
  }
  function place(world, x, y) {
    const home = world.colonies[0].entrances[0];
    const dx = x - home.x;
    const dy = y - home.y;
    const d = Math.hypot(dx, dy);
    const a = Math.atan2(dy, dx);
    const dirs = [
      "east",
      "south-east",
      "south",
      "south-west",
      "west",
      "north-west",
      "north",
      "north-east"
    ];
    const dir = dirs[(Math.round(a / (Math.PI / 4)) % 8 + 8) % 8];
    return { near: false, dir, d };
  }
  function tooSoon(world, key, days2 = SIMILAR_WINDOW_DAYS) {
    const ch = world.chronicle;
    const last = ch.lastSaid[key];
    if (last !== void 0 && world.tick - last < days2 * TICKS_PER_DAY) return true;
    ch.lastSaid[key] = world.tick;
    return false;
  }
  function say(world, type, data, big) {
    write(world, type, describe(world, type, data), big);
  }
  function trackSources(world, e) {
    const ch = world.chronicle;
    if (e.colony !== 0) return;
    ch.openTrails[e.id] = { kind: e.kind, x: e.x, y: e.y, found: e.tick };
  }
  function trailEffects(world) {
    const ch = world.chronicle;
    const tick = world.tick;
    const rainedRecently = ch.counters.lastHeavyRain && tick - ch.counters.lastHeavyRain < RAIN_TRAIL_WINDOW;
    for (const id in ch.openTrails) {
      const t = ch.openTrails[id];
      const r = world.resources.find((x) => x.id === Number(id));
      if (!r) {
        delete ch.openTrails[id];
        continue;
      }
      if (t.lastVisits === void 0) t.lastVisits = r.visits;
      const fresh = r.visits - t.lastVisits;
      t.lastVisits = r.visits;
      if (fresh > 0) {
        if (t.brokenAt !== void 0) {
          const lostFor = Math.max(1, Math.round((tick - t.brokenAt) / TICKS_PER_DAY));
          const p = place(world, r.x, r.y);
          if (lostFor <= LOST_TRAIL_DAYS_WORTH_TELLING) {
            say(world, "trailRecovered", { ...foodWords(r.kind), dir: p.dir, days: lostFor });
          }
          t.brokenAt = void 0;
        }
        t.busy = (t.busy ?? 0) + 1;
      } else if (t.busy >= 2 && t.brokenAt === void 0 && rainedRecently && r.amount > 1) {
        const p = place(world, r.x, r.y);
        t.brokenAt = tick;
        t.busy = 0;
        if (!tooSoon(world, "trailWashed", SOURCE_NEWS_DAYS / 2)) {
          say(world, "trailWashedOut", { ...foodWords(r.kind), dir: p.dir });
        }
      }
    }
  }
  function foodWords(kind) {
    const t = FOOD_TYPES[kind];
    return { kind: t.name, akind: `${t.article ?? ""}${t.name}` };
  }
  var HANDLERS2 = {
    firstWorker(world) {
      say(world, "firstWorker", {}, true);
    },
    sourceFound(world, e) {
      trackSources(world, e);
      if (e.colony !== 0 || tooSoon(world, `found-${e.kind}`, SOURCE_NEWS_DAYS)) return;
      const p = place(world, e.x, e.y);
      say(world, "sourceFound", {
        ...foodWords(e.kind),
        dir: p.dir,
        dist: Math.round(p.d),
        scout: e.scout
      });
    },
    sourceGone(world, e) {
      if (e.visits < SOURCE_VISITS_TO_MATTER) return;
      const r = world.chronicle.openTrails[e.id];
      if (!r) return;
      delete world.chronicle.openTrails[e.id];
      if (tooSoon(world, "sourceGone", SOURCE_NEWS_DAYS / 2)) return;
      const p = place(world, e.x, e.y);
      say(world, "sourceGone", { ...foodWords(e.kind), dir: p.dir, loads: e.visits });
    },
    weather(world, e) {
      if (e.kind === "storm" || e.kind === "rain")
        world.chronicle.counters.lastHeavyRain = world.tick;
      const frozen = world.weather.meanTemp < FROZEN_BELOW && (e.kind === "rain" || e.kind === "storm");
      const key = frozen ? "snow" : e.kind;
      if (tooSoon(world, `weather-${key}`, SOURCE_NEWS_DAYS / 2)) return;
      say(world, `weather_${key}`, {});
    },
    dormancy(world, e) {
      if (e.colony !== 0) return;
      const pop = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
      const food2 = world.colonies[0].stores.dry + world.colonies[0].stores.wet;
      say(world, e.entering ? "dormancyStart" : "dormancyEnd", { pop, food: Math.round(food2) }, true);
    },
    hazardArrived(world, e) {
      const t = HAZARD_TYPES[e.key];
      discover(world, `hazard-${e.key}`, t.title, null, t.blurb);
      if (tooSoon(world, `arrive-${e.key}`)) return;
      if (["foot", "hose", "mower", "pesticide"].includes(e.key)) {
        const p = place(world, e.x, e.y);
        say(world, "humanArrives", { key: e.key, name: t.name, dir: p.dir });
      }
    },
    hazardEnded(world, e) {
      const t = HAZARD_TYPES[e.key];
      const p = place(world, e.x, e.y);
      if (e.kills >= KILLS_WORTH_TELLING) {
        say(
          world,
          e.killed ? "hazardKilled" : e.drivenOff ? "hazardDrivenOff" : "hazardLeft",
          { name: t.name, kills: e.kills, dir: p.dir },
          e.kills > 20
        );
      } else if (e.killed) {
        say(world, "hazardKilled", { name: t.name, kills: e.kills, dir: p.dir });
      } else if (e.infected > 5) {
        say(world, "hazardInfected", { name: t.name, infected: e.infected, dir: p.dir });
      }
    },
    queenDied(world, e) {
      if (e.colony !== 0) return;
      const hasOther = world.colonies[0].counts.queens > 1;
      say(world, hasOther ? "queenDiedOthers" : "queenDied", { cause: DEATH_CAUSES[e.cause] }, true);
    },
    newQueen(world, e) {
      if (e.colony !== 0) return;
      say(
        world,
        world.colonies[0].counts.queens > 1 ? "secondQueen" : "newQueen",
        { generation: e.generation },
        true
      );
    },
    queenFight(world, e) {
      if (e.colony === 0) say(world, "queenFight", {}, true);
    },
    gyneEmerged(world) {
      if (!tooSoon(world, "gyne")) say(world, "gyneEmerged", {});
    },
    chamberReady(world, e) {
      say(world, e.fromMark ? "chamberReadyMarked" : "chamberReady", {
        name: CHAMBER_NAMES[e.chamberType],
        depth: e.y
      });
    },
    markFailed(world, e) {
      say(world, "markFailed", { name: CHAMBER_NAMES[e.chamberType] });
    },
    caveIn(world, e) {
      if (e.deaths > 0) {
        say(world, "caveIn", { name: CHAMBER_NAMES[e.chamberType], deaths: e.deaths }, e.deaths > 5);
      }
    },
    chamberLost(world, e) {
      say(world, "chamberLost", { name: CHAMBER_NAMES[e.chamberType] }, true);
    },
    floodStart(world) {
      say(world, "floodStart", {}, true);
    },
    floodEnd(world) {
      const c = world.colonies[0].deathsToday;
      say(world, "floodEnd", { deaths: c });
    },
    rivalFounded(world, e) {
      const s = SPECIES[e.speciesId];
      discover(world, `ant-${e.speciesId}`, s.name, s.latin, s.blurb);
      if (e.parent === 0) say(world, "daughterColony", { dir: place(world, e.x, e.y).dir }, true);
      else if (world.tick > 0)
        say(world, "rivalFounded", { name: s.name, dir: place(world, e.x, e.y).dir });
    },
    noRoomForQueen(world) {
      if (!tooSoon(world, "noRoom", NO_ROOM_REPEAT_DAYS)) say(world, "noRoomForQueen", {});
    },
    rivalFell(world, e) {
      const s = SPECIES[e.speciesId];
      say(world, "rivalFell", { name: s.name, how: e.cause, dir: place(world, e.x, e.y).dir }, true);
    },
    raidStarted(world, e) {
      if (e.target !== 0) return;
      const c = world.colonies[e.colony];
      c.raidOnPlayerStart = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
      say(
        world,
        "raidStarted",
        { name: c.species.name, dir: place(world, c.entrances[0].x, c.entrances[0].y).dir },
        true
      );
    },
    raidEnded(world, e) {
      if (e.target !== 0) return;
      const c = world.colonies[e.colony];
      const now = world.colonies[0].counts.workers + world.colonies[0].counts.soldiers;
      const lost = Math.max(0, (c.raidOnPlayerStart ?? now) - now);
      world.colonies[0].raidsSurvived = (world.colonies[0].raidsSurvived ?? 0) + 1;
      say(world, "raidEnded", { name: c.species.name, lost }, lost >= LOSSES_WORTH_TELLING);
    },
    warDeclared(world, e) {
      say(world, "warDeclared", { name: world.colonies[e.target].species.name }, true);
    },
    warEnded(world, e) {
      const target = world.colonies[e.target];
      if (target) say(world, "warEnded", { name: target.species.name, fell: target.extinct });
    },
    bivouacMoved(world, e) {
      if (!tooSoon(world, "bivouac", 5))
        say(world, "bivouacMoved", { dir: place(world, e.x, e.y).dir });
    },
    supersedure(world, e) {
      if (e.colony === 0) say(world, "supersedure", {}, true);
    },
    colonyEnded(world) {
      say(world, "colonyEnded", { age: Math.floor(world.tick / TICKS_PER_DAY / 40) }, true);
    },
    doorsSealed(world) {
      if (!tooSoon(world, "doors", DOORS_REPEAT_DAYS)) say(world, "doorsSealed", {});
    },
    doorsOpened(world) {
      if (!tooSoon(world, "doorsOpen", DOORS_REPEAT_DAYS)) say(world, "doorsOpened", {});
    },
    evacuation(world) {
      say(world, "evacuation", {}, true);
    },
    entranceMoved(world, e) {
      say(world, "entranceMoved", { dir: place(world, e.x, e.y).dir }, true);
    },
    nuptialFlight(world, e) {
      say(world, "nuptialFlight", { flew: e.flew }, true);
    },
    firstTandem(world, e) {
      if (e.colony === 0) say(world, "firstTandem", {}, true);
    },
    firstBridge(world, e) {
      if (e.colony === 0) {
        world.colonies[0].discoveries.bridges = world.tick;
        say(world, "firstBridge", { dir: place(world, e.x, e.y).dir }, true);
      }
    },
    groupCarry(world, e) {
      if (e.colony !== 0) return;
      const first = !world.colonies[0].discoveries.groupCarry;
      world.colonies[0].discoveries.groupCarry = world.colonies[0].discoveries.groupCarry ?? world.tick;
      if (first || !tooSoon(world, "carry"))
        say(world, "groupCarry", { ...foodWords(e.kind), carriers: e.carriers, first }, first);
    },
    fungusFarming(world, e) {
      if (e.colony === 0) say(world, "fungusFarming", {}, true);
    },
    aphidsHerded(world, e) {
      discover(
        world,
        "creature-aphid",
        "Green aphid",
        "Aphis hortorum",
        "Soft, slow and full of sugar. Tended herds grow and give more honeydew, and ants will fight to keep them."
      );
      if (e.colony === 0)
        say(
          world,
          "aphidsHerded",
          { herd: Math.round(e.herd), dir: place(world, e.x, e.y).dir },
          true
        );
    },
    discovery(world, e) {
      say(world, "discovery", { title: e.title, text: e.text }, true);
    },
    achievement(world, e) {
      say(world, "achievement", { title: e.title }, true);
    },
    scenarioEnd(world, e) {
      say(world, e.won ? "scenarioWon" : "scenarioLost", {}, true);
    }
  };
  function checkMilestones(world) {
    const ch = world.chronicle;
    const c = world.colonies[0].counts;
    const adults2 = c.workers + c.soldiers;
    while (ch.milestone < MILESTONES.length && adults2 >= MILESTONES[ch.milestone]) {
      say(
        world,
        "milestone",
        { n: MILESTONES[ch.milestone], season: seasonName(world.tick).toLowerCase() },
        MILESTONES[ch.milestone] >= 100
      );
      ch.milestone++;
    }
  }
  function checkTrends(world) {
    const hist = world.stats.history;
    if (hist.length < 3) return;
    const now = hist[hist.length - 1];
    const before = hist[Math.max(0, hist.length - 4)];
    const ch = world.chronicle;
    const colony = world.colonies[0];
    const adults2 = now.workers + now.soldiers;
    if (now.infected > Math.max(8, adults2 * 0.12) && !tooSoon(world, "epidemic")) {
      say(world, "epidemic", { infected: now.infected }, true);
    }
    if (adults2 > 20 && now.stores < adults2 * 0.05 && before.stores > adults2 * 0.4 && !tooSoon(world, "famine")) {
      say(world, "famine", { pop: adults2 }, true);
    }
    if (before.pop > 40 && now.pop < before.pop * 0.7 && !tooSoon(world, "crash")) {
      const deaths = hist.slice(-3).reduce((sum, r) => r.deaths.map((v, k) => v + (sum[k] ?? 0)), []);
      let top = 0;
      deaths.forEach((v, k) => {
        if (v > (deaths[top] ?? 0)) top = k;
      });
      say(world, "crash", { from: before.pop, to: now.pop, cause: DEATH_CAUSES[top] }, true);
    }
    if (now.income > 0 && before.income > 0 && now.income > before.income * 2.5 && now.income > 30 && !tooSoon(world, "boom")) {
      say(world, "boom", { income: Math.round(now.income) });
    }
    if (colony.counts.queens > (ch.counters.queens ?? 1) && colony.counts.queens > 2 && !tooSoon(world, "court")) {
      say(world, "court", { n: colony.counts.queens });
    }
    ch.counters.queens = colony.counts.queens;
  }
  function stepChronicle(world) {
    const list = world.chronicleEvents;
    if (list.length) {
      const ended = world.colonies[0].ended && !world.chronicle.endWritten;
      for (const e of list) {
        if (world.colonies[0].ended && !ended && e.type !== "colonyEnded") continue;
        const h = Object.hasOwn(HANDLERS2, e.type) ? HANDLERS2[e.type] : null;
        if (h) h(world, e);
      }
      list.length = 0;
      if (ended) world.chronicle.endWritten = true;
    }
    if (world.colonies[0].ended) return;
    if (world.tick % TICKS_PER_DAY === 10) {
      checkMilestones(world);
      trailEffects(world);
      checkTrends(world);
      const ch = world.chronicle;
      const day = Math.floor(world.tick / TICKS_PER_DAY);
      if (day % 10 === 0 && day !== ch.lastSummaryDay && day > 0) {
        ch.lastSummaryDay = day;
        write(world, "season", daySummary(world));
      }
    }
  }

  // src/sim/world.js
  var FLAT_ELEVATION = 0.6;
  var FOUNDING_RESERVES = 18;
  var ESTABLISHED_FOOD_PER_ANT = 1.1;
  var SOLDIER_START_SHARE = 0.08;
  var DEFAULT_FLAGS = {
    lifecycle: true,
    weather: true,
    hazards: true,
    rivals: true,
    ecology: true,
    chronicle: true
  };
  function createWorld(opts = {}) {
    const seed = opts.seed ?? 1;
    const w = opts.w ?? SURFACE_W;
    const h = opts.h ?? SURFACE_H;
    const world = {
      version: SAVE_VERSION,
      seed,
      tick: 0,
      rng: createRng(seed),
      params: defaultParams(opts.params),
      flags: { ...DEFAULT_FLAGS, ...opts.flags },
      mode: opts.mode ?? "sandbox",
      surface: createSurface(w, h),
      fields: createSharedFields(w, h),
      ants: createAntPool(opts.capacity ?? MAX_ANTS),
      brood: createBroodPool(),
      colonies: [],
      resources: [],
      hazards: [],
      corpses: [],
      weather: createWeather(),
      activity: 1,
      commands: [],
      chronicleEvents: [],
      foodWorld: { created: 0, harvested: 0, decayed: 0 },
      nextResourceId: 1,
      nextHazardId: 1,
      stats: createStats(),
      chronicle: createChronicle(deriveRng(seed, "chronicle")),
      diseasePresent: false,
      cache: { resDirty: true }
    };
    if (opts.flat) world.surface.elevation.fill(FLAT_ELEVATION);
    const features = opts.flat ? { beds: [] } : generateTerrain(world);
    world.features = features;
    const site = opts.nestSite ?? chooseNestSite(world);
    const colony = createColony(world, 0, "player", site, {
      abstractNest: false,
      genome: createGenome(world.rng),
      name: opts.colonyName ?? "The Colony"
    });
    if (opts.species) {
      colony.speciesOverrides = designSpecies(opts.species);
      colony.species = { ...colony.species, ...colony.speciesOverrides };
      if (colony.speciesOverrides.name) colony.name = colony.speciesOverrides.name;
    }
    initColonyStats(colony);
    colony.queenSignal = 1;
    colony.digNeed = 0;
    colony.brushTrust = 1;
    colony.nest = createNest(world, site.x, site.y);
    colony.entrances[0].nx = colony.nest.entrances[0].nx;
    world.colonies.push(colony);
    const start = opts.start ?? "foundress";
    const queenRoom = start === "established" ? carveEstablishedNest(colony.nest) : carveFoundingChamber(colony.nest);
    const qc = randomChamberCell(world, colony.nest, queenRoom);
    const q = spawnAdult(
      world,
      colony,
      QUEEN,
      qc % colony.nest.w + 0.5,
      Math.floor(qc / colony.nest.w) + 0.5,
      LAYER_NEST
    );
    world.ants.crop[q] = 1;
    if (start === "established") {
      const count = opts.workers ?? 60;
      const food2 = count * ESTABLISHED_FOOD_PER_ANT + 20;
      colony.stores.dry = food2;
      let cropTotal = 1;
      for (let k = 0; k < count; k++) {
        const c = randomChamberCell(world, colony.nest, queenRoom);
        const caste = rand(world.rng) < SOLDIER_START_SHARE ? SOLDIER : WORKER;
        const i = spawnAdult(
          world,
          colony,
          caste,
          c % colony.nest.w + 0.5,
          Math.floor(c / colony.nest.w) + 0.5,
          LAYER_NEST
        );
        if (i < 0) break;
        world.ants.age[i] = rand(world.rng) * world.ants.life[i] * 0.7;
        world.ants.crop[i] = 0.6;
        cropTotal += 0.6;
      }
      colony.ledger.initial = food2 + cropTotal;
    } else {
      colony.stores.dry = FOUNDING_RESERVES;
      colony.ledger.initial = FOUNDING_RESERVES + 1;
    }
    rebuildNav(world, colony.nest);
    if (!opts.flat && world.flags.ecology) seedEcology(world, features);
    for (const f of opts.foods ?? [])
      addResource(world, f.kind ?? "seed", f.x, f.y, f.amount ?? 200, f);
    const rivals = opts.rivals ?? 2;
    if (world.flags.rivals && rivals > 0) placeRivals(world, Math.min(rivals, rivalCapFor(w, h)));
    updateCounts(world);
    return world;
  }

  // src/ants/surfaceAnt.js
  var SCENT_OF_DEATH_MIN = 0.1;
  var CORPSE_SEARCH_NOISE = 0.8;
  var CORPSE_CHECK_PERIOD = 4;
  var CORPSE_REACH = 2.5;
  var CORPSE_SEARCH_TICKS = 400;
  var GUARD_SHIFT = 420;
  var GUARD_RADIUS = 11;
  var IDENTITY_DEPOSIT = 0.8;
  var ALARM_FOLLOW_MIN = 0.3;
  var ALARM_DEPOSIT = 3;
  var DANGER_DEPOSIT = 1;
  var FLEE_TICKS = 50;
  var SOLDIER_ATTACK = 2.6;
  var FIGHT_RANGE = 2.6;
  var DUMP_MIN_TICKS = 8;
  var DUMP_EXTRA_TICKS = 16;
  var RECRUIT_DEPOSIT = 5;
  var CARRY_PATIENCE = 500;
  var TANDEM_TIMEOUT = 700;
  var TANDEM_LAG = 3.2;
  var TANDEM_SPEED = 0.7;
  var TANDEM_ARRIVE = 5;
  var BRIDGE_TIMEOUT = 260;
  var BRIDGE_PASS_RADIUS = 1.6;
  var RAFT_SPEED = 0.2;
  var RAFT_HEALTH_LOSS = 12e-4;
  var RAFT_ALONE_FACTOR = 3;
  var RAFT_SCAN = 8;
  var NUPTIAL_TICKS = 260;
  var NUPTIAL_MIN_TICKS = 30;
  var NUPTIAL_LAND_CHANCE = 0.025;
  var NUPTIAL_MARGIN = 4;
  var NUPTIAL_SPEED = 1.6;
  var GYNE_SURVIVAL = 0.2;
  var ISOLATE_RECOVERED = 0.12;
  var ISOLATE_DRIFT_TICKS = 90;
  var RAID_REACH = 4;
  var RAID_DAMAGE_HOME = 12e-4;
  var RAID_STEAL_FOOD = 0.04;
  var RAID_BROOD_CHANCE = 0.01;
  function colonyOf(world, i) {
    return world.colonies[world.ants.colony[i]];
  }
  function homeDistance2(A, i) {
    const dx = A.x[i] - A.homeX[i];
    const dy = A.y[i] - A.homeY[i];
    return dx * dx + dy * dy;
  }
  function stepGuard(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const colony = colonyOf(world, i);
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if ((world.tick + i) % 6 === 0) deposit(colony.fields.identity, A.x[i], A.y[i], IDENTITY_DEPOSIT);
    const alarm = steerByField(world, i, world.fields.alarm.a, s.w, s.h);
    if (alarm < ALARM_FOLLOW_MIN) {
      const patrol = GUARD_RADIUS * colony.species.patrol;
      if (homeDistance2(A, i) > patrol * patrol) {
        A.h[i] += angleDiff(Math.atan2(A.homeY[i] - A.y[i], A.homeX[i] - A.x[i]), A.h[i]) * 0.3;
      }
      A.h[i] += (rand(world.rng) - 0.5) * 0.7;
    }
    A.timer[i]++;
    if (A.timer[i] > GUARD_SHIFT && alarm < ALARM_FOLLOW_MIN) {
      A.state[i] = S_RETURN;
      return;
    }
    stepForward(
      world,
      i,
      p.antSpeed * colony.species.speed * s.speed[c] * 0.7,
      void 0,
      world.fields.alarm.a
    );
  }
  function stepSeekCorpseOutside(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    A.timer[i]++;
    const scent = steerByField(world, i, world.fields.death.a, s.w, s.h);
    if (scent < SCENT_OF_DEATH_MIN) A.h[i] += (rand(world.rng) - 0.5) * CORPSE_SEARCH_NOISE;
    if (A.timer[i] % CORPSE_CHECK_PERIOD === 0) {
      const list = world.corpses;
      for (let k = 0; k < list.length; k++) {
        const b = list[k];
        if (b.layer !== LAYER_SURFACE) continue;
        const dx = b.x - A.x[i];
        const dy = b.y - A.y[i];
        if (dx * dx + dy * dy < CORPSE_REACH * CORPSE_REACH) {
          list.splice(k, 1);
          A.loadType[i] = L_CORPSE;
          A.load[i] = 1;
          A.state[i] = S_DUMP_SOIL;
          A.timer[i] = 0;
          A.h[i] = Math.atan2(A.y[i] - A.homeY[i], A.x[i] - A.homeX[i]);
          colonyOf(world, i).stats.buried++;
          return;
        }
      }
    }
    if (A.timer[i] > CORPSE_SEARCH_TICKS) {
      A.state[i] = S_RETURN;
      return;
    }
    stepForward(world, i, p.antSpeed * s.speed[c], void 0, world.fields.death.a);
  }
  function stepDump(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    A.timer[i]++;
    A.h[i] += (rand(world.rng) - 0.5) * 0.4;
    stepForward(world, i, p.antSpeed * 0.6 * s.speed[c]);
    if (A.timer[i] > DUMP_MIN_TICKS + i * 7 % DUMP_EXTRA_TICKS) {
      const type = A.loadType[i];
      const here = (A.y[i] | 0) * s.w + (A.x[i] | 0);
      if (type === L_SOIL && s.mound[here] < 6e4) s.mound[here]++;
      if (type === L_WASTE || type === L_CORPSE) colonyOf(world, i).stats.wasteMoved++;
      A.load[i] = 0;
      A.loadType[i] = L_NONE;
      A.state[i] = S_RETURN;
    }
  }
  function stepIsolate(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    A.timer[i]++;
    if (A.timer[i] < ISOLATE_DRIFT_TICKS) A.h[i] += (rand(world.rng) - 0.5) * 0.3;
    else if (A.timer[i] % 40 !== 0) return;
    else A.h[i] += (rand(world.rng) - 0.5) * 3;
    stepForward(world, i, p.antSpeed * 0.5 * s.speed[c]);
    if (A.infection[i] < ISOLATE_RECOVERED) A.state[i] = S_RETURN;
  }
  function attackPower(world, i) {
    const A = world.ants;
    const colony = colonyOf(world, i);
    return world.params.antAttack * colony.species.attack * A.size[i] * (A.caste[i] === SOLDIER ? SOLDIER_ATTACK : 1);
  }
  function stepFight(world, i) {
    const A = world.ants;
    const j = A.target[i];
    if (j < 0 || !A.alive[j] || A.gen[j] !== A.targetGen[i] || A.layer[j] !== A.layer[i]) {
      A.state[i] = S_RETURN;
      return;
    }
    const dx = A.x[j] - A.x[i];
    const dy = A.y[j] - A.y[i];
    const d2 = dx * dx + dy * dy;
    if (d2 > FIGHT_RANGE * FIGHT_RANGE) {
      A.state[i] = S_RETURN;
      return;
    }
    A.h[i] = Math.atan2(dy, dx);
    if ((world.tick + i) % 7 === 0) deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
    A.health[j] -= attackPower(world, i);
    const colony = colonyOf(world, i);
    colony.alarm = Math.min(1, colony.alarm + 2e-3);
    colony.alarmEver = true;
    if (A.health[j] <= 0) {
      const enemy = world.colonies[A.colony[j]];
      world.chronicleEvents.push({
        type: "combatKill",
        killer: colony.id,
        victim: enemy.id,
        x: A.x[j],
        y: A.y[j],
        tick: world.tick
      });
      killAnt(world, j, D_COMBAT);
      A.state[i] = A.caste[i] === SOLDIER ? S_GUARD : S_RETURN;
    }
  }
  function stepFlee(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (--A.timer[i] <= 0) {
      A.state[i] = S_RETURN;
      return;
    }
    A.h[i] += (rand(world.rng) - 0.5) * 0.3;
    stepForward(world, i, p.antSpeed * colonyOf(world, i).species.speed * s.speed[c] * 1.2);
  }
  function startFlee(world, i, fromX, fromY) {
    const A = world.ants;
    deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
    deposit(world.fields.danger, A.x[i], A.y[i], DANGER_DEPOSIT);
    releaseSpecial(world, i);
    A.h[i] = Math.atan2(A.y[i] - fromY, A.x[i] - fromX);
    A.state[i] = S_FLEE;
    A.timer[i] = FLEE_TICKS;
    A.wall[i] = 0;
  }
  function releaseSpecial(world, i) {
    const A = world.ants;
    if (A.state[i] === S_BRIDGE) releaseBridgeCell(world, i);
    if (A.state[i] === S_GROUP_CARRY) releaseCarrier(world, i);
  }
  function contactCheck(world, i) {
    const A = world.ants;
    const colonyId = A.colony[i];
    const state = A.state[i];
    if (state === S_FIGHT || state === S_FLEE) return;
    const species = world.colonies[colonyId].species;
    const fights = A.caste[i] === SOLDIER || A.task[i] === T_GUARD || state === S_RAID;
    const prob = fights ? 1 : species.aggression;
    anyNeighbour(world, i, FIGHT_RANGE, (j) => {
      if (A.colony[j] === colonyId) return false;
      if (world.hasKin && areKin(world, world.colonies[colonyId], world.colonies[A.colony[j]]))
        return false;
      if (A.caste[j] !== SOLDIER && A.state[j] === S_FLEE && !fights) return false;
      if (rand(world.rng) < prob) {
        releaseSpecial(world, i);
        A.target[i] = j;
        A.targetGen[i] = A.gen[j];
        A.state[i] = S_FIGHT;
        logHistory(world, i, 32 + S_FIGHT);
      } else {
        startFlee(world, i, A.x[j], A.y[j]);
      }
      return true;
    });
  }
  function groomCheck(world, i) {
    const A = world.ants;
    const colony = A.colony[i];
    const p = world.params;
    anyNeighbour(world, i, 1.6, (j) => {
      if (A.colony[j] !== colony) return false;
      if (A.infection[j] > 0.01) {
        A.contactTick[i] = world.tick;
        A.contactTick[j] = world.tick;
        A.infection[j] = Math.max(0, A.infection[j] - p.groomEffect);
        if (rand(world.rng) < p.diseaseTransmission * 4) {
          A.infection[i] = Math.min(1, A.infection[i] + 0.02);
        }
        if (world.stats) world.stats.groomingsToday++;
        return true;
      }
      return false;
    });
  }
  function joinGroupCarry(world, i, r) {
    const A = world.ants;
    A.state[i] = S_GROUP_CARRY;
    A.target[i] = r.id;
    A.timer[i] = CARRY_PATIENCE;
    A.wall[i] = 0;
    r.carriers++;
    deposit(colonyOf(world, i).fields.recruit, r.x, r.y, RECRUIT_DEPOSIT);
  }
  function stepGroupCarry(world, i) {
    const A = world.ants;
    const r = world.resources.find((x) => x.id === A.target[i]);
    if (!r || r.amount <= 0) {
      A.state[i] = S_SEARCH;
      return;
    }
    if ((world.tick + i) % 13 === 0)
      deposit(colonyOf(world, i).fields.recruit, r.x, r.y, RECRUIT_DEPOSIT);
    const a = i * 2.399963 % (2 * Math.PI);
    const nx = r.x + cosOf(a) * (r.radius + 0.3);
    const ny = r.y + sinOf(a) * (r.radius + 0.3);
    if (!isBlocked(world.surface, nx, ny, BLOCK_SOLID | BLOCK_WATER)) {
      placeAnt(A, i, nx, ny);
      A.h[i] = a + Math.PI;
    }
    if (--A.timer[i] <= 0) {
      r.carriers--;
      harvest(world, i, r);
      if (A.state[i] === S_GROUP_CARRY) A.state[i] = S_SEARCH;
    }
  }
  function stepCarriedResources(world) {
    const s = world.surface;
    for (const r of world.resources) {
      if (r.carry !== "group" || r.carriers < r.minCarriers) continue;
      const colony = world.colonies[r.discoveredBy - 1] ?? world.colonies[0];
      const home = colony.entrances[0];
      const dx = home.x - r.x;
      const dy = home.y - r.y;
      const d = Math.hypot(dx, dy);
      if (d < 4) {
        r.carry = "cut";
        colony.stats.groupCarries = (colony.stats.groupCarries ?? 0) + 1;
        world.chronicleEvents.push({
          type: "groupCarry",
          kind: r.kind,
          carriers: r.carriers,
          colony: colony.id,
          tick: world.tick
        });
        continue;
      }
      const v = 0.25 * Math.min(2, r.carriers / r.minCarriers) / 2;
      const nx = r.x + dx / d * v;
      const ny = r.y + dy / d * v;
      if (!isBlocked(s, nx, ny, BLOCK_SOLID | BLOCK_WATER)) {
        r.x = nx;
        r.y = ny;
      } else {
        const sx = r.x + -dy / d * v * (r.id % 2 ? 1 : -1);
        const sy = r.y + dx / d * v * (r.id % 2 ? 1 : -1);
        if (!isBlocked(s, sx, sy, BLOCK_SOLID | BLOCK_WATER)) {
          r.x = sx;
          r.y = sy;
        } else {
          r.carry = "cut";
        }
      }
      r.moved += v;
      if (world.tick % 8 === 0) world.cache.resDirty = true;
    }
  }
  function tryStartTandem(world, i) {
    const A = world.ants;
    const colony = A.colony[i];
    return anyNeighbour(world, i, 5, (j) => {
      if (A.colony[j] !== colony || A.state[j] !== S_SEARCH || A.memQ[j] > 0) return false;
      A.state[i] = S_TANDEM_LEAD;
      A.target[i] = j;
      A.targetGen[i] = A.gen[j];
      A.timer[i] = TANDEM_TIMEOUT;
      A.state[j] = S_TANDEM_FOLLOW;
      A.target[j] = i;
      A.targetGen[j] = A.gen[i];
      A.timer[j] = TANDEM_TIMEOUT;
      const stats2 = world.colonies[colony].stats;
      stats2.tandemRuns = (stats2.tandemRuns ?? 0) + 1;
      if (stats2.tandemRuns === 1)
        world.chronicleEvents.push({ type: "firstTandem", colony, tick: world.tick });
      return true;
    });
  }
  function stepTandemLead(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const j = A.target[i];
    const followerOk = j >= 0 && A.alive[j] && A.gen[j] === A.targetGen[i] && A.state[j] === S_TANDEM_FOLLOW;
    if (!followerOk || --A.timer[i] <= 0) {
      A.state[i] = S_SEARCH;
      return;
    }
    const dx = A.memX[i] - A.x[i];
    const dy = A.memY[i] - A.y[i];
    if (dx * dx + dy * dy < TANDEM_ARRIVE * TANDEM_ARRIVE) {
      A.memX[j] = A.memX[i];
      A.memY[j] = A.memY[i];
      A.memQ[j] = A.memQ[i];
      A.state[j] = S_SEARCH;
      A.state[i] = S_SEARCH;
      return;
    }
    const fx = A.x[j] - A.x[i];
    const fy = A.y[j] - A.y[i];
    if (fx * fx + fy * fy > TANDEM_LAG * TANDEM_LAG) return;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (A.wall[i] === 0) A.h[i] = Math.atan2(dy, dx);
    stepForward(world, i, p.antSpeed * TANDEM_SPEED * s.speed[c]);
  }
  function stepTandemFollow(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const j = A.target[i];
    const leaderOk = j >= 0 && A.alive[j] && A.gen[j] === A.targetGen[i] && A.state[j] === S_TANDEM_LEAD;
    if (!leaderOk || --A.timer[i] <= 0) {
      A.state[i] = S_SEARCH;
      return;
    }
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (A.wall[i] === 0) A.h[i] = Math.atan2(A.y[j] - A.y[i], A.x[j] - A.x[i]);
    stepForward(world, i, p.antSpeed * s.speed[c]);
  }
  function tryBridge(world, i, chance2) {
    const { ants: A, surface: s } = world;
    if (rand(world.rng) >= chance2) return false;
    const nx = A.x[i] + cosOf(A.h[i]) * 1.2;
    const ny = A.y[i] + sinOf(A.h[i]) * 1.2;
    if (nx < 0 || ny < 0 || nx >= s.w || ny >= s.h) return false;
    const c = (ny | 0) * s.w + (nx | 0);
    if (s.block[c] & BLOCK_SOLID || !(s.block[c] & BLOCK_WATER) || s.bridge[c] !== -1) return false;
    s.block[c] &= ~BLOCK_WATER;
    s.bridge[c] = i;
    A.x[i] = (nx | 0) + 0.5;
    A.y[i] = (ny | 0) + 0.5;
    A.state[i] = S_BRIDGE;
    A.timer[i] = BRIDGE_TIMEOUT;
    const colony = colonyOf(world, i);
    colony.stats.bridgeLinks = (colony.stats.bridgeLinks ?? 0) + 1;
    if (colony.stats.bridgeLinks === 1)
      world.chronicleEvents.push({
        type: "firstBridge",
        colony: colony.id,
        x: nx,
        y: ny,
        tick: world.tick
      });
    logHistory(world, i, 32 + S_BRIDGE);
    return true;
  }
  function stepBridge(world, i) {
    const A = world.ants;
    const s = world.surface;
    const colony = A.colony[i];
    const used = anyNeighbour(
      world,
      i,
      BRIDGE_PASS_RADIUS,
      (j) => A.colony[j] === colony && A.state[j] !== S_BRIDGE && A.layer[j] === LAYER_SURFACE
    );
    if (used) {
      A.timer[i] = BRIDGE_TIMEOUT;
      return;
    }
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (s.water[c] <= 0) {
      releaseBridgeCell(world, i);
      A.state[i] = S_RETURN;
      return;
    }
    if (--A.timer[i] <= 0) {
      releaseBridgeCell(world, i);
      A.state[i] = S_RAFT;
    }
  }
  function stepRaft(world, i) {
    const { ants: A, surface: s } = world;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    if (s.water[c] <= 0) {
      A.state[i] = S_RETURN;
      A.wall[i] = 0;
      return;
    }
    let best = A.h[i];
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * 2 * Math.PI;
      const x = A.x[i] + cosOf(a) * RAFT_SCAN;
      const y = A.y[i] + sinOf(a) * RAFT_SCAN;
      if (x >= 0 && y >= 0 && x < s.w && y < s.h && !(s.block[(y | 0) * s.w + (x | 0)] & BLOCK_SOLID) && s.water[(y | 0) * s.w + (x | 0)] <= 0) {
        best = a;
        break;
      }
    }
    A.h[i] += angleDiff(best, A.h[i]) * 0.2;
    const colony = A.colony[i];
    const company = anyNeighbour(world, i, 1.8, (j) => A.colony[j] === colony);
    A.health[i] -= RAFT_HEALTH_LOSS * (company ? 1 : RAFT_ALONE_FACTOR);
    if (A.health[i] <= 0) {
      killAnt(world, i, D_DROWN);
      return;
    }
    const cs = colonyOf(world, i).stats;
    cs.raftTicks = (cs.raftTicks ?? 0) + 1;
    stepForward(world, i, RAFT_SPEED, BLOCK_SOLID);
  }
  function stepNuptial(world, i) {
    const A = world.ants;
    A.timer[i]++;
    const s = world.surface;
    let nx = A.x[i] + cosOf(A.h[i]) * NUPTIAL_SPEED;
    let ny = A.y[i] + sinOf(A.h[i]) * NUPTIAL_SPEED;
    if (nx < NUPTIAL_MARGIN || nx >= s.w - NUPTIAL_MARGIN) {
      A.h[i] = Math.PI - A.h[i];
      nx = Math.max(NUPTIAL_MARGIN, Math.min(s.w - NUPTIAL_MARGIN - 1, nx));
    }
    if (ny < NUPTIAL_MARGIN || ny >= s.h - NUPTIAL_MARGIN) {
      A.h[i] = -A.h[i];
      ny = Math.max(NUPTIAL_MARGIN, Math.min(s.h - NUPTIAL_MARGIN - 1, ny));
    }
    A.x[i] = nx;
    A.y[i] = ny;
    const landing = A.timer[i] > NUPTIAL_MIN_TICKS && rand(world.rng) < NUPTIAL_LAND_CHANCE;
    if (landing || A.timer[i] > NUPTIAL_TICKS) {
      if (A.caste[i] === GYNE && rand(world.rng) < GYNE_SURVIVAL)
        foundDaughterColony(world, colonyOf(world, i), A.x[i], A.y[i]);
      killAnt(world, i, D_FLIGHT);
    }
  }
  function stepRaid(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const colony = colonyOf(world, i);
    const target = world.colonies[colony.raid?.target ?? -1];
    if (!target || target.extinct || !colony.raid) {
      A.state[i] = S_RETURN;
      return;
    }
    const home = target.entrances[0];
    const dx = home.x - A.x[i];
    const dy = home.y - A.y[i];
    const d2 = dx * dx + dy * dy;
    if ((world.tick + i) % 5 === 0) deposit(colony.fields.identity, A.x[i], A.y[i], IDENTITY_DEPOSIT);
    if (d2 < RAID_REACH * RAID_REACH) {
      assaultHome(world, i, colony, target);
      A.h[i] += (rand(world.rng) - 0.5) * 2;
      stepForward(world, i, p.antSpeed * 0.2);
      return;
    }
    if (A.wall[i] === 0) A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * 0.3;
    A.h[i] += (rand(world.rng) - 0.5) * 0.2;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    stepForward(world, i, p.antSpeed * colony.species.speed * s.speed[c]);
  }
  function assaultHome(world, i, colony, target) {
    const A = world.ants;
    target.alarm = Math.min(1, target.alarm + 4e-3);
    target.alarmEver = true;
    deposit(world.fields.alarm, A.x[i], A.y[i], ALARM_DEPOSIT);
    if (target.nest && doorsShut(target.nest)) return;
    const steal = Math.min(RAID_STEAL_FOOD, target.stores.dry + target.stores.wet);
    if (steal > 0) {
      const fromWet = Math.min(steal, target.stores.wet);
      target.stores.wet -= fromWet;
      target.stores.dry -= steal - fromWet;
      target.ledger.lost += steal;
      colony.ledger.foraged += steal;
      colony.stores.dry += steal;
      colony.stats.foodStolen = (colony.stats.foodStolen ?? 0) + steal;
      target.stats.foodLostToRaids = (target.stats.foodLostToRaids ?? 0) + steal;
    }
    if (target.home) {
      target.home.health -= RAID_DAMAGE_HOME * colony.species.attack;
      if (colony.home && rand(world.rng) < RAID_BROOD_CHANCE * (colony.species.broodThief - 1))
        colony.home.stolen++;
    } else if (rand(world.rng) < RAID_BROOD_CHANCE * colony.species.broodThief) {
      if (stealBrood(world, target) && colony.home) colony.home.stolen++;
    }
  }
  function stealBrood(world, target) {
    const b = world.brood;
    for (let k = 0; k < 4; k++) {
      const j = Math.floor(rand(world.rng) * b.top);
      if (b.alive[j] && !b.carried[j]) {
        b.alive[j] = 0;
        b.count--;
        b.free[b.freeTop++] = j;
        while (b.top > 0 && !b.alive[b.top - 1]) b.top--;
        target.stats.broodLost++;
        return true;
      }
    }
    return false;
  }

  // src/ants/forager.js
  var HOME_SIGHT = 9;
  var ARRIVE_RADIUS = 1.5;
  var MEMORY_PULL = 0.18;
  var VECTOR_NO_TRAIL = 0.45;
  var VECTOR_ON_TRAIL = 0.1;
  var LADEN_TURN = 0.5;
  var LADEN_SPEED = 0.88;
  var AVOID_RADIUS = 2;
  var AVOID_TURN = 0.5;
  var AVOID_PERIOD = 3;
  var MEMORY_REACHED = 4;
  var SEARCH_LIMIT_FACTOR = 3.5;
  var TRAIL_PRESENT = 0.05;
  var POLARISE = 0.05;
  var TRAIL_STRONG = 1;
  var COLD_RETREAT = 5;
  var SCOUT_NOISE = 1.7;
  var SCOUT_RANGE = 1.4;
  var BRUSH_GAIN = 0.05;
  var BRUSH_MAX_TURN = 0.45;
  var BRUSH_SENSE_AHEAD = 4;
  var DANGER_WEIGHT = 0.6;
  var RECRUIT_MIN = 0.2;
  var TANDEM_SMALL_COLONY = 120;
  var BRIDGE_CHANCE_SMELL = 0.04;
  var BRIDGE_CHANCE_TRAIL = 0.02;
  var BRIDGE_CHANCE_LOST = 2e-3;
  var SIP_BELOW = 0.6;
  var SIP_AMOUNT = 0.35;
  var TRUST_RATE = 0.05;
  var TRUST_MIN = 0.25;
  var GIVE_WAY_TICKS = 3;
  var IDENTITY_PERIOD = 6;
  var IDENTITY_MARK = 0.3;
  var TERRITORY_PERIOD = 16;
  var TERRITORY_NOTICED = 1.2;
  var TERRITORY_TURN_CHANCE = 0.6;
  var PAINT_FOLLOW_MIN = 0.2;
  var FORGET_AT_WALL = 0.25;
  var decayed = (world, steps) => world.params.depositBase * Math.exp(-steps / world.params.depositDecay);
  function avoidOncoming(world, i) {
    const A = world.ants;
    if ((i + world.tick) % AVOID_PERIOD !== 0) return;
    const hi = A.h[i];
    const cosH = cosOf(hi);
    const sinH = sinOf(hi);
    const xi = A.x[i];
    const yi = A.y[i];
    const colony = A.colony[i];
    anyNeighbour(world, i, AVOID_RADIUS, (j) => {
      if (A.colony[j] !== colony || A.state[j] !== S_RETURN || A.load[j] <= 0) return false;
      const dx = A.x[j] - xi;
      const dy = A.y[j] - yi;
      if (dx * cosH + dy * sinH <= 0) return false;
      A.h[i] = hi + (dx * -sinH + dy * cosH > 0 ? -AVOID_TURN : AVOID_TURN);
      A.timer[i] = GIVE_WAY_TICKS;
      return true;
    });
  }
  function judgePaint(colony, found) {
    if (colony.brushTrust === void 0) return;
    const t = colony.brushTrust + TRUST_RATE * ((found ? 1 : 0) - colony.brushTrust);
    colony.brushTrust = Math.max(TRUST_MIN, t);
  }
  function harvest(world, i, r) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    const capacity = colony.species.capacity * world.params.loadCapacity * A.size[i];
    const got = takeFromResource(world, r, capacity);
    if (got <= 0) return false;
    colony.ledger.foraged += got;
    colony.dayForaged += got;
    if (r.load === L_DRY || r.load === L_WET || r.load === L_SUBSTRATE) A.loadType[i] = r.load;
    A.load[i] = got;
    A.loadQ[i] = r.quality;
    A.memX[i] = r.x;
    A.memY[i] = r.y;
    A.memQ[i] = r.quality;
    A.target[i] = r.id;
    if (!colony.abstractNest && A.crop[i] < SIP_BELOW && r.load === L_WET) {
      const sip = takeFromResource(world, r, SIP_AMOUNT);
      A.crop[i] += sip;
      colony.ledger.foraged += sip;
      colony.dayForaged += sip;
    }
    if (r.discoveredBy === 0) {
      r.discoveredBy = colony.id + 1;
      world.chronicleEvents.push({
        type: "sourceFound",
        kind: r.kind,
        x: r.x,
        y: r.y,
        colony: colony.id,
        id: r.id,
        scout: A.task[i] === T_SCOUT,
        tick: world.tick
      });
    }
    if (world.tripLog) {
      world.tripLog.push({ tick: world.tick, kind: "out", len: A.tripLen[i], id: r.id });
    }
    if (A.brush[i] === BRUSH_FOLLOWING) judgePaint(colony, true);
    A.brush[i] = BRUSH_NONE;
    A.steps[i] = 0;
    A.tripLen[i] = 0;
    A.wall[i] = 0;
    A.h[i] += Math.PI;
    A.state[i] = S_RETURN;
    return true;
  }
  function polariseOnTrail(world, i) {
    const A = world.ants;
    const x = A.x[i];
    const y = A.y[i];
    const a = A.memQ[i] > 0 ? Math.atan2(A.memY[i] - y, A.memX[i] - x) : Math.atan2(y - A.homeY[i], x - A.homeX[i]);
    A.h[i] += angleDiff(a, A.h[i]) * POLARISE;
  }
  function chemicalBias(world, i, paintWeight) {
    const A = world.ants;
    const s = world.surface;
    const w = s.w;
    const h = A.h[i];
    const ang = world.params.senseAngle;
    const lx = A.x[i] + cosOf(h - ang) * BRUSH_SENSE_AHEAD | 0;
    const ly = A.y[i] + sinOf(h - ang) * BRUSH_SENSE_AHEAD | 0;
    const rx = A.x[i] + cosOf(h + ang) * BRUSH_SENSE_AHEAD | 0;
    const ry = A.y[i] + sinOf(h + ang) * BRUSH_SENSE_AHEAD | 0;
    if (lx < 0 || ly < 0 || rx < 0 || ry < 0 || lx >= w || rx >= w || ly >= s.h || ry >= s.h) return;
    const li = ly * w + lx;
    const ri = ry * w + rx;
    const f = world.fields;
    const left = f.attract.a[li] * paintWeight - f.repel.a[li] - f.danger.a[li] * DANGER_WEIGHT;
    const right = f.attract.a[ri] * paintWeight - f.repel.a[ri] - f.danger.a[ri] * DANGER_WEIGHT;
    let turn = (right - left) * BRUSH_GAIN;
    if (turn > BRUSH_MAX_TURN) turn = BRUSH_MAX_TURN;
    else if (turn < -BRUSH_MAX_TURN) turn = -BRUSH_MAX_TURN;
    A.h[i] = h + turn;
  }
  function paintPull(colony, brush, guided) {
    if (colony.id !== 0) return 0;
    if (brush === BRUSH_FOLLOWING) return 1;
    if (brush === BRUSH_DECLINED || guided) return 0;
    return colony.brushTrust ?? 1;
  }
  function waterEdge(world, i, smelled, guided) {
    const { ants: A, surface: s } = world;
    const x = A.x[i] + cosOf(A.h[i]) * 1.2;
    const y = A.y[i] + sinOf(A.h[i]) * 1.2;
    if (x < 0 || y < 0 || x >= s.w || y >= s.h) return false;
    if (!(s.block[(y | 0) * s.w + (x | 0)] & BLOCK_WATER)) return false;
    const chance2 = smelled ? BRIDGE_CHANCE_SMELL : guided ? BRIDGE_CHANCE_TRAIL : BRIDGE_CHANCE_LOST;
    return tryBridge(world, i, chance2);
  }
  function respectTerritory(world, i, colony, cell) {
    const own = colony.fields.identity.a[cell];
    let foreign = 0;
    for (const other of world.colonies) {
      if (other === colony || other.extinct) continue;
      if (world.hasKin && areKin(world, colony, other)) continue;
      const v = other.fields.identity.a[cell];
      if (v > foreign) foreign = v;
    }
    if (foreign < TERRITORY_NOTICED || foreign < own) return;
    if (rand(world.rng) < TERRITORY_TURN_CHANCE * (1 - colony.species.aggression)) {
      world.ants.h[i] += Math.PI;
      colony.stats.territoryTurns = (colony.stats.territoryTurns ?? 0) + 1;
    }
  }
  function stepSearch(world, i) {
    const { ants: A, params: p, surface: s, cache } = world;
    const colony = world.colonies[A.colony[i]];
    const x = A.x[i];
    const y = A.y[i];
    const cell = (y | 0) * s.w + (x | 0);
    const scout = A.task[i] === T_SCOUT;
    A.steps[i] += 1;
    if (world.flags.weather && world.weather.temp < COLD_RETREAT) {
      A.state[i] = S_RETURN;
      return;
    }
    if (world.tick + i & 1) deposit(colony.fields.home, x, y, decayed(world, A.steps[i]));
    const at = cache.resAt[cell];
    if (at) {
      const r = world.resources[at - 1];
      if (r.amount > 0 && colony.species.foodPref[r.kind] > 0) {
        if (r.carry === "group" && r.amount > colony.species.capacity) joinGroupCarry(world, i, r);
        else if (harvest(world, i, r)) return;
        if (A.state[i] !== S_SEARCH) return;
      }
    }
    const speed = p.antSpeed * colony.species.speed * s.speed[cell] * world.activity;
    const halo = cache.resHalo[cell];
    const smelled = halo ? world.resources[halo - 1] : null;
    const canEat = smelled && smelled.amount > 0 && colony.species.foodPref[smelled.kind] > 0;
    let guided = false;
    if (canEat) {
      if (A.wall[i] === 0) A.h[i] = Math.atan2(smelled.y - y, smelled.x - x);
      guided = true;
    } else if (scout) {
      A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * SCOUT_NOISE;
    } else if (A.timer[i] > 0) {
      A.timer[i]--;
      guided = true;
    } else {
      const paint2 = world.fields.attract.a;
      if (A.brush[i] === BRUSH_FOLLOWING) {
        guided = steerByField(world, i, paint2, s.w, s.h) >= PAINT_FOLLOW_MIN;
        if (guided && A.wall[i] === 0) polariseOnTrail(world, i);
      }
      if (!guided) {
        const trail = steerByField(world, i, colony.fields.food.a, s.w, s.h);
        guided = trail >= TRAIL_PRESENT;
        if (guided && A.wall[i] === 0) polariseOnTrail(world, i);
      }
      if (!guided) {
        const rec = steerByField(world, i, colony.fields.recruit.a, s.w, s.h);
        guided = rec >= RECRUIT_MIN;
      }
      if (!guided && colony.id === 0 && A.brush[i] === BRUSH_NONE && A.memQ[i] === 0 && paint2[cell] >= PAINT_FOLLOW_MIN && steerByField(world, i, paint2, s.w, s.h) >= PAINT_FOLLOW_MIN) {
        guided = rand(world.rng) < (colony.brushTrust ?? 1);
        A.brush[i] = guided ? BRUSH_FOLLOWING : BRUSH_DECLINED;
      }
      if (!guided && A.memQ[i] > 0 && A.wall[i] === 0) {
        const dx = A.memX[i] - x;
        const dy = A.memY[i] - y;
        if (dx * dx + dy * dy < MEMORY_REACHED * MEMORY_REACHED) A.memQ[i] = 0;
        else A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * MEMORY_PULL;
      }
    }
    if (!canEat) chemicalBias(world, i, paintPull(colony, A.brush[i], guided));
    A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * A.noise[i];
    avoidOncoming(world, i);
    if (!colony.immortal && colony.counts.workers < TANDEM_SMALL_COLONY && A.memQ[i] > 0 && A.steps[i] < 4) {
      if (rand(world.rng) < p.tandemRate && tryStartTandem(world, i)) return;
    }
    if ((world.tick + i) % TERRITORY_PERIOD === 0) respectTerritory(world, i, colony, cell);
    const hx = A.homeX[i] - x;
    const hy = A.homeY[i] - y;
    const reach = p.searchRadius * (scout ? SCOUT_RANGE : 1) * (colony.rangeScale ?? 1);
    if (!guided && (A.steps[i] > reach * SEARCH_LIMIT_FACTOR || hx * hx + hy * hy > reach * reach)) {
      A.state[i] = S_RETURN;
      return;
    }
    if (waterEdge(world, i, canEat, guided)) return;
    stepForward(world, i, speed, void 0, colony.fields.food.a);
    if (!guided && A.wall[i] === WALL_MEMORY && A.memQ[i] > 0 && rand(world.rng) < FORGET_AT_WALL) {
      A.memQ[i] = 0;
    }
  }
  function stepReturn(world, i) {
    const { ants: A, params: p, surface: s } = world;
    const colony = world.colonies[A.colony[i]];
    const x = A.x[i];
    const y = A.y[i];
    const cell = (y | 0) * s.w + (x | 0);
    const laden = A.load[i] > 0;
    A.steps[i] += 1;
    if ((world.tick + i) % IDENTITY_PERIOD === 0)
      deposit(colony.fields.identity, x, y, IDENTITY_MARK);
    if (laden) {
      const q = Math.pow(A.loadQ[i], p.qualityWeight);
      deposit(colony.fields.food, x, y, decayed(world, A.steps[i]) * q * colony.species.deposit);
    }
    const hx = A.homeX[i];
    const hy = A.homeY[i];
    const dx = hx - x;
    const dy = hy - y;
    const d2 = dx * dx + dy * dy;
    if (d2 < ARRIVE_RADIUS * ARRIVE_RADIUS) {
      arriveHome(world, i);
      return;
    }
    const turn = laden ? LADEN_TURN : 1;
    if (d2 < HOME_SIGHT * HOME_SIGHT && lineClear(s, x, y, hx, hy)) {
      A.h[i] = Math.atan2(dy, dx);
    } else {
      const trail = steerByField(world, i, colony.fields.home.a, s.w, s.h, turn);
      if (trail < TRAIL_STRONG && A.wall[i] > 0 && d2 >= (A.wallD[i] - 1) * (A.wallD[i] - 1)) {
        A.wall[i] = WALL_MEMORY;
      }
      if (A.wall[i] === 0) {
        const k = trail > TRAIL_PRESENT ? p.vectorWeight * VECTOR_ON_TRAIL : VECTOR_NO_TRAIL;
        A.h[i] += angleDiff(Math.atan2(dy, dx), A.h[i]) * k;
      }
      A.h[i] += (rand(world.rng) - 0.5) * p.turnNoise * A.noise[i] * turn;
    }
    const speed = p.antSpeed * colony.species.speed * s.speed[cell] * (laden ? LADEN_SPEED : 1);
    stepForward(world, i, speed, void 0, colony.fields.home.a);
  }
  function arriveHome(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (A.brush[i] === BRUSH_FOLLOWING) judgePaint(colony, false);
    A.brush[i] = BRUSH_NONE;
    if (colony.abstractNest) {
      arriveAbstractHome(world, i);
      return;
    }
    enterNest(world, i, nearestEntrance(colony, A.x[i], A.y[i]));
  }
  function nearestEntrance(colony, x, y) {
    let best = colony.nest.entrances[0];
    let bestD = Infinity;
    for (const e of colony.nest.entrances) {
      if (!e.open) continue;
      const d = (e.sx - x) * (e.sx - x) + (e.sy - y) * (e.sy - y);
      if (d < bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }
  function arriveAbstractHome(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (A.load[i] > 0) {
      if (world.tripLog) {
        world.tripLog.push({ tick: world.tick, kind: "home", len: A.tripLen[i], id: A.target[i] });
      }
      reportSite(world, i, colony);
      if (colony.species.farmer) colony.fungus.substrate += A.load[i];
      else colony.stores.dry += A.load[i];
      A.load[i] = 0;
      A.loadType[i] = L_NONE;
    }
    A.layer[i] = LAYER_HOME;
    A.state[i] = S_HOME;
    A.timer[i] = colony.species.homeRest;
  }
  function leaveAbstractHome(world, i) {
    const A = world.ants;
    const colony = world.colonies[A.colony[i]];
    if (!colony.immortal) reconsiderTask(world, i);
    const task = A.task[i];
    let next = -1;
    if (colony.raid && colony.raid.slots > 0 && rand(world.rng) < colony.species.aggression) {
      colony.raid.slots--;
      next = S_RAID;
    } else if (task === T_FORAGE || task === T_SCOUT) next = S_SEARCH;
    else if (task === T_GUARD) next = S_GUARD;
    if (next < 0) {
      A.timer[i] = colony.species.homeRest * 2;
      return;
    }
    A.layer[i] = 0;
    A.state[i] = next;
    A.x[i] = A.homeX[i];
    A.y[i] = A.homeY[i];
    A.steps[i] = 0;
    A.tripLen[i] = 0;
    A.wall[i] = 0;
    A.timer[i] = 0;
    if (next === S_SEARCH && task !== T_SCOUT) chooseDeparture(world, i, colony);
    else A.h[i] = rand(world.rng) * 2 * Math.PI;
  }

  // src/ants/brain.js
  var CONTACT_PERIOD = 6;
  var QUEEN_METABOLISM = 0.3;
  var NEST_CONTACT_PERIOD = 24;
  var HUNGRY_ON_SURFACE = 0.1;
  var HOME_HAS_FOOD = 0.5;
  var SNACK = 0.15;
  var COLD_DAMAGE_TEMP = -3;
  var COLD_DAMAGE = 15e-4;
  var COLD_HARDY_DEGREES2 = 3;
  var WOUNDED_BELOW = 0.4;
  var NEST_DROWN_DEPTH = 0.6;
  var NEST_FLEE_DEPTH = 0.3;
  var NEST_DROWN_RATE = 4e-3;
  function metabolicScale(temp) {
    const k = Math.pow(2, (temp - 20) / 10);
    return k < 0.3 ? 0.3 : k > 1.8 ? 1.8 : k;
  }
  function upkeep(world, i, colony, nestTempScale, surfaceScale) {
    const A = world.ants;
    const p = world.params;
    const age = A.age[i] += 1;
    if (age > A.life[i]) {
      killAnt(world, i, D_AGE);
      return false;
    }
    const layer = A.layer[i];
    if (layer === LAYER_HOME) return true;
    let rate = p.metabolism * A.size[i] * colony.species.burn;
    if (A.caste[i] === QUEEN) rate *= QUEEN_METABOLISM;
    if (layer === LAYER_SURFACE) rate *= surfaceScale;
    else if (A.state[i] === S_DORMANT || colony.dormant) rate *= nestTempScale * p.dormancyMetabolism;
    else rate *= nestTempScale;
    if (colony.abstractNest) rate = 0;
    if (rate > 0) {
      const crop = A.crop[i];
      if (crop >= rate) {
        A.crop[i] = crop - rate;
        colony.ledger.metabolised += rate;
      } else {
        A.crop[i] = 0;
        colony.ledger.metabolised += crop;
        A.health[i] -= p.starveRate;
        if (A.health[i] <= 0) {
          killAnt(world, i, D_STARVE);
          return false;
        }
      }
    }
    if (A.infection[i] > 0) {
      A.infection[i] += p.diseaseProgress;
      if (A.infection[i] >= 1) {
        killAnt(world, i, D_DISEASE);
        return false;
      }
    }
    return true;
  }
  function surfaceReflexes(world, i, colony) {
    const A = world.ants;
    const s = world.surface;
    const c = (A.y[i] | 0) * s.w + (A.x[i] | 0);
    const state = A.state[i];
    if (s.block[c] & BLOCK_WATER && state !== S_RAFT && state !== S_BRIDGE && state !== S_NUPTIAL) {
      A.state[i] = S_RAFT;
      return;
    }
    if (state === S_SEARCH && A.health[i] < A.maxHealth[i] * WOUNDED_BELOW) {
      A.state[i] = S_RETURN;
      return;
    }
    if (world.weather.temp < COLD_DAMAGE_TEMP - (colony.genome ? colony.genome.coldHardy * COLD_HARDY_DEGREES2 : 0)) {
      A.health[i] -= COLD_DAMAGE;
      if (A.health[i] <= 0) {
        killAnt(world, i, D_COLD);
        return;
      }
    }
    if (!colony.abstractNest && A.crop[i] < HUNGRY_ON_SURFACE && (state === S_SEARCH || state === S_RETURN)) {
      const type = A.loadType[i];
      if (type >= L_DRY && type < L_SUBSTRATE && A.load[i] > 0) {
        const bite = Math.min(SNACK, A.load[i]);
        A.load[i] -= bite;
        A.crop[i] += bite;
        if (A.load[i] <= 0) A.loadType[i] = L_NONE;
      } else if (state === S_SEARCH && colony.stores.dry + colony.stores.wet > HOME_HAS_FOOD) {
        A.state[i] = S_RETURN;
      }
    }
  }
  function nestReflexes(world, i, colony) {
    const A = world.ants;
    const nest = colony.nest;
    const c = (A.y[i] | 0) * nest.w + (A.x[i] | 0);
    const wet = nest.water[c];
    if (wet > NEST_DROWN_DEPTH) {
      A.health[i] -= NEST_DROWN_RATE;
      if (A.health[i] <= 0) {
        killAnt(world, i, D_DROWN);
        return;
      }
    }
    const state = A.state[i];
    if (wet > NEST_FLEE_DEPTH && state !== S_WALK && state !== S_QUEEN) {
      startWalk(world, i, CH_ENTRANCE, S_REST);
      return;
    }
    if (colony.dormant && state === S_REST && A.caste[i] !== QUEEN) {
      startWalk(world, i, CH_HIBERNATE, S_DORMANT);
    } else if (!colony.dormant && state === S_DORMANT) {
      A.state[i] = S_REST;
      A.timer[i] = 1 + Math.floor(rand(world.rng) * 100);
    }
  }
  function nestContact(world, i) {
    const A = world.ants;
    if (A.infection[i] > 0) {
      const colony = A.colony[i];
      anyNeighbour(world, i, 1.5, (j) => {
        if (A.colony[j] !== colony) return false;
        transmit(world, i, j);
        return true;
      });
    }
    groomCheck(world, i);
  }
  function stepAnts(world) {
    const A = world.ants;
    const tick = world.tick;
    const lifecycle = world.flags.lifecycle;
    const surfaceScale = metabolicScale(world.weather.temp);
    const nestScale = metabolicScale(world.colonies[0].nestTemp ?? 16);
    const multiColony = world.colonies.length > 1;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i]) continue;
      const colony = world.colonies[A.colony[i]];
      if (lifecycle) {
        if (!upkeep(world, i, colony, nestScale, surfaceScale)) continue;
      }
      const layer = A.layer[i];
      if (lifecycle && layer === LAYER_SURFACE) {
        surfaceReflexes(world, i, colony);
        if (!A.alive[i]) continue;
        if (multiColony && (tick + i) % CONTACT_PERIOD === 0) contactCheck(world, i);
        if (A.infection[i] > 0 && (tick + i) % CONTACT_PERIOD === 3) groomCheck(world, i);
      } else if (lifecycle && layer === LAYER_NEST && colony.nest) {
        nestReflexes(world, i, colony);
        if (!A.alive[i]) continue;
        if ((tick + i) % NEST_CONTACT_PERIOD === 0 && world.diseasePresent) nestContact(world, i);
      }
      if (layer === LAYER_NEST && A.state[i] !== S_QUEEN) {
        stepNestAnt(world, i);
        continue;
      }
      switch (A.state[i]) {
        case S_SEARCH:
          stepSearch(world, i);
          break;
        case S_RETURN:
          stepReturn(world, i);
          break;
        case S_HOME:
          if (--A.timer[i] <= 0) leaveAbstractHome(world, i);
          break;
        case S_QUEEN:
          stepQueen(world, i);
          break;
        case S_GUARD:
          stepGuard(world, i);
          break;
        case S_SEEK_CORPSE_OUTSIDE:
          stepSeekCorpseOutside(world, i);
          break;
        case S_FIGHT:
          stepFight(world, i);
          break;
        case S_FLEE:
          stepFlee(world, i);
          break;
        case S_DUMP_SOIL:
          stepDump(world, i);
          break;
        case S_ISOLATE:
          stepIsolate(world, i);
          break;
        case S_GROUP_CARRY:
          stepGroupCarry(world, i);
          break;
        case S_TANDEM_LEAD:
          stepTandemLead(world, i);
          break;
        case S_TANDEM_FOLLOW:
          stepTandemFollow(world, i);
          break;
        case S_BRIDGE:
          stepBridge(world, i);
          break;
        case S_RAFT:
          stepRaft(world, i);
          break;
        case S_NUPTIAL:
          stepNuptial(world, i);
          break;
        case S_RAID:
          stepRaid(world, i);
          break;
        case S_WALK:
          A.state[i] = S_RETURN;
          break;
      }
    }
  }

  // src/surface/hazards.js
  var GRACE_DAYS = 8;
  var GARDENER_DAILY_CHANCE = 0.3;
  var GARDENER_JOBS = ["pesticide", "foot", "hose", "mower"];
  var NEAR_HOME_MAX = 0.7;
  var NOTICED_AT = 250;
  var ALARM_ON_KILL = 6;
  var DANGER_ON_KILL = 8;
  var ALARM_FOR_COLONY = 0.08;
  var HUNT_RANGE = 22;
  var ATTACK_DAMAGE = 0.025;
  var SOLDIER_DAMAGE = 3;
  var RETREAT_BELOW = 0.3;
  var RETREAT_SPEED_BONUS = 1.5;
  var POISON_KILL_CHANCE = 6e-3;
  var MOWER_DAMAGE_RADIUS = 7;
  var FOOT_WASH = 0.1;
  var CORPSE_FOOD_PER_SIZE = 2;
  function spawnHazard(world, key, x, y, extra = {}) {
    const t = HAZARD_TYPES[key];
    const p = world.params;
    const isCreature = t.behaviour === "hunter" || t.behaviour === "trap";
    const h = {
      id: world.nextHazardId++,
      key,
      x,
      y,
      h: rand(world.rng) * 2 * Math.PI,
      health: t.health * (isCreature ? p.predatorStrength : 1),
      maxHealth: t.health * (isCreature ? p.predatorStrength : 1),
      born: world.tick,
      until: world.tick + t.life * TICKS_PER_DAY,
      kills: 0,
      infected: 0,
      fought: 0,
      retreating: false,
      targetX: x,
      targetY: y,
      ...extra
    };
    if (t.behaviour === "mower") {
      const horizontal = rand(world.rng) < 0.5;
      const s = world.surface;
      h.h = horizontal ? 0 : Math.PI / 2;
      if (horizontal) {
        h.x = 0;
        h.y = extra.y ?? range(world.rng, 10, s.h - 10);
      } else {
        h.x = extra.x ?? range(world.rng, 10, s.w - 10);
        h.y = 0;
      }
    }
    world.hazards.push(h);
    world.chronicleEvents.push({
      type: "hazardArrived",
      key,
      x: h.x,
      y: h.y,
      id: h.id,
      tick: world.tick
    });
    if (t.behaviour === "stomp") applyStomp(world, h, t);
    if (t.behaviour === "hose") {
      world.surface.hose.push({ x, y, r: t.reach, until: h.until });
    }
    return h;
  }
  function attention(world) {
    const c = world.colonies[0]?.counts;
    return c ? Math.min(1, (c.workers + c.soldiers) / NOTICED_AT) : 1;
  }
  function hazardSpot(world) {
    const s = world.surface;
    const home = world.colonies[0]?.entrances[0];
    for (let k = 0; k < 40; k++) {
      const nearby = home && rand(world.rng) < NEAR_HOME_MAX * attention(world);
      const x = nearby ? home.x + range(world.rng, -55, 55) : range(world.rng, 6, s.w - 6);
      const y = nearby ? home.y + range(world.rng, -55, 55) : range(world.rng, 6, s.h - 6);
      if (x < 4 || y < 4 || x >= s.w - 4 || y >= s.h - 4) continue;
      if (home && Math.hypot(x - home.x, y - home.y) < 14) continue;
      if (!isBlocked(s, x, y, BLOCK_SOLID)) return { x, y };
    }
    return null;
  }
  function gardenerRoutine(world) {
    if (!world.humanGarden || rand(world.rng) >= GARDENER_DAILY_CHANCE) return;
    const spot = hazardSpot(world);
    if (!spot) return;
    const job = GARDENER_JOBS[Math.floor(rand(world.rng) * GARDENER_JOBS.length)];
    spawnHazard(world, job, spot.x, spot.y);
  }
  function dailySpawn2(world) {
    if (world.tick < GRACE_DAYS * TICKS_PER_DAY) return;
    gardenerRoutine(world);
    const season = seasonOf(world.tick);
    const rate = world.params.hazardRate;
    for (const key of HAZARD_KEYS) {
      if (rand(world.rng) < HAZARD_TYPES[key].chance[season] * rate * (0.3 + 0.7 * attention(world))) {
        const spot = hazardSpot(world);
        if (spot) spawnHazard(world, key, spot.x, spot.y);
      }
    }
  }
  function applyStomp(world, h, t) {
    forAntsNear(world, h.x, h.y, t.reach, (j) => {
      killAnt(world, j, D_HUMAN);
      h.kills++;
    });
    for (const c of world.colonies) {
      if (!c.fields) continue;
      washArea(c.fields.food, h.x, h.y, t.reach, FOOT_WASH);
      washArea(c.fields.home, h.x, h.y, t.reach, FOOT_WASH);
    }
    deposit(world.fields.alarm, h.x, h.y, ALARM_ON_KILL * 3);
  }
  function alarmColonyOf(world, ant) {
    const colony = world.colonies[world.ants.colony[ant]];
    colony.alarm = Math.min(1, colony.alarm + ALARM_FOR_COLONY);
    colony.alarmEver = true;
  }
  function resolveContact(world, h, t) {
    const A = world.ants;
    let nearest = -1;
    let nearestD = Infinity;
    let damage = 0;
    forAntsNear(world, h.x, h.y, t.reach, (j) => {
      const dx = A.x[j] - h.x;
      const dy = A.y[j] - h.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < nearestD) {
        nearestD = d2;
        nearest = j;
      }
      const colony = world.colonies[A.colony[j]];
      const brave = A.caste[j] === SOLDIER || A.task[j] === T_GUARD || A.state[j] === S_FIGHT;
      if (brave || rand(world.rng) < colony.species.aggression * 0.5) {
        damage += world.params.antAttack * colony.species.attack * (A.caste[j] === SOLDIER ? SOLDIER_DAMAGE : 1) + ATTACK_DAMAGE;
        h.lastAttacker = A.colony[j];
        A.h[j] = Math.atan2(h.y - A.y[j], h.x - A.x[j]);
      } else if (rand(world.rng) < 0.3) {
        startFlee(world, j, h.x, h.y);
      }
    });
    h.health -= damage;
    if (damage > 0) h.fought += damage;
    return nearest;
  }
  function stepHunter(world, h, t) {
    const A = world.ants;
    const s = world.surface;
    if (world.tick % 25 === h.id % 25) {
      let bestD = Infinity;
      let found = false;
      forAntsNear(world, h.x, h.y, HUNT_RANGE, (j) => {
        const d = (A.x[j] - h.x) ** 2 + (A.y[j] - h.y) ** 2;
        if (d < bestD) {
          bestD = d;
          h.targetX = A.x[j];
          h.targetY = A.y[j];
          found = true;
        }
      });
      if (!found) {
        h.targetX = h.x + range(world.rng, -30, 30);
        h.targetY = h.y + range(world.rng, -30, 30);
      }
    }
    const speed = t.speed * (h.retreating ? RETREAT_SPEED_BONUS : 1);
    const a = h.retreating ? h.h : Math.atan2(h.targetY - h.y, h.targetX - h.x);
    const nx = h.x + Math.cos(a) * speed;
    const ny = h.y + Math.sin(a) * speed;
    if (!isBlocked(s, nx, ny, BLOCK_SOLID)) {
      h.x = nx;
      h.y = ny;
      h.h = a;
    } else {
      h.h = a + (rand(world.rng) - 0.5) * 3;
      h.targetX = h.x + Math.cos(h.h) * 15;
      h.targetY = h.y + Math.sin(h.h) * 15;
    }
    if (h.retreating) return;
    const nearest = resolveContact(world, h, t);
    if (h.health < h.maxHealth * RETREAT_BELOW) {
      h.retreating = true;
      h.h = rand(world.rng) * 2 * Math.PI;
      h.until = Math.min(h.until, world.tick + 80);
      h.drivenOff = true;
      return;
    }
    if (nearest >= 0 && world.tick % Math.ceil(t.killPeriod / world.params.predatorStrength) === 0) {
      deposit(world.fields.alarm, A.x[nearest], A.y[nearest], ALARM_ON_KILL);
      deposit(world.fields.danger, A.x[nearest], A.y[nearest], DANGER_ON_KILL);
      alarmColonyOf(world, nearest);
      killAnt(world, nearest, D_PREDATOR);
      h.kills++;
    }
  }
  function stepTrap(world, h, t) {
    const A = world.ants;
    const nearest = resolveContact(world, h, t);
    if (h.health <= 0) return;
    if (nearest >= 0 && world.tick % t.killPeriod === 0) {
      deposit(world.fields.danger, A.x[nearest], A.y[nearest], DANGER_ON_KILL);
      killAnt(world, nearest, D_PREDATOR);
      h.kills++;
    }
  }
  function stepSwoop(world, h, t) {
    const A = world.ants;
    if (world.tick % t.killPeriod !== 0) return;
    let target = -1;
    forAntsNear(world, h.x, h.y, t.reach, (j) => {
      if (target < 0) target = j;
    });
    if (target >= 0) {
      deposit(world.fields.alarm, A.x[target], A.y[target], ALARM_ON_KILL);
      alarmColonyOf(world, target);
      killAnt(world, target, D_PREDATOR);
      h.kills++;
    }
  }
  function stepInfest(world, h, t) {
    const A = world.ants;
    if (t.speed) {
      h.h += (rand(world.rng) - 0.5) * 0.8;
      const nx = h.x + cosOf(h.h) * t.speed;
      const ny = h.y + sinOf(h.h) * t.speed;
      if (!isBlocked(world.surface, nx, ny, BLOCK_SOLID)) {
        h.x = nx;
        h.y = ny;
      } else {
        h.h += Math.PI;
      }
    }
    if (world.tick % 10 !== 0) return;
    forAntsNear(world, h.x, h.y, t.reach, (j) => {
      const colony = world.colonies[A.colony[j]];
      const resist = colony.genome ? colony.genome.resistance : 1;
      if (rand(world.rng) < 0.25) {
        A.infection[j] = Math.min(0.98, A.infection[j] + t.infect / resist);
        h.infected++;
        world.diseasePresent = true;
      }
    });
  }
  function stepPoison(world, h, t) {
    forAntsNear(world, h.x, h.y, t.reach, (j) => {
      if (rand(world.rng) < POISON_KILL_CHANCE) {
        killAnt(world, j, D_PESTICIDE);
        h.kills++;
      }
    });
    if (world.tick % 40 === 0) deposit(world.fields.danger, h.x, h.y, DANGER_ON_KILL);
  }
  function stepMower(world, h, t) {
    const s = world.surface;
    h.x += Math.cos(h.h) * t.speed;
    h.y += Math.sin(h.h) * t.speed;
    forAntsNear(world, h.x, h.y, MOWER_DAMAGE_RADIUS, (j) => {
      killAnt(world, j, D_HUMAN);
      h.kills++;
    });
    if (world.tick % 4 === 0) {
      for (const c of world.colonies) {
        if (!c.fields) continue;
        washArea(c.fields.food, h.x, h.y, MOWER_DAMAGE_RADIUS, 0.2);
        washArea(c.fields.home, h.x, h.y, MOWER_DAMAGE_RADIUS, 0.2);
      }
    }
    if (h.x < -5 || h.y < -5 || h.x > s.w + 5 || h.y > s.h + 5) h.until = world.tick;
  }
  function endHazard(world, h, t, k) {
    const killed = h.health <= 0;
    world.chronicleEvents.push({
      type: "hazardEnded",
      key: h.key,
      x: h.x,
      y: h.y,
      kills: h.kills,
      infected: h.infected,
      killed,
      drivenOff: !!h.drivenOff,
      id: h.id,
      colony: h.lastAttacker,
      tick: world.tick
    });
    if (killed && (t.behaviour === "hunter" || t.behaviour === "trap")) {
      const food2 = t.size * CORPSE_FOOD_PER_SIZE;
      if (!isBlocked(world.surface, h.x, h.y, BLOCK_SOLID))
        addResource(world, "insect", h.x, h.y, food2);
    }
    world.hazards.splice(k, 1);
  }
  function stepHazards(world) {
    if (world.tick % TICKS_PER_DAY === 3) dailySpawn2(world);
    for (let k = world.hazards.length - 1; k >= 0; k--) {
      const h = world.hazards[k];
      const t = HAZARD_TYPES[h.key];
      switch (t.behaviour) {
        case "hunter":
          stepHunter(world, h, t);
          break;
        case "trap":
          stepTrap(world, h, t);
          break;
        case "swoop":
          stepSwoop(world, h, t);
          break;
        case "infest":
        case "patch":
          stepInfest(world, h, t);
          break;
        case "poison":
          stepPoison(world, h, t);
          break;
        case "mower":
          stepMower(world, h, t);
          break;
        default:
          break;
      }
      if (h.health <= 0 || world.tick >= h.until) endHazard(world, h, t, k);
    }
  }

  // src/sim/step.js
  var NAV_REBUILD_PERIOD = 6;
  function stepNestFields(world, nest) {
    const f = nest.fields;
    for (const name in f) {
      const field = f[name];
      if (world.tick % field.interval !== 0) continue;
      const r = rateOf(name === "alarm" || name === "death" ? name : name, world.params);
      stepField(field, {
        diff: r.diff * field.interval,
        evap: Math.min(1, r.evap * field.interval),
        block: nest.surfaceBlock,
        blockMask: 1
      });
    }
  }
  function stepWorld(world) {
    world.tick++;
    applyCommands(world);
    const flags = world.flags;
    const player = world.colonies[0];
    if (flags.weather) stepWeather(world);
    if (world.cache.resDirty) refreshResourceGrid(world);
    if (world.tick % PHEROMONE_INTERVAL === 0) stepSurfaceFields(world);
    buildSpatial(world);
    if (flags.lifecycle && world.tick % NEED_INTERVAL === 0) {
      stepColonyNeeds(world);
      if (flags.rivals)
        for (let k = 1; k < world.colonies.length; k++) stepRival(world, world.colonies[k]);
    }
    if (flags.lifecycle && player.nest) {
      const nest = player.nest;
      if (nest.dirty && (world.tick % NAV_REBUILD_PERIOD === 0 || !world.cache.nav))
        rebuildNav(world, nest);
      stepNestFields(world, nest);
    }
    stepAnts(world);
    if (flags.lifecycle) {
      stepBrood(world);
      if (player.nest) {
        stepClimate(world, player);
        stepDoors(world, player);
        stepFlood(world, player);
        dailyNest(world, player);
      }
    }
    stepCarriedResources(world);
    if (flags.ecology) stepEcology(world);
    stepResources(world);
    if (flags.hazards) stepHazards(world);
    if (flags.lifecycle && world.tick % TICKS_PER_DAY === 0) {
      updateCounts(world);
      sampleDay(world);
    }
    if (flags.chronicle) {
      stepCampaign(world);
      stepChronicle(world);
    } else {
      world.chronicleEvents.length = 0;
    }
  }

  // src/player/campaign.js
  var CHECK_PERIOD = 120;
  var LOW_NEST_ELEVATION_DROP = 0.12;
  var LOW_NEST_RADIUS = 24;
  var SPILLS = 6;
  function createScenarioWorld(id, seed = 1) {
    const sc = scenarioById(id);
    if (!sc) throw new Error(`No scenario called ${id}`);
    const setup = sc.setup;
    const world = createWorld({
      seed,
      mode: "campaign",
      start: setup.start,
      workers: setup.workers,
      rivals: setup.rivalSpecies ? 0 : setup.rivals,
      params: setup.params
    });
    world.scenario = { id, status: "playing", startTick: 0 };
    world.rules = { placedFood: false };
    const home = world.colonies[0].entrances[0];
    if (setup.rivalSpecies) {
      const s = world.surface;
      let site = null;
      for (let k = 0; k < 60 && !site; k++) {
        const a = rand(world.rng) * 2 * Math.PI;
        const x = Math.round(home.x + Math.cos(a) * setup.rivalDistance);
        const y = Math.round(home.y + Math.sin(a) * setup.rivalDistance);
        if (x > 8 && y > 8 && x < s.w - 8 && y < s.h - 8 && !s.block[y * s.w + x]) site = { x, y };
      }
      world.flags.rivals = true;
      const rival = addRivalColony(
        world,
        setup.rivalSpecies,
        site ?? { x: 20, y: 20 },
        setup.rivalWorkers,
        setup.rivalWorkers
      );
      if (setup.raidsFrom !== void 0) rival.raidsFrom = setup.raidsFrom;
    }
    if (setup.lowNest) {
      const s = world.surface;
      for (let y = 0; y < s.h; y++) {
        for (let x = 0; x < s.w; x++) {
          if (Math.hypot(x - home.x, y - home.y) < LOW_NEST_RADIUS)
            s.elevation[y * s.w + x] -= LOW_NEST_ELEVATION_DROP;
        }
      }
    }
    if (setup.humanGarden) {
      world.humanGarden = true;
      for (let k = 0; k < SPILLS; k++) {
        const x = 12 + rand(world.rng) * (world.surface.w - 24);
        const y = 12 + rand(world.rng) * (world.surface.h - 24);
        if (!world.surface.block[(y | 0) * world.surface.w + (x | 0)])
          addResource(world, "scraps", x, y, 60);
      }
    }
    if (setup.startDay) {
      world.flags.hazards = false;
      const ticks = setup.startDay * TICKS_PER_DAY;
      for (let t = 0; t < ticks; t++) stepWorld(world);
      world.flags.hazards = true;
      world.chronicleEvents.length = 0;
    }
    if (setup.larder !== void 0) {
      const colony = world.colonies[0];
      const excess = Math.max(0, colony.stores.dry - setup.larder);
      colony.stores.dry -= excess;
      colony.ledger.lost += excess;
    }
    updateCounts(world);
    return world;
  }
  function checkScenario(world) {
    const s = world.scenario;
    if (!s || s.status !== "playing") return;
    const sc = scenarioById(s.id);
    if (!sc) return;
    const outcome = scenarioOutcome(sc, world);
    if (!outcome) return;
    s.status = outcome;
    s.endTick = world.tick;
    world.chronicleEvents.push({
      type: "scenarioEnd",
      won: outcome === "won",
      id: s.id,
      tick: world.tick
    });
  }
  function checkAchievements(world) {
    world.achievements = world.achievements ?? {};
    for (const a of ACHIEVEMENTS) {
      if (world.achievements[a.id]) continue;
      if (a.check(world)) {
        world.achievements[a.id] = world.tick;
        world.chronicleEvents.push({
          type: "achievement",
          id: a.id,
          title: a.title,
          tick: world.tick
        });
      }
    }
  }
  function checkDiscoveries(world) {
    const colony = world.colonies[0];
    if (!colony.nest) return;
    world.discoveries = world.discoveries ?? {};
    for (const d of DISCOVERIES) {
      if (world.discoveries[d.id] || !d.check(world)) continue;
      world.discoveries[d.id] = world.tick;
      world.chronicleEvents.push({
        type: "discovery",
        id: d.id,
        title: d.title,
        text: d.text,
        tick: world.tick
      });
    }
  }
  function stepCampaign(world) {
    if (world.tick % CHECK_PERIOD !== 0) return;
    checkDiscoveries(world);
    checkAchievements(world);
    checkScenario(world);
  }

  // src/render/antdraw.js
  var LOAD_COLOURS = {
    [L_DRY]: "#d9b36a",
    [L_WET]: "#e7cc5a",
    [L_SUBSTRATE]: "#77a250",
    [L_SOIL]: "#6d5033",
    [L_WASTE]: "#3b342a",
    [L_CORPSE]: "#1c1610",
    [L_BROOD]: "#f3ecd8"
  };
  var CONTACT_SHOW_TICKS = 16;
  var LOD_DOT = 1.8;
  var LOD_BODY = 5;
  function detailAnt(ctx, A, i, scale, base, tick) {
    const size = A.size[i];
    const s = scale * 0.32 * size;
    const caste = A.caste[i];
    const state = A.state[i];
    const moving = state !== S_REST && state !== S_DORMANT && state !== S_BRIDGE;
    const phase = moving ? tick * (state === S_FLEE ? 1.1 : 0.7) + i : i * 3;
    if (state === S_FIGHT) ctx.translate(Math.sin(tick * 0.9 + i) * s * 0.4, 0);
    const queen = caste === QUEEN || caste === GYNE;
    const headR = s * (caste === SOLDIER ? 0.85 : 0.6);
    const thoraxL = s * 0.7;
    const gasterR = s * (queen ? 1.55 : caste === MALE ? 0.65 : 0.95);
    ctx.fillStyle = "rgba(10,6,2,0.28)";
    ctx.beginPath();
    ctx.ellipse(s * 0.12, s * 0.24, s * 2.2, s * 0.9, 0, 0, 6.3);
    ctx.fill();
    ctx.strokeStyle = base;
    ctx.lineWidth = Math.max(0.5, s * 0.14);
    ctx.lineCap = "round";
    for (let k = 0; k < 3; k++) {
      const hipX = s * (0.5 - k * 0.5);
      const tripod = k % 2 === 0 ? 1 : -1;
      const swing = Math.sin(phase) * tripod * s * 0.45;
      for (const side of [-1, 1]) {
        const sway = swing * side;
        const kneeX = hipX + (0.25 - k * 0.25) * s + sway * 0.6;
        const kneeY = side * s * 0.95;
        const footX = hipX + (0.65 - k * 0.65) * s + sway;
        const footY = side * s * 1.75;
        ctx.beginPath();
        ctx.moveTo(hipX, side * s * 0.12);
        ctx.lineTo(kneeX, kneeY);
        ctx.lineTo(footX, footY);
        ctx.stroke();
      }
    }
    const gasterX = -thoraxL - gasterR * 0.9;
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.ellipse(gasterX, 0, gasterR * 1.15, gasterR * 0.85, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = shade(base, 1.9);
    ctx.beginPath();
    ctx.ellipse(gasterX + gasterR * 0.15, -gasterR * 0.25, gasterR * 0.55, gasterR * 0.3, 0, 0, 6.3);
    ctx.fill();
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.ellipse(-thoraxL * 0.72, 0, s * 0.22, s * 0.2, 0, 0, 6.3);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, 0, thoraxL, s * 0.42, 0, 0, 6.3);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(thoraxL + headR * 0.6, 0, headR, headR * 0.82, 0, 0, 6.3);
    ctx.fill();
    if (caste === GYNE || caste === MALE) {
      ctx.fillStyle = "rgba(235,235,225,0.32)";
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(-s * 0.7, side * s * 0.6, s * 2.2, s * 0.6, side * 0.25, 0, 6.3);
        ctx.fill();
      }
    }
    const touching = tick - A.contactTick[i] < CONTACT_SHOW_TICKS;
    const flick = Math.sin(tick * (touching ? 1.4 : 0.31) + i * 1.7) * s * (touching ? 0.55 : 0.3);
    const hx = thoraxL + headR * 1.3;
    ctx.lineWidth = Math.max(0.4, s * 0.09);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hx - headR * 0.3, side * headR * 0.45);
      ctx.lineTo(hx + s * 0.35, side * (s * 0.7 + (side > 0 ? flick : -flick)));
      ctx.lineTo(hx + s * 1, side * (s * 0.5 + (side > 0 ? flick : -flick) * 0.5));
      ctx.stroke();
    }
    if (state === S_FIGHT) {
      ctx.strokeStyle = base;
      ctx.lineWidth = Math.max(0.6, s * 0.16);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(hx, side * headR * 0.4);
        ctx.lineTo(hx + s * 0.8, side * s * (0.55 + 0.25 * Math.sin(tick * 1.1 + i)));
        ctx.stroke();
      }
    }
    if (touching) {
      ctx.fillStyle = "rgba(245,230,180,0.75)";
      ctx.beginPath();
      ctx.arc(hx + s * 0.75, 0, Math.max(0.5, s * 0.13), 0, 6.3);
      ctx.fill();
    }
    const type = A.loadType[i];
    if (type !== L_NONE) {
      const colour = LOAD_COLOURS[type] ?? "#e7cc5a";
      const r = s * (type === L_CORPSE ? 0.8 : 0.62);
      ctx.fillStyle = colour;
      ctx.beginPath();
      ctx.ellipse(hx + s * 0.55, 0, r, r * 0.8, 0, 0, 6.3);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }
    if (state === S_DIG || state === S_NURSE) {
      const bob = Math.sin(tick * 0.5 + i) * s * 0.25;
      ctx.fillStyle = "rgba(190,160,110,0.55)";
      ctx.beginPath();
      ctx.arc(hx + s * 0.6 + bob, 0, s * 0.18, 0, 6.3);
      ctx.fill();
    }
  }
  var shadeCache = /* @__PURE__ */ new Map();
  function shade(hex, k) {
    const key = hex + k;
    let c = shadeCache.get(key);
    if (c) return c;
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, (n >> 16 & 255) * k + 12);
    const g = Math.min(255, (n >> 8 & 255) * k + 10);
    const b = Math.min(255, (n & 255) * k + 8);
    c = `rgb(${r | 0},${g | 0},${b | 0})`;
    shadeCache.set(key, c);
    return c;
  }
  function bodyAnt(ctx, A, i, scale, base) {
    const s = scale * 0.32 * A.size[i];
    const q = A.caste[i] === QUEEN || A.caste[i] === GYNE;
    ctx.fillStyle = base;
    ctx.beginPath();
    ctx.ellipse(-s * 1.2, 0, s * (q ? 1.5 : 0.95), s * (q ? 1 : 0.65), 0, 0, 6.3);
    ctx.ellipse(0, 0, s * 0.6, s * 0.35, 0, 0, 6.3);
    ctx.ellipse(s * 0.9, 0, s * 0.5, s * 0.42, 0, 0, 6.3);
    ctx.fill();
    const type = A.loadType[i];
    if (type !== L_NONE) {
      ctx.fillStyle = LOAD_COLOURS[type] ?? "#e7cc5a";
      ctx.beginPath();
      ctx.arc(s * 1.5, 0, s * 0.6, 0, 6.3);
      ctx.fill();
    }
  }
  function drawAnt(ctx, A, i, px, py, zoom, base, tick) {
    if (zoom >= LOD_BODY) {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(A.h[i]);
      detailAnt(ctx, A, i, zoom, base, tick);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(A.h[i]);
      bodyAnt(ctx, A, i, zoom, base);
      ctx.restore();
    }
  }

  // src/render/antlayer.js
  var MAX_DETAILED = 700;
  var MAX_BODIES = 3e3;
  var MAX_DASHES = 8e3;
  var LADEN_COLOUR = "#e8c56a";
  var FIGHT_COLOUR = "#e0523a";
  var QUEEN_RING = "rgba(255,220,130,0.55)";
  var buckets = {
    capacity: 0,
    normal: [],
    laden: null,
    fight: null,
    ladenCount: 0,
    fightCount: 0
  };
  function ensureBuckets(n, colonies) {
    if (buckets.capacity < n) {
      buckets.capacity = n;
      buckets.laden = new Int32Array(n);
      buckets.fight = new Int32Array(n);
      buckets.normal = [];
    }
    while (buckets.normal.length < colonies) buckets.normal.push(new Int32Array(buckets.capacity));
  }
  function colonyColour(world, id) {
    const colony = world.colonies[id];
    return colony ? SPECIES[colony.speciesId]?.colour ?? "#2a1a12" : "#2a1a12";
  }
  function drawAntLayer(ctx, world, layer, view, tick, selected) {
    const A = world.ants;
    const { z, ox, oy, w, h } = view;
    const colonies = world.colonies.length;
    ensureBuckets(A.capacity, colonies);
    const counts = new Int32Array(colonies);
    let ladenCount = 0;
    let fightCount = 0;
    let visible = 0;
    const margin = 4 * z;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== layer) continue;
      const sx = A.x[i] * z + ox;
      const sy = A.y[i] * z + oy;
      if (sx < -margin || sy < -margin || sx > w + margin || sy > h + margin) continue;
      visible++;
      const state = A.state[i];
      if (state === S_FIGHT || state === S_RAID) buckets.fight[fightCount++] = i;
      else if (A.loadType[i] !== L_NONE) buckets.laden[ladenCount++] = i;
      else buckets.normal[A.colony[i]][counts[A.colony[i]]++] = i;
    }
    const az = z * (view.antScale ?? 1);
    const useDetail = z >= LOD_BODY && visible <= MAX_DETAILED;
    const useBody = !useDetail && z >= LOD_DOT && visible <= MAX_BODIES;
    if (useDetail) {
      for (let c = 0; c < colonies; c++) {
        const base = colonyColour(world, c);
        const list = buckets.normal[c];
        for (let k = 0; k < counts[c]; k++) {
          const i = list[k];
          drawAnt(ctx, A, i, A.x[i] * z + ox, A.y[i] * z + oy, az, base, tick);
        }
      }
      for (let k = 0; k < ladenCount; k++) {
        const i = buckets.laden[k];
        drawAnt(
          ctx,
          A,
          i,
          A.x[i] * z + ox,
          A.y[i] * z + oy,
          az,
          colonyColour(world, A.colony[i]),
          tick
        );
      }
      for (let k = 0; k < fightCount; k++) {
        const i = buckets.fight[k];
        drawAnt(
          ctx,
          A,
          i,
          A.x[i] * z + ox,
          A.y[i] * z + oy,
          az,
          colonyColour(world, A.colony[i]),
          tick
        );
      }
    } else if (useBody) {
      const body = az * 0.32;
      const drawGroup = (list, n, colour) => {
        if (!n) return;
        ctx.fillStyle = colour;
        ctx.beginPath();
        for (let k = 0; k < n; k++) {
          const i = list[k];
          const px = A.x[i] * z + ox;
          const py = A.y[i] * z + oy;
          const s = body * A.size[i];
          const c = Math.cos(A.h[i]);
          const d = Math.sin(A.h[i]);
          ctx.moveTo(px - c * s * 1.2 + s * 0.9, py - d * s * 1.2);
          ctx.ellipse(px - c * s * 1.2, py - d * s * 1.2, s * 0.9, s * 0.62, A.h[i], 0, 6.3);
          ctx.moveTo(px + c * s * 0.9 + s * 0.5, py + d * s * 0.9);
          ctx.ellipse(px + c * s * 0.9, py + d * s * 0.9, s * 0.52, s * 0.42, A.h[i], 0, 6.3);
          ctx.moveTo(px + s * 0.6, py);
          ctx.ellipse(px, py, s * 0.6, s * 0.34, A.h[i], 0, 6.3);
        }
        ctx.fill();
      };
      for (let c = 0; c < colonies; c++)
        drawGroup(buckets.normal[c], counts[c], colonyColour(world, c));
      drawGroup(buckets.laden, ladenCount, LADEN_COLOUR);
      drawGroup(buckets.fight, fightCount, FIGHT_COLOUR);
    } else {
      const crowded = visible > MAX_DASHES;
      const dot = Math.max(1, z * 0.6);
      const len = Math.max(1, z * 0.9);
      const width = Math.max(1, z * 0.5);
      const stroke = (list, n, colour) => {
        if (!n) return;
        if (crowded) {
          ctx.fillStyle = colour;
          for (let k = 0; k < n; k++) {
            const i = list[k];
            ctx.fillRect(A.x[i] * z + ox, A.y[i] * z + oy, dot, dot);
          }
          return;
        }
        ctx.strokeStyle = colour;
        ctx.lineWidth = width;
        ctx.beginPath();
        for (let k = 0; k < n; k++) {
          const i = list[k];
          const px = A.x[i] * z + ox;
          const py = A.y[i] * z + oy;
          ctx.moveTo(px, py);
          ctx.lineTo(px + Math.cos(A.h[i]) * len, py + Math.sin(A.h[i]) * len);
        }
        ctx.stroke();
      };
      for (let c = 0; c < colonies; c++) stroke(buckets.normal[c], counts[c], colonyColour(world, c));
      stroke(buckets.laden, ladenCount, LADEN_COLOUR);
      stroke(buckets.fight, fightCount, FIGHT_COLOUR);
    }
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== layer) continue;
      if (A.caste[i] === QUEEN || A.state[i] === S_NUPTIAL) {
        const px = A.x[i] * z + ox;
        const py = A.y[i] * z + oy;
        if (!useDetail && !useBody) {
          ctx.fillStyle = "#2a1a12";
          ctx.fillRect(px - z, py - z, z * 2, z * 2);
        }
        ctx.strokeStyle = QUEEN_RING;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(5, z * 1.6), 0, 6.3);
        ctx.stroke();
      }
    }
    if (selected >= 0 && A.alive[selected] && A.layer[selected] === layer) {
      const px = A.x[selected] * z + ox;
      const py = A.y[selected] * z + oy;
      ctx.strokeStyle = "#fff4c4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(7, z * 1.4), 0, 6.3);
      ctx.stroke();
    }
    return visible;
  }

  // src/render/heatmap.js
  var PAINT_COLOUR = [140, 255, 200];
  var REPEL_COLOUR = [190, 120, 255];
  var HEATMAPS = {
    none: { label: "Off" },
    food: {
      label: "Food trail",
      ramp: [255, 190, 60],
      read: (w) => w.colonies[0].fields.food.a,
      max: 18
    },
    home: {
      label: "Home trail",
      ramp: [90, 170, 255],
      read: (w) => w.colonies[0].fields.home.a,
      max: 18
    },
    alarm: { label: "Alarm", ramp: [255, 70, 50], read: (w) => w.fields.alarm.a, max: 14 },
    recruit: {
      label: "Recruitment",
      ramp: [255, 120, 220],
      read: (w) => w.colonies[0].fields.recruit.a,
      max: 14
    },
    danger: { label: "Danger", ramp: [210, 60, 160], read: (w) => w.fields.danger.a, max: 14 },
    death: { label: "Death scent", ramp: [180, 200, 150], read: (w) => w.fields.death.a, max: 14 },
    territory: {
      label: "Territory",
      ramp: [120, 240, 170],
      read: (w) => w.colonies[0].fields.identity.a,
      max: 6
    },
    brush: { label: "Your brush", ramp: PAINT_COLOUR, read: (w) => w.fields.attract.a, max: 12 },
    traffic: { label: "Ant traffic", ramp: [255, 245, 170], traffic: true, max: 6 },
    foodmap: { label: "Food on the ground", ramp: [120, 220, 80], foodmap: true, max: 40 },
    height: {
      label: "Ground height",
      ramp: [215, 195, 255],
      read: (w) => w.surface.elevation,
      max: 0.75
    }
  };
  var NEST_HEATMAPS = {
    none: { label: "Off" },
    temperature: {
      label: "Temperature",
      nest: "temp",
      low: [50, 90, 220],
      high: [240, 80, 50],
      min: 0,
      max: 32
    },
    humidity: {
      label: "Humidity",
      nest: "hum",
      low: [190, 150, 90],
      high: [60, 150, 240],
      min: 0,
      max: 1
    },
    moisture: {
      label: "Soil moisture",
      nest: "moist",
      low: [170, 130, 80],
      high: [40, 110, 210],
      min: 0,
      max: 1
    },
    traffic: {
      label: "Traffic",
      nest: "traffic",
      low: [40, 30, 20],
      high: [255, 240, 150],
      min: 0,
      max: 60
    },
    queen: { label: "Queen scent", field: "queen", ramp: [250, 230, 120], max: 14 },
    brood: { label: "Brood scent", field: "brood", ramp: [250, 180, 170], max: 14 }
  };
  var TRAIL_MAX_ALPHA = 105;
  var BRUSH_SHOWN_FROM = 0.2;
  var BRUSH_BASE_ALPHA = 18;
  var BRUSH_ALPHA_PER_UNIT = 14;
  var BRUSH_MAX_ALPHA = 120;
  function makeOverlay(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    return { canvas, ctx, img: ctx.createImageData(w, h) };
  }
  function paintSurfaceHeatmap(overlay, world, name) {
    const def = HEATMAPS[name];
    const px = overlay.img.data;
    const s = world.surface;
    const n = s.w * s.h;
    px.fill(0);
    if (!def || name === "none") {
      overlay.ctx.putImageData(overlay.img, 0, 0);
      return;
    }
    let data = null;
    if (def.traffic) {
      data = new Float32Array(n);
      const A = world.ants;
      for (let i = 0; i < A.top; i++) {
        if (A.alive[i] && A.layer[i] === 0 && A.colony[i] === 0)
          data[(A.y[i] | 0) * s.w + (A.x[i] | 0)] += 1;
      }
    } else if (def.foodmap) {
      data = new Float32Array(n);
      for (const r2 of world.resources) {
        const reach = r2.radius + 4;
        for (let y = Math.max(0, Math.floor(r2.y - reach)); y <= Math.min(s.h - 1, r2.y + reach); y++) {
          for (let x = Math.max(0, Math.floor(r2.x - reach)); x <= Math.min(s.w - 1, r2.x + reach); x++) {
            data[y * s.w + x] += r2.amount;
          }
        }
      }
    } else {
      data = def.read(world);
    }
    const [r, g, b] = def.ramp;
    const k = 255 / def.max;
    for (let i = 0; i < n; i++) {
      const v = data[i];
      if (v <= 0.02) continue;
      const j = i * 4;
      px[j] = r;
      px[j + 1] = g;
      px[j + 2] = b;
      const a = 30 + v * k;
      px[j + 3] = a > 215 ? 215 : a;
    }
    overlay.ctx.putImageData(overlay.img, 0, 0);
  }
  function brushPixel(px, j, colour, v) {
    px[j] = colour[0];
    px[j + 1] = colour[1];
    px[j + 2] = colour[2];
    const a = BRUSH_BASE_ALPHA + v * BRUSH_ALPHA_PER_UNIT;
    px[j + 3] = a > BRUSH_MAX_ALPHA ? BRUSH_MAX_ALPHA : a;
  }
  function paintGroundOverlay(overlay, world) {
    const px = overlay.img.data;
    const s = world.surface;
    const food2 = world.colonies[0].fields.food.a;
    const paint2 = world.fields.attract.a;
    const repel = world.fields.repel.a;
    const n = s.w * s.h;
    for (let i = 0; i < n; i++) {
      const j = i * 4;
      if (s.water[i] > 0) {
        const bridged = s.bridge[i] !== -1;
        px[j] = bridged ? 120 : 74;
        px[j + 1] = bridged ? 100 : 118;
        px[j + 2] = bridged ? 70 : 150;
        px[j + 3] = bridged ? 180 : 190;
      } else if (s.mound[i] > 0) {
        const m = s.mound[i];
        px[j] = 96;
        px[j + 1] = 70;
        px[j + 2] = 44;
        px[j + 3] = Math.min(230, 70 + m * 18);
      } else if (repel[i] > BRUSH_SHOWN_FROM) {
        brushPixel(px, j, REPEL_COLOUR, repel[i]);
      } else if (paint2[i] > BRUSH_SHOWN_FROM) {
        brushPixel(px, j, PAINT_COLOUR, paint2[i]);
      } else {
        const f = food2[i];
        if (f > 0.15) {
          px[j] = 235;
          px[j + 1] = 200;
          px[j + 2] = 130;
          const a = 12 + f * 7;
          px[j + 3] = a > TRAIL_MAX_ALPHA ? TRAIL_MAX_ALPHA : a;
        } else {
          px[j + 3] = 0;
        }
      }
    }
    overlay.ctx.putImageData(overlay.img, 0, 0);
  }
  function paintNestHeatmap(overlay, nest, name) {
    const def = NEST_HEATMAPS[name];
    const px = overlay.img.data;
    px.fill(0);
    if (!def || name === "none") {
      overlay.ctx.putImageData(overlay.img, 0, 0);
      return;
    }
    const n = nest.w * nest.h;
    if (def.field) {
      const data = nest.fields[def.field].a;
      const [r, g, b] = def.ramp;
      for (let i = 0; i < n; i++) {
        const v = data[i];
        if (v <= 0.02) continue;
        const j = i * 4;
        px[j] = r;
        px[j + 1] = g;
        px[j + 2] = b;
        px[j + 3] = Math.min(230, 40 + v / def.max * 255);
      }
    } else {
      const data = nest[def.nest];
      for (let i = 0; i < n; i++) {
        const t = Math.max(0, Math.min(1, (data[i] - def.min) / (def.max - def.min)));
        const j = i * 4;
        px[j] = def.low[0] + (def.high[0] - def.low[0]) * t;
        px[j + 1] = def.low[1] + (def.high[1] - def.low[1]) * t;
        px[j + 2] = def.low[2] + (def.high[2] - def.low[2]) * t;
        px[j + 3] = nest.soil[i] === 0 ? 210 : 110;
      }
    }
    overlay.ctx.putImageData(overlay.img, 0, 0);
  }

  // src/render/lighting.js
  var STEADY_FROM_DAYS_PER_S = 0.15;
  var STEADY_FULL_DAYS_PER_S = 0.5;
  var STEADY_LIGHT = 1;
  var BLEND_EASE = 0.06;
  var BLEND_SNAP = 1e-3;
  var WEATHER_FOLLOW_HIDDEN = 0.01;
  function targetBlend(mode, daysPerSecond) {
    if (mode === "off") return 1;
    if (mode === "full") return 0;
    const f = (daysPerSecond - STEADY_FROM_DAYS_PER_S) / (STEADY_FULL_DAYS_PER_S - STEADY_FROM_DAYS_PER_S);
    return Math.min(1, Math.max(0, f));
  }
  function lightAt(tick, blend) {
    const actual = daylight(tick);
    return actual + (STEADY_LIGHT - actual) * blend;
  }
  function shownWeather(shown, actual, blend) {
    const follow = 1 + (WEATHER_FOLLOW_HIDDEN - 1) * blend;
    return shown + (actual - shown) * follow;
  }
  function easeBlend(blend, target) {
    return Math.abs(target - blend) < BLEND_SNAP ? target : blend + (target - blend) * BLEND_EASE;
  }

  // src/render/sprites.js
  function legs(ctx, count, len, thickness, phase, colour) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    for (let k = 0; k < count; k++) {
      const t = (k / (count - 1) - 0.5) * 1.6;
      for (const side of [-1, 1]) {
        const swing = Math.sin(phase + k * 2) * len * 0.12;
        ctx.beginPath();
        ctx.moveTo(t * len * 0.3, side * len * 0.12);
        ctx.quadraticCurveTo(
          t * len * 0.6 + swing,
          side * len * 0.65,
          t * len * 0.95 + swing,
          side * len
        );
        ctx.stroke();
      }
    }
  }
  var SPRITE_DETAIL_ZOOM = 4;
  var rng = (a, b) => {
    const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
  var FAR_COLOURS = {
    seed: "#c49c60",
    sugar: "#f4f0e6",
    insect: "#3a3022",
    fruit: "#b23d33",
    nectar: "#f3c7da",
    honeydew: "#a8c868",
    substrate: "#7a9a46",
    scraps: "#e0cc9c"
  };
  function drawResource(ctx, r, zoom, tick) {
    const size = r.radius * zoom;
    const load = Math.min(1, r.amount / Math.max(1, r.max));
    if (zoom < SPRITE_DETAIL_ZOOM) {
      ctx.fillStyle = FAR_COLOURS[r.kind] ?? "#c49c60";
      ctx.beginPath();
      ctx.arc(r.x * zoom, r.y * zoom, Math.max(1.5, size * (0.5 + 0.5 * load)), 0, 6.3);
      ctx.fill();
      return;
    }
    ctx.save();
    ctx.translate(r.x * zoom, r.y * zoom);
    ctx.fillStyle = "rgba(20,12,4,0.22)";
    ctx.beginPath();
    ctx.ellipse(size * 0.05, size * 0.1, size * 1.1, size * 0.95, 0, 0, 6.3);
    ctx.fill();
    switch (r.kind) {
      case "seed": {
        const count = Math.round(4 + load * 26);
        for (let k = 0; k < count; k++) {
          const a = rng(k, r.id) * 6.28;
          const d = rng(k + 9, r.id) * size;
          ctx.fillStyle = k % 3 ? "#cda568" : "#a4793f";
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.42, zoom * 0.25, a, 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case "insect": {
        ctx.rotate(r.id);
        legs(ctx, 3, size * 1.05, Math.max(0.6, zoom * 0.1), 0, "#1f1a12");
        ctx.fillStyle = "#31291c";
        ctx.beginPath();
        ctx.ellipse(-size * 0.25, 0, size * 0.7, size * 0.42, 0, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = "#51452f";
        ctx.beginPath();
        ctx.ellipse(size * 0.55, 0, size * 0.32, size * 0.3, 0, 0, 6.3);
        ctx.fill();
        break;
      }
      case "fruit": {
        const g = ctx.createRadialGradient(-size * 0.3, -size * 0.3, 1, 0, 0, size * 1.05);
        g.addColorStop(0, "#ec8a6a");
        g.addColorStop(0.7, "#b23d33");
        g.addColorStop(1, "#6e2020");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, size * (0.45 + 0.55 * load), 0, 6.3);
        ctx.fill();
        ctx.fillStyle = "rgba(60,20,10,0.5)";
        for (let k = 0; k < 4; k++) {
          ctx.beginPath();
          ctx.arc(
            Math.cos(k * 2.1 + r.id) * size * 0.4,
            Math.sin(k * 2.1 + r.id) * size * 0.4,
            zoom * 0.25,
            0,
            6.3
          );
          ctx.fill();
        }
        break;
      }
      case "nectar": {
        const open = 0.5 + 0.5 * load;
        for (let k = 0; k < 7; k++) {
          const a = k / 7 * 6.28 + r.id;
          ctx.fillStyle = k % 2 ? "#f3c7da" : "#f7e0ea";
          ctx.beginPath();
          ctx.ellipse(
            Math.cos(a) * size * 0.65 * open,
            Math.sin(a) * size * 0.65 * open,
            size * 0.42,
            size * 0.22,
            a,
            0,
            6.3
          );
          ctx.fill();
        }
        ctx.fillStyle = "#e4a828";
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.28, 0, 6.3);
        ctx.fill();
        break;
      }
      case "honeydew": {
        const count = Math.min(40, Math.round(r.herd));
        for (let k = 0; k < count; k++) {
          const a = rng(k, r.id) * 6.28;
          const d = rng(k + 3, r.id) * size * 1.2;
          ctx.fillStyle = k % 4 ? "#9bbf5a" : "#cfe28a";
          ctx.beginPath();
          ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.32, zoom * 0.22, a, 0, 6.3);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(240,220,130,${0.06 + load * 0.16})`;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.65, 0, 6.3);
        ctx.fill();
        break;
      }
      case "substrate": {
        const count = Math.round(4 + load * 14);
        for (let k = 0; k < count; k++) {
          const a = rng(k, r.id) * 6.28;
          const d = rng(k + 5, r.id) * size;
          ctx.save();
          ctx.translate(Math.cos(a) * d, Math.sin(a) * d);
          ctx.rotate(a * 3);
          ctx.fillStyle = k % 2 ? "#6e8f3f" : "#8ca64e";
          ctx.beginPath();
          ctx.ellipse(0, 0, zoom * 0.75, zoom * 0.34, 0, 0, 6.3);
          ctx.fill();
          ctx.restore();
        }
        break;
      }
      case "sugar": {
        const count = Math.round(8 + load * 40);
        for (let k = 0; k < count; k++) {
          const a = rng(k, r.id) * 6.28;
          const d = rng(k + 4, r.id) * size * 1.2;
          ctx.fillStyle = k % 3 ? "#f7f3e8" : "#e6e0cf";
          ctx.fillRect(Math.cos(a) * d, Math.sin(a) * d, zoom * 0.3, zoom * 0.3);
        }
        break;
      }
      case "scraps": {
        ctx.fillStyle = "#e7d3a4";
        ctx.beginPath();
        ctx.moveTo(-size, -size * 0.5);
        ctx.lineTo(size * 0.7, -size * 0.8);
        ctx.lineTo(size, size * 0.4);
        ctx.lineTo(-size * 0.3, size * 0.8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#b8894d";
        ctx.fillRect(-size * 0.4, -size * 0.3, size * 0.8, size * 0.3);
        break;
      }
      default:
        break;
    }
    if (r.placed) {
      const pulse = 0.2 + 0.1 * Math.sin(tick * 0.05);
      ctx.strokeStyle = `rgba(255,240,180,${pulse})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, size * 1.5, 0, 6.3);
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawHazard(ctx, h, zoom, tick) {
    const t = HAZARD_TYPES[h.key];
    const size = t.size * zoom;
    ctx.save();
    ctx.translate(h.x * zoom, h.y * zoom);
    ctx.rotate(h.h);
    switch (h.key) {
      case "spider": {
        ctx.fillStyle = "rgba(0,0,0,0.3)";
        ctx.beginPath();
        ctx.ellipse(2, 3, size, size * 0.7, 0, 0, 6.3);
        ctx.fill();
        legs(ctx, 4, size * 1.4, Math.max(1, zoom * 0.28), tick * 0.25, "#20160e");
        ctx.fillStyle = "#34261a";
        ctx.beginPath();
        ctx.ellipse(-size * 0.28, 0, size * 0.62, size * 0.48, 0, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = "#4a3825";
        ctx.beginPath();
        ctx.ellipse(size * 0.35, 0, size * 0.34, size * 0.32, 0, 0, 6.3);
        ctx.fill();
        break;
      }
      case "beetle": {
        legs(ctx, 3, size * 1.05, Math.max(1, zoom * 0.25), tick * 0.2, "#111");
        const g = ctx.createLinearGradient(0, -size, 0, size);
        g.addColorStop(0, "#2c3b4a");
        g.addColorStop(0.5, "#111821");
        g.addColorStop(1, "#2c3b4a");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(-size * 0.1, 0, size * 0.85, size * 0.55, 0, 0, 6.3);
        ctx.fill();
        ctx.strokeStyle = "rgba(160,200,220,0.25)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-size, 0);
        ctx.lineTo(size * 0.7, 0);
        ctx.stroke();
        break;
      }
      case "lizard": {
        const sway = Math.sin(tick * 0.2);
        ctx.strokeStyle = "#46552b";
        ctx.lineWidth = Math.max(1, zoom * 0.45);
        ctx.lineCap = "round";
        for (const [dx, sign] of [
          [0.45, 1],
          [0.45, -1],
          [-0.45, 1],
          [-0.45, -1]
        ]) {
          const fx = size * (dx + (dx > 0 ? 0.28 : -0.28)) + sway * sign * size * 0.08;
          const fy = sign * size * 0.55;
          ctx.beginPath();
          ctx.moveTo(size * dx, sign * size * 0.14);
          ctx.lineTo(fx, fy);
          for (const toe of [-0.14, 0, 0.14]) {
            ctx.moveTo(fx, fy);
            ctx.lineTo(fx + size * toe, fy + sign * size * 0.1);
          }
          ctx.stroke();
        }
        const body = ctx.createLinearGradient(0, -size * 0.24, 0, size * 0.24);
        body.addColorStop(0, "#4d5c30");
        body.addColorStop(0.5, "#87915a");
        body.addColorStop(1, "#4d5c30");
        ctx.fillStyle = body;
        ctx.beginPath();
        ctx.moveTo(size * 0.72, 0);
        ctx.quadraticCurveTo(size * 0.3, -size * 0.28, -size * 0.6, -size * 0.1);
        ctx.quadraticCurveTo(
          -size * 1.3,
          sway * size * 0.28 - size * 0.03,
          -size * 1.9,
          sway * size * 0.1
        );
        ctx.quadraticCurveTo(-size * 1.3, sway * size * 0.28 + size * 0.03, -size * 0.6, size * 0.1);
        ctx.quadraticCurveTo(size * 0.3, size * 0.28, size * 0.72, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(size * 0.92, 0, size * 0.28, size * 0.16, 0, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = "#17120a";
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(size * 1, side * size * 0.1, Math.max(0.6, size * 0.025), 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case "bird": {
        const a = 0.45 + 0.1 * Math.sin(tick * 0.3);
        ctx.fillStyle = `rgba(10,8,8,${a})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, size, size * 0.42, 0, 0, 6.3);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.42, size * 1.3, 0, 0, 6.3);
        ctx.fill();
        break;
      }
      case "antlion": {
        const g = ctx.createRadialGradient(0, 0, 1, 0, 0, size * 1.3);
        g.addColorStop(0, "#2b2013");
        g.addColorStop(0.5, "#6d553a");
        g.addColorStop(1, "rgba(120,100,70,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, size * 1.3, 0, 6.3);
        ctx.fill();
        break;
      }
      case "mite": {
        ctx.fillStyle = "#a13a2a";
        for (let k = 0; k < 14; k++) {
          const a = rng(k, h.id) * 6.28 + tick * 0.01;
          const d = rng(k + 2, h.id) * t.reach * zoom;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.7, zoom * 0.14), 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case "fly": {
        ctx.fillStyle = "#2a2622";
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.9, size * 0.45, 0, 0, 6.3);
        ctx.fill();
        ctx.fillStyle = `rgba(230,230,230,${0.25 + 0.2 * Math.sin(tick * 1.1)})`;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(-size * 0.2, side * size * 0.6, size * 0.75, size * 0.3, side * 0.5, 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case "spores": {
        for (let k = 0; k < 40; k++) {
          const a = rng(k, h.id) * 6.28;
          const d = rng(k + 2, h.id) * size;
          ctx.fillStyle = `rgba(190,205,140,${0.15 + rng(k, 8) * 0.35})`;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * d, Math.sin(a) * d, Math.max(0.6, zoom * 0.2), 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case "pesticide": {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        g.addColorStop(0, "rgba(180,220,150,0.3)");
        g.addColorStop(1, "rgba(180,220,150,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, 6.3);
        ctx.fill();
        break;
      }
      case "foot": {
        ctx.fillStyle = "rgba(15,10,5,0.5)";
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 1.6, size, 0, 0, 6.3);
        ctx.fill();
        break;
      }
      case "hose": {
        const g = ctx.createRadialGradient(0, 0, 0, 0, 0, size);
        g.addColorStop(0, "rgba(160,210,240,0.45)");
        g.addColorStop(1, "rgba(160,210,240,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, 6.3);
        ctx.fill();
        break;
      }
      case "mower": {
        ctx.rotate(-h.h);
        ctx.fillStyle = "rgba(190,40,30,0.92)";
        ctx.fillRect(-size * 0.8, -size * 0.8, size * 1.6, size * 1.6);
        ctx.fillStyle = "rgba(30,20,10,0.7)";
        ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
        break;
      }
      default:
        break;
    }
    ctx.restore();
  }

  // src/render/textures.js
  var EDGE_WOBBLE = 0.3;
  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
    h = Math.imul(h ^ h >>> 13, 1274126177);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  var PALETTE = {
    [TR_DIRT]: [106, 78, 52],
    [TR_GRASS]: [74, 104, 52],
    [TR_LITTER]: [112, 80, 44],
    [TR_BARE]: [134, 108, 80],
    [TR_PATH]: [158, 138, 108],
    [TR_FLOWERS]: [72, 92, 52],
    [TR_STONE]: [128, 124, 118],
    [TR_LOG]: [92, 62, 40],
    [TR_WALL]: [122, 84, 70],
    [TR_BARRIER]: [100, 92, 80],
    [TR_TWIG]: [98, 70, 44]
  };
  function solidDistance(surface, cap2) {
    const { w, h, block } = surface;
    const d = new Float32Array(w * h).fill(cap2);
    for (let i = 0; i < d.length; i++) if (block[i] & 1) d[i] = 0;
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (x > 0) d[i] = Math.min(d[i], d[i - 1] + 1);
          if (y > 0) d[i] = Math.min(d[i], d[i - w] + 1);
        }
      }
      for (let y = h - 1; y >= 0; y--) {
        for (let x = w - 1; x >= 0; x--) {
          const i = y * w + x;
          if (x < w - 1) d[i] = Math.min(d[i], d[i + 1] + 1);
          if (y < h - 1) d[i] = Math.min(d[i], d[i + w] + 1);
        }
      }
    }
    return d;
  }
  function renderTerrain(surface, scale = 4) {
    const { w, h, terrain } = surface;
    const pw = w * scale;
    const ph = h * scale;
    const canvas = makeCanvas(pw, ph);
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(pw, ph);
    const px = img.data;
    const shadowDist = solidDistance(surface, 6);
    for (let y = 0; y < ph; y++) {
      const row = y * pw * 4;
      for (let x = 0; x < pw; x++) {
        const fx = x / scale;
        const fy = y / scale;
        const warpX = (valueNoise(fx * 0.35, fy * 0.35, 2) - 0.5) * 3.2 + (valueNoise(fx * 1.7, fy * 1.7, 2) - 0.5) * 1.1;
        const warpY = (valueNoise(fx * 0.35 + 40, fy * 0.35 + 9, 2) - 0.5) * 3.2 + (valueNoise(fx * 1.7 + 7, fy * 1.7 + 3, 2) - 0.5) * 1.1;
        const cx = Math.max(0, Math.min(w - 1, fx + warpX | 0));
        const cy = Math.max(0, Math.min(h - 1, fy + warpY | 0));
        const edgeX = Math.max(0, Math.min(w - 1, fx + warpX * EDGE_WOBBLE | 0));
        const edgeY = Math.max(0, Math.min(h - 1, fy + warpY * EDGE_WOBBLE | 0));
        const solidNow = terrain[edgeY * w + edgeX];
        const isSolid = solidNow === TR_STONE || solidNow === TR_LOG || solidNow === TR_WALL || solidNow === TR_BARRIER || solidNow === TR_TWIG;
        const type = isSolid ? solidNow : terrain[cy * w + cx];
        const base = PALETTE[type];
        const grain = hash(x, y);
        const blotch = valueNoise(fx * 0.12, fy * 0.12, 3);
        const fine = valueNoise(fx * 1.3, fy * 1.3, 2);
        let k = 0.72 + blotch * 0.42 + (fine - 0.5) * 0.28 + (grain - 0.5) * 0.09;
        let r = base[0];
        let g = base[1];
        const b = base[2];
        if (type === TR_GRASS || type === TR_FLOWERS) {
          const streak = valueNoise(fx * 4.5, fy * 0.9, 2);
          k += (streak - 0.5) * 0.5;
          g += (streak - 0.5) * 40;
        } else if (type === TR_LITTER) {
          const leaf = valueNoise(fx * 0.8 + 11, fy * 0.8, 2);
          r += (leaf - 0.4) * 80;
          g += (leaf - 0.5) * 34;
          k += (valueNoise(fx * 3.1, fy * 3.1, 2) - 0.5) * 0.3;
        } else if (type === TR_STONE) {
          const crack = valueNoise(fx * 0.9, fy * 0.9, 3);
          k = 0.7 + crack * 0.55 + (grain - 0.5) * 0.08;
        } else if (type === TR_TWIG) {
          k = 0.75 + (valueNoise(fx * 2.4, fy * 2.4, 2) - 0.5) * 0.7;
        } else if (type === TR_LOG) {
          const bark = Math.sin((fx + fy) * 3.2 + valueNoise(fx * 0.5, fy * 0.5, 2) * 9);
          k = 0.65 + bark * 0.2 + (grain - 0.5) * 0.12;
        } else if (type === TR_WALL) {
          const brickY = fy * 0.5 | 0;
          const brickX = (fx * 0.25 + brickY % 2 * 0.5) * 2 | 0;
          const mortar = fy * 0.5 % 1 < 0.1 || (fx * 0.5 + brickY % 2) % 2 < 0.1;
          k = mortar ? 0.62 : 0.85 + hash(brickX, brickY) * 0.25 + (grain - 0.5) * 0.1;
        } else if (type === TR_PATH || type === TR_BARE) {
          k += (valueNoise(fx * 4.3, fy * 4.3, 2) - 0.5) * 0.16;
        }
        const d = shadowDist[(fy | 0) * w + (fx | 0)];
        if (d > 0 && d < 5) k *= 0.62 + d / 5 * 0.38;
        px[row + x * 4] = Math.min(255, Math.max(0, r * k));
        px[row + x * 4 + 1] = Math.min(255, Math.max(0, g * k));
        px[row + x * 4 + 2] = Math.min(255, Math.max(0, b * k));
        px[row + x * 4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    decorate(ctx, surface, scale);
    return canvas;
  }
  function decorate(ctx, surface, scale) {
    const { w, h, terrain } = surface;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const type = terrain[y * w + x];
        const roll = hash(x * 3 + 1, y * 7 + 2);
        const px = (x + hash(x, y + 90)) * scale;
        const py = (y + hash(x + 90, y)) * scale;
        if (type === TR_FLOWERS && roll < 0.1) {
          const hues = ["#e9c3d3", "#f1e39d", "#bfa8e6", "#f4efe2", "#ef9f8c"];
          ctx.fillStyle = hues[Math.floor(hash(x, y + 5) * hues.length)];
          for (let p = 0; p < 5; p++) {
            const a = p / 5 * 2 * Math.PI;
            ctx.beginPath();
            ctx.arc(px + Math.cos(a) * 2.3, py + Math.sin(a) * 2.3, 1.6, 0, 6.3);
            ctx.fill();
          }
          ctx.fillStyle = "#d8a22e";
          ctx.beginPath();
          ctx.arc(px, py, 1.3, 0, 6.3);
          ctx.fill();
        } else if ((type === TR_GRASS || type === TR_FLOWERS) && roll < 0.8) {
          for (let b = 0; b < 3; b++) {
            const lean = hash(x + b * 31, y * 3) - 0.5;
            const sx = px + (hash(x * 5, y + b) - 0.5) * scale;
            const sy = py + (hash(x, y * 5 + b) - 0.5) * scale;
            const shade2 = hash(x + b, y + b * 7);
            ctx.strokeStyle = `rgba(${70 + shade2 * 70},${110 + shade2 * 80},${40 + shade2 * 40},0.75)`;
            ctx.lineWidth = 0.7 + shade2 * 0.6;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.quadraticCurveTo(
              sx + lean * 3,
              sy - scale * 0.7,
              sx + lean * scale * 2.2,
              sy - scale * 1.3
            );
            ctx.stroke();
          }
        } else if ((type === TR_DIRT || type === TR_BARE || type === TR_PATH) && roll < 0.06) {
          ctx.fillStyle = `rgba(${150 + roll * 500},${140 + roll * 400},${120 + roll * 300},0.7)`;
          ctx.beginPath();
          ctx.ellipse(px, py, 1.2 + roll * 12, 0.9 + roll * 8, roll * 20, 0, 6.3);
          ctx.fill();
          ctx.fillStyle = "rgba(30,20,10,0.25)";
          ctx.beginPath();
          ctx.ellipse(px + 0.6, py + 1, 1.2 + roll * 12, 0.7 + roll * 6, roll * 20, 0, 6.3);
          ctx.fill();
        } else if (type === TR_LITTER && roll < 0.2) {
          const leafHue = ["#7d4e22", "#94622b", "#a67532", "#5d3e1e", "#8d3f22"][Math.floor(hash(x, y) * 5)];
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(roll * 40);
          ctx.fillStyle = leafHue;
          ctx.beginPath();
          ctx.ellipse(0, 0, 3 + roll * 12, 1.2 + roll * 5, 0, 0, 6.3);
          ctx.fill();
          ctx.strokeStyle = "rgba(40,20,5,0.5)";
          ctx.lineWidth = 0.4;
          ctx.beginPath();
          ctx.moveTo(-3, 0);
          ctx.lineTo(3, 0);
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }
  var SOIL_COLOURS = {
    [SOIL_TOP]: [78, 56, 38],
    [SOIL_LOAM]: [104, 72, 46],
    [SOIL_CLAY]: [132, 88, 58],
    [SOIL_STONE]: [108, 104, 100],
    [SOIL_WET]: [62, 66, 70]
  };
  function makeGrainTile(size = 128) {
    const canvas = makeCanvas(size, size);
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const v = 128 + (hash(x, y) - 0.5) * 90 + (hash(x >> 1, y >> 1) - 0.5) * 60;
        const j = (y * size + x) * 4;
        img.data[j] = v;
        img.data[j + 1] = v;
        img.data[j + 2] = v;
        img.data[j + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }
  function renderSoil(nest, scale = 6) {
    const { w, h, soil } = nest;
    const pw = w * scale;
    const ph = h * scale;
    const canvas = makeCanvas(pw, ph);
    const ctx = canvas.getContext("2d");
    const img = ctx.createImageData(pw, ph);
    const px = img.data;
    for (let y = 0; y < ph; y++) {
      const row = y * pw * 4;
      for (let x = 0; x < pw; x++) {
        const fx = x / scale;
        const fy = y / scale;
        const warp = (valueNoise(fx * 0.3, fy * 0.3, 2) - 0.5) * 2.5;
        const cx = Math.max(0, Math.min(w - 1, fx + warp | 0));
        const cy = Math.max(0, Math.min(h - 1, fy + warp | 0));
        let t = soil[cy * w + cx];
        if (t === SOIL_AIR) t = cy < 12 ? SOIL_TOP : cy < 42 ? SOIL_LOAM : SOIL_CLAY;
        const base = SOIL_COLOURS[t];
        const grain = hash(x, y);
        const speck = hash(x / 2 | 0, y / 2 | 0);
        const blotch = valueNoise(fx * 0.09, fy * 0.09, 3);
        let k = 0.72 + blotch * 0.38 + (grain - 0.5) * 0.16;
        if (speck > 0.965) k *= 1.32;
        if (speck < 0.025) k *= 0.62;
        if (t === SOIL_STONE) k = 0.68 + valueNoise(fx * 0.7, fy * 0.7, 3) * 0.55;
        k += Math.sin(fy * 0.8 + valueNoise(fx * 0.05, fy * 0.2, 2) * 6) * 0.025;
        px[row + x * 4] = Math.min(255, base[0] * k);
        px[row + x * 4 + 1] = Math.min(255, base[1] * k);
        px[row + x * 4 + 2] = Math.min(255, base[2] * k);
        px[row + x * 4 + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  // src/render/renderer.js
  var TERRAIN_SCALE = 6;
  var TERRAIN_MAX_PIXELS = 3072;
  var NEST_ANT_SCALE = 0.72;
  var PLAIN_BELOW_FPS = 42;
  var FANCY_ABOVE_FPS = 57;
  var PLAIN_AFTER_FRAMES = 45;
  var FANCY_AFTER_FRAMES = 600;
  var MIP_SMALLEST_SCALE = 1.5;
  var MIP_SOFTNESS = 1;
  var GRAIN_FROM_ZOOM = 7;
  var GRAIN_ALPHA = 0.3;
  var SOIL_SCALE = 6;
  var OVERLAY_PERIOD_FRAMES = 8;
  var HEAT_PERIOD_FRAMES = 12;
  var AIR_PERIOD_FRAMES = 20;
  var MIN_ZOOM = 1;
  var MAX_ZOOM = 48;
  var RAIN_DROPS = 170;
  var SKY_HEIGHT_CELLS = 10;
  var PENDING_DEFAULT_RADIUS = 3;
  var PENDING_ALPHA = 0.35;
  function createRenderer(canvas) {
    return {
      canvas,
      ctx: canvas.getContext("2d", { alpha: false }),
      view: "surface",
      camS: { x: 128, y: 128, z: 4 },
      camN: { x: 80, y: 30, z: 7 },
      heatmap: "none",
      nestHeatmap: "none",
      follow: -1,
      selected: -1,
      terrain: null,
      terrainWorld: null,
      soil: null,
      ground: null,
      heat: null,
      nestHeat: null,
      air: null,
      frame: 0,
      drops: [],
      terrarium: false,
      plain: false,
      slowFrames: 0,
      qualityMode: "auto",
      lightingMode: "steady",
      lightBlend: 0,
      shownRain: null,
      shownTemp: null,
      simDaysPerSecond: 0,
      width: canvas.width,
      height: canvas.height,
      dpr: 1,
      ghost: null,
      drawnAnts: 0
    };
  }
  var terrainScaleFor = (surface) => Math.min(TERRAIN_SCALE, Math.floor(TERRAIN_MAX_PIXELS / Math.max(surface.w, surface.h)));
  function attachWorld(r, world, opts = {}) {
    const scale = opts.terrainScale ?? terrainScaleFor(world.surface);
    r.terrain = makeMips(renderTerrain(world.surface, scale), scale);
    r.terrainWorld = world;
    r.terrainBarrierStamp = 0;
    const colony = world.colonies[0];
    r.soil = colony.nest ? renderSoil(colony.nest, SOIL_SCALE) : null;
    r.ground = makeOverlay(world.surface.w, world.surface.h);
    r.heat = makeOverlay(world.surface.w, world.surface.h);
    if (colony.nest) {
      r.nestHeat = makeOverlay(colony.nest.w, colony.nest.h);
      r.air = makeOverlay(colony.nest.w, colony.nest.h);
      paintAir(r, colony.nest);
    }
    const e = colony.entrances[0];
    r.camS.x = e.x;
    r.camS.y = e.y;
    const fit = Math.max(r.width / SURFACE_W, r.height / SURFACE_H);
    r.camS.z = Math.max(4, fit * 1.2);
    if (colony.nest) {
      r.camN.x = colony.nest.entrances[0].nx;
      r.camN.y = 22;
    }
    r.frame = 0;
    paintGroundOverlay(r.ground, world);
  }
  function resizeRenderer(r, width, height, dpr) {
    r.dpr = dpr;
    r.canvas.width = Math.floor(width * dpr);
    r.canvas.height = Math.floor(height * dpr);
    r.width = r.canvas.width;
    r.height = r.canvas.height;
  }
  function clampCamera(r, world) {
    const s = world.surface;
    const cs = r.camS;
    const minS = Math.max(r.width / s.w, r.height / s.h);
    cs.z = Math.max(Math.max(MIN_ZOOM, minS), Math.min(MAX_ZOOM, cs.z));
    const halfW = r.width / cs.z / 2;
    const halfH = r.height / cs.z / 2;
    cs.x = Math.max(halfW, Math.min(s.w - halfW, cs.x));
    cs.y = Math.max(halfH, Math.min(s.h - halfH, cs.y));
    const nest = world.colonies[0].nest;
    if (nest) {
      const cn = r.camN;
      const totalH = nest.h + SKY_HEIGHT_CELLS;
      const minN = Math.max(r.width / nest.w, r.height / totalH);
      cn.z = Math.max(minN, Math.min(MAX_ZOOM, cn.z));
      const hw = r.width / cn.z / 2;
      const hh = r.height / cn.z / 2;
      cn.x = Math.max(hw, Math.min(nest.w - hw, cn.x));
      cn.y = Math.max(hh - SKY_HEIGHT_CELLS, Math.min(nest.h - hh, cn.y));
    }
  }
  function adaptQuality(r, fps) {
    if (r.qualityMode !== "auto") {
      r.plain = r.qualityMode === "low";
      return;
    }
    if (fps < PLAIN_BELOW_FPS) r.slowFrames++;
    else if (fps > FANCY_ABOVE_FPS) r.slowFrames = Math.max(-FANCY_AFTER_FRAMES, r.slowFrames - 1);
    if (r.slowFrames > PLAIN_AFTER_FRAMES) {
      r.plain = true;
      r.slowFrames = 0;
    } else if (r.slowFrames <= -FANCY_AFTER_FRAMES) {
      r.plain = false;
      r.slowFrames = 0;
    }
  }
  function screenToWorld(r, sx, sy, cam) {
    return {
      x: (sx - r.width / 2) / cam.z + cam.x,
      y: (sy - r.height / 2) / cam.z + cam.y
    };
  }
  function makeMips(base, scale) {
    const levels = [{ canvas: base, scale }];
    let last = base;
    let s = scale;
    while (s > MIP_SMALLEST_SCALE) {
      s /= 2;
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(last.width / 2);
      canvas.height = Math.ceil(last.height / 2);
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(last, 0, 0, canvas.width, canvas.height);
      levels.push({ canvas, scale: s });
      last = canvas;
    }
    return levels;
  }
  function drawTerrain(ctx, r, world, view) {
    let level = r.terrain[0];
    for (const m of r.terrain) if (m.scale >= view.z / r.dpr / MIP_SOFTNESS) level = m;
    const s = world.surface;
    const x0 = Math.max(0, -view.ox / view.z);
    const y0 = Math.max(0, -view.oy / view.z);
    const x1 = Math.min(s.w, (view.w - view.ox) / view.z);
    const y1 = Math.min(s.h, (view.h - view.oy) / view.z);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(
      level.canvas,
      x0 * level.scale,
      y0 * level.scale,
      (x1 - x0) * level.scale,
      (y1 - y0) * level.scale,
      x0 * view.z + view.ox,
      y0 * view.z + view.oy,
      (x1 - x0) * view.z,
      (y1 - y0) * view.z
    );
  }
  function drawGroundImage(ctx, r, img, world, view, alpha = 1, composite = "source-over") {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.globalCompositeOperation = composite;
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, view.ox, view.oy, world.surface.w * view.z, world.surface.h * view.z);
    ctx.restore();
  }
  function renderSurface(r, world) {
    const ctx = r.ctx;
    const cam = r.camS;
    const view = {
      z: cam.z,
      ox: r.width / 2 - cam.x * cam.z,
      oy: r.height / 2 - cam.y * cam.z,
      w: r.width,
      h: r.height
    };
    drawTerrain(ctx, r, world, view);
    const s = world.surface;
    if (r.frame % OVERLAY_PERIOD_FRAMES === 0) paintGroundOverlay(r.ground, world);
    drawGroundImage(ctx, r, r.ground.canvas, world, view);
    drawGrain(r, ctx, view);
    drawBarriers(ctx, s, view);
    drawPendingStrokes(ctx, world, view);
    if (r.heatmap !== "none") {
      if (r.frame % HEAT_PERIOD_FRAMES === 0) paintSurfaceHeatmap(r.heat, world, r.heatmap);
      drawGroundImage(ctx, r, r.heat.canvas, world, view);
    }
    ctx.save();
    ctx.translate(view.ox, view.oy);
    for (const res of world.resources) {
      const sx = res.x * view.z + view.ox;
      const sy = res.y * view.z + view.oy;
      const m = res.radius * view.z * 2;
      if (sx < -m || sy < -m || sx > r.width + m || sy > r.height + m) continue;
      drawResource(ctx, res, view.z, world.tick);
    }
    ctx.restore();
    drawEntrances(ctx, world, view);
    r.drawnAnts = drawAntLayer(ctx, world, 0, view, world.tick, r.selected);
    ctx.save();
    ctx.translate(view.ox, view.oy);
    for (const h of world.hazards) drawHazard(ctx, h, view.z, world.tick);
    ctx.restore();
    drawCorpses(ctx, world, view, 0);
    if (!r.terrarium) drawGhost(r, ctx, view);
    atmosphere(r, world);
  }
  function drawGrain(r, ctx, view) {
    if (r.plain || view.z < GRAIN_FROM_ZOOM) return;
    r.grain = r.grain ?? ctx.createPattern(makeGrainTile(), "repeat");
    r.grain.setTransform(new DOMMatrix().translate(view.ox, view.oy).scale(view.z / GRAIN_FROM_ZOOM));
    ctx.save();
    ctx.globalCompositeOperation = "overlay";
    ctx.globalAlpha = Math.min(GRAIN_ALPHA, (view.z - GRAIN_FROM_ZOOM) * 0.1);
    ctx.fillStyle = r.grain;
    ctx.fillRect(0, 0, view.w, view.h);
    ctx.restore();
  }
  function drawPendingStrokes(ctx, world, view) {
    for (const c of world.commands) {
      if (c.type !== "paint" || !Number.isFinite(c.x) || !Number.isFinite(c.y)) continue;
      const r = Number.isFinite(c.r) ? c.r : PENDING_DEFAULT_RADIUS;
      const [red, green, blue] = c.field === "attract" ? PAINT_COLOUR : REPEL_COLOUR;
      const x = c.x * view.z + view.ox;
      const y = c.y * view.z + view.oy;
      const radius = r * view.z;
      const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
      g.addColorStop(0, `rgba(${red},${green},${blue},${PENDING_ALPHA})`);
      g.addColorStop(1, `rgba(${red},${green},${blue},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function drawBarriers(ctx, s, view) {
    const { w, h, terrain, bridge } = s;
    const z = view.z;
    const x0 = Math.max(0, Math.floor(-view.ox / z));
    const y0 = Math.max(0, Math.floor(-view.oy / z));
    const x1 = Math.min(w - 1, Math.ceil((view.w - view.ox) / z));
    const y1 = Math.min(h - 1, Math.ceil((view.h - view.oy) / z));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * w + x;
        if (terrain[i] === TR_BARRIER) {
          ctx.fillStyle = "#6a6252";
          ctx.fillRect(x * z + view.ox, y * z + view.oy, z + 0.5, z + 0.5);
        } else if (bridge[i] === -2) {
          ctx.fillStyle = "#a3845a";
          ctx.fillRect(x * z + view.ox, y * z + view.oy + z * 0.15, z + 0.5, z * 0.7);
        }
      }
    }
  }
  function drawEntrances(ctx, world, view) {
    for (const c of world.colonies) {
      if (c.extinct) continue;
      for (const e of c.entrances) {
        if (e.open === false) continue;
        const x = e.x * view.z + view.ox;
        const y = e.y * view.z + view.oy;
        const size = Math.max(4, view.z * 1.6);
        const g = ctx.createRadialGradient(x, y, 0, x, y, size * 2.4);
        g.addColorStop(0, "rgba(12,8,4,0.95)");
        g.addColorStop(0.4, "rgba(36,24,14,0.85)");
        g.addColorStop(1, "rgba(90,64,40,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, size * 2.4, 0, 6.3);
        ctx.fill();
        const plug = c.nest?.doorPlug ?? 0;
        if (plug > 0) {
          ctx.fillStyle = `rgba(104,76,50,${plug})`;
          ctx.beginPath();
          ctx.arc(x, y, size * 1.1, 0, 6.3);
          ctx.fill();
        }
      }
    }
  }
  function drawCorpses(ctx, world, view, layer) {
    ctx.fillStyle = "rgba(20,14,8,0.8)";
    const z = view.z;
    for (const b of world.corpses) {
      if (b.layer !== layer) continue;
      ctx.fillRect(b.x * z + view.ox - z * 0.35, b.y * z + view.oy - z * 0.2, z * 0.7, z * 0.4);
    }
  }
  function drawGhost(r, ctx, view) {
    const g = r.ghost;
    if (!g) return;
    const x = g.x * view.z + view.ox;
    const y = g.y * view.z + view.oy;
    ctx.save();
    ctx.lineWidth = 1.5 * r.dpr;
    ctx.strokeStyle = g.colour ?? "rgba(255,255,255,0.75)";
    ctx.setLineDash([5 * r.dpr, 4 * r.dpr]);
    if (g.rx !== void 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, g.rx * view.z, g.ry * view.z, 0, 0, 6.3);
      ctx.stroke();
    } else if (g.x1 !== void 0) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(g.x1 * view.z + view.ox, g.y1 * view.z + view.oy);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, (g.r ?? 2) * view.z, 0, 6.3);
      ctx.stroke();
    }
    ctx.restore();
  }
  function atmosphere(r, world) {
    const ctx = r.ctx;
    if (!r.plain) softFocus(r);
    const light = lightAt(world.tick, r.lightBlend);
    const w = world.weather;
    const dark = (1 - light) * 0.5 + r.shownRain * 0.14;
    if (dark > 0.01) {
      ctx.fillStyle = `rgba(18,24,56,${dark})`;
      ctx.fillRect(0, 0, r.width, r.height);
    }
    if (!r.plain && light > 0.1 && r.shownRain < 0.3 && dark < 0.2) {
      ctx.save();
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = `rgba(255,226,170,${0.26 * light})`;
      ctx.fillRect(0, 0, r.width, r.height);
      ctx.restore();
    }
    const temp = r.shownTemp;
    if (temp < 2) {
      ctx.fillStyle = `rgba(210,225,240,${Math.min(0.28, (2 - temp) * 0.03)})`;
      ctx.fillRect(0, 0, r.width, r.height);
    }
    if (w.rain > 0.05) drawRain(r, w);
    if (!r.vignette || r.vignetteW !== r.width || r.vignetteH !== r.height) {
      const g = ctx.createRadialGradient(
        r.width / 2,
        r.height / 2,
        Math.min(r.width, r.height) * 0.42,
        r.width / 2,
        r.height / 2,
        Math.max(r.width, r.height) * 0.75
      );
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(1, "rgba(10,6,2,0.52)");
      r.vignette = g;
      r.vignetteW = r.width;
      r.vignetteH = r.height;
    }
    ctx.fillStyle = r.vignette;
    ctx.fillRect(0, 0, r.width, r.height);
  }
  function softFocus(r) {
    const band = Math.floor(r.height * 0.16);
    if (!r.dof || r.dof.width !== r.width >> 3) {
      r.dof = document.createElement("canvas");
      r.dof.width = r.width >> 3;
      r.dof.height = band >> 2 || 1;
      r.dofCtx = r.dof.getContext("2d");
    }
    const d = r.dofCtx;
    const ctx = r.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    d.imageSmoothingEnabled = true;
    const steps = [
      { h: 1, a: 0.85 },
      { h: 0.6, a: 0.55 },
      { h: 0.3, a: 0.3 }
    ];
    d.drawImage(r.canvas, 0, 0, r.width, band, 0, 0, r.dof.width, r.dof.height);
    for (const s of steps) {
      ctx.globalAlpha = s.a;
      ctx.drawImage(r.dof, 0, 0, r.dof.width, r.dof.height * s.h, 0, 0, r.width, band * s.h);
    }
    d.drawImage(r.canvas, 0, r.height - band, r.width, band, 0, 0, r.dof.width, r.dof.height);
    for (const s of steps) {
      ctx.globalAlpha = s.a;
      const sh = r.dof.height * s.h;
      ctx.drawImage(
        r.dof,
        0,
        r.dof.height - sh,
        r.dof.width,
        sh,
        0,
        r.height - band * s.h,
        r.width,
        band * s.h
      );
    }
    ctx.restore();
  }
  function drawRain(r, weather) {
    const ctx = r.ctx;
    const count = Math.floor(RAIN_DROPS * weather.rain);
    while (r.drops.length < count) {
      r.drops.push({
        x: Math.random() * r.width,
        y: Math.random() * r.height,
        l: 8 + Math.random() * 16
      });
    }
    ctx.strokeStyle = "rgba(200,220,240,0.35)";
    ctx.lineWidth = r.dpr;
    ctx.beginPath();
    for (let k = 0; k < count; k++) {
      const d = r.drops[k];
      d.y += d.l * 1.6;
      d.x += weather.windX * 8;
      if (d.y > r.height) {
        d.y = -d.l;
        d.x = Math.random() * r.width;
      }
      if (d.x > r.width) d.x = 0;
      if (d.x < 0) d.x = r.width;
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + weather.windX * 4, d.y + d.l);
    }
    ctx.stroke();
  }
  function touchesAir(nest, i) {
    const { w, soil } = nest;
    const x = i % w;
    return x > 0 && soil[i - 1] === 0 || x < w - 1 && soil[i + 1] === 0 || i >= w && soil[i - w] === 0 || i + w < soil.length && soil[i + w] === 0;
  }
  function paintAir(r, nest) {
    const px = r.air.img.data;
    const n = nest.w * nest.h;
    for (let i = 0; i < n; i++) {
      const j = i * 4;
      if (nest.soil[i] === 0) {
        const inChamber = nest.chamberId[i] > 0;
        const wet = nest.water[i];
        if (wet > 0.15) {
          px[j] = 44;
          px[j + 1] = 96;
          px[j + 2] = 142;
        } else if (inChamber) {
          px[j] = 58;
          px[j + 1] = 34;
          px[j + 2] = 20;
        } else {
          px[j] = 38;
          px[j + 1] = 24;
          px[j + 2] = 16;
        }
        px[j + 3] = 255;
      } else if (touchesAir(nest, i)) {
        px[j] = 30;
        px[j + 1] = 19;
        px[j + 2] = 12;
        px[j + 3] = 130;
      } else if (nest.plan[i] > 0) {
        px[j] = 180;
        px[j + 1] = 140;
        px[j + 2] = 80;
        px[j + 3] = 34 + Math.min(1, nest.work[i]) * 150;
      } else {
        px[j + 3] = 0;
      }
    }
    r.air.ctx.putImageData(r.air.img, 0, 0);
  }
  var CHAMBER_GLOW = {
    [CH_QUEEN]: "255,190,110",
    [CH_NURSERY]: "255,206,150",
    [CH_STORE]: "240,190,110",
    [CH_FUNGUS]: "190,220,170",
    [CH_WASTE]: "140,120,90",
    [CH_GRAVE]: "150,150,170"
  };
  function renderNest(r, world) {
    const ctx = r.ctx;
    const colony = world.colonies[0];
    const nest = colony.nest;
    const cam = r.camN;
    const view = {
      z: cam.z,
      ox: r.width / 2 - cam.x * cam.z,
      oy: r.height / 2 - cam.y * cam.z,
      w: r.width,
      h: r.height,
      antScale: NEST_ANT_SCALE
    };
    const light = lightAt(world.tick, r.lightBlend);
    const skyTop = view.oy - SKY_HEIGHT_CELLS * view.z;
    const g = ctx.createLinearGradient(0, skyTop, 0, view.oy);
    const sky = r.shownRain > 0.3 ? [110, 120, 130] : [132, 176, 214];
    const shadeSky = (k) => `rgb(${sky[0] * k + 16 | 0},${sky[1] * k + 20 | 0},${sky[2] * k + 42 | 0})`;
    g.addColorStop(0, shadeSky(0.25 + 0.7 * light));
    g.addColorStop(1, shadeSky(0.45 + 0.75 * light));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, r.width, view.oy + 1);
    ctx.fillStyle = "#4e6a35";
    ctx.fillRect(view.ox, view.oy - view.z * 0.7, nest.w * view.z, view.z * 1.1);
    if (nest.doorPlug > 0) {
      ctx.fillStyle = `rgba(104,76,50,${nest.doorPlug})`;
      for (const e of nest.entrances) {
        if (e.open) ctx.fillRect(view.ox + e.nx % nest.w * view.z, view.oy, view.z, view.z * 2);
      }
    }
    ctx.strokeStyle = "#5c7d3d";
    ctx.lineWidth = Math.max(1, view.z * 0.14);
    ctx.beginPath();
    for (let x = 0; x < nest.w; x += 0.33) {
      const sx = x * view.z + view.ox;
      if (sx < 0 || sx > r.width) continue;
      const roll = Math.sin(Math.floor(x * 3) * 12.9898) * 43758.5453;
      const blade = (roll - Math.floor(roll)) * view.z * 1.5 + view.z * 0.4;
      ctx.moveTo(sx, view.oy - view.z * 0.4);
      ctx.lineTo(
        sx + Math.sin(world.tick * 0.02 + x) * view.z * 0.2 * (1 + world.weather.windX),
        view.oy - blade
      );
    }
    ctx.stroke();
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(r.soil, view.ox, view.oy, nest.w * view.z, nest.h * view.z);
    if (r.frame % AIR_PERIOD_FRAMES === 0) paintAir(r, nest);
    ctx.drawImage(r.air.canvas, view.ox, view.oy, nest.w * view.z, nest.h * view.z);
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const c of nest.chambers) {
      if (c.state === "collapsed" || c.type === CH_TUNNEL || !c.dug) continue;
      const cx = c.cx * view.z + view.ox;
      const cy = c.cy * view.z + view.oy;
      const rad = Math.max(c.rx, c.ry) * view.z * 1.25;
      const tint = CHAMBER_GLOW[c.type] ?? "220,170,120";
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      grad.addColorStop(0, `rgba(${tint},0.34)`);
      grad.addColorStop(1, `rgba(${tint},0)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, 6.3);
      ctx.fill();
    }
    ctx.restore();
    drawChamberContents(ctx, world, colony, nest, view);
    drawBrood(ctx, world, view);
    drawCorpses(ctx, world, view, 1);
    if (r.nestHeatmap !== "none") {
      if (r.frame % HEAT_PERIOD_FRAMES === 0) paintNestHeatmap(r.nestHeat, nest, r.nestHeatmap);
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(r.nestHeat.canvas, view.ox, view.oy, nest.w * view.z, nest.h * view.z);
      ctx.restore();
    }
    r.drawnAnts = drawAntLayer(ctx, world, 1, view, world.tick, r.selected);
    drawMarks(ctx, nest, view, r);
    if (!r.terrarium) {
      drawGhost(r, ctx, view);
      drawChamberLabels(ctx, nest, view, r);
    }
    ctx.fillStyle = `rgba(14,10,6,${0.1 + 0.08 * (1 - light)})`;
    ctx.fillRect(0, 0, r.width, r.height);
    const vg = ctx.createRadialGradient(
      r.width / 2,
      r.height / 2,
      Math.min(r.width, r.height) * 0.45,
      r.width / 2,
      r.height / 2,
      Math.max(r.width, r.height) * 0.72
    );
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(8,4,2,0.55)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, r.width, r.height);
  }
  function drawChamberContents(ctx, world, colony, nest, view) {
    const z = view.z;
    const totalFood = colony.stores.dry + colony.stores.wet;
    const stores = nest.chambers.filter((c) => c.type === CH_STORE && c.state === "ready");
    const waste = colony.waste;
    for (const c of nest.chambers) {
      if (c.state !== "ready" || !c.cells.length) continue;
      let items = 0;
      let colour = null;
      if (c.type === CH_STORE) {
        items = Math.min(c.dug * 2, totalFood / Math.max(1, stores.length) * 0.5);
        colour = ["#d3a65e", "#c28a3d", "#e7c67f"];
      } else if (c.type === CH_FUNGUS) {
        items = Math.min(c.dug * 2, (colony.fungus.biomass + colony.fungus.substrate) * 2);
        colour = ["#d9d9c8", "#bcc4a4", "#eeeedc"];
      } else if (c.type === CH_WASTE) {
        items = Math.min(c.dug * 2, waste * 0.5);
        colour = ["#40362a", "#2f271e", "#54483a"];
      } else if (c.type === CH_GRAVE) {
        items = Math.min(c.dug, colony.stats.buried);
        colour = ["#2d241a", "#3a2f22", "#1d1610"];
      }
      if (!items) continue;
      const count = Math.floor(items);
      for (let k = 0; k < count; k++) {
        const cell = c.cells[k * 7919 % c.cells.length];
        if (nest.soil[cell] !== 0) continue;
        const x = cell % nest.w + 0.1 + k * 37 % 80 / 100;
        const y = Math.floor(cell / nest.w) + 0.2 + k * 91 % 60 / 100;
        if (y < c.cy - c.ry * 0.3) continue;
        ctx.fillStyle = colour[k % 3];
        ctx.beginPath();
        ctx.arc(x * z + view.ox, y * z + view.oy, Math.max(0.8, z * 0.17), 0, 6.3);
        ctx.fill();
      }
    }
  }
  function drawBrood(ctx, world, view) {
    const b = world.brood;
    const z = view.z;
    const size = Math.max(1, z * 0.22);
    const colours = { [EGG]: "#f8f4e6", [LARVA]: "#f1e2bd", [PUPA]: "#d8b88a" };
    for (const stage of [EGG, LARVA, PUPA]) {
      ctx.fillStyle = colours[stage];
      ctx.beginPath();
      for (let i = 0; i < b.top; i++) {
        if (!b.alive[i] || b.stage[i] !== stage || b.carried[i]) continue;
        const x = b.x[i] * z + view.ox;
        const y = b.y[i] * z + view.oy;
        if (x < -5 || y < -5 || x > view.w + 5 || y > view.h + 5) continue;
        const sx = stage === EGG ? size * 0.7 : stage === LARVA ? size * 1.15 : size * 1.5;
        ctx.moveTo(x + sx, y);
        ctx.ellipse(x, y, sx, sx * 0.62, i, 0, 6.3);
      }
      ctx.fill();
    }
  }
  function drawMarks(ctx, nest, view, r) {
    ctx.save();
    ctx.lineWidth = 1.5 * r.dpr;
    ctx.setLineDash([5 * r.dpr, 4 * r.dpr]);
    ctx.strokeStyle = "rgba(160,240,190,0.9)";
    for (const m of nest.marks) {
      const x = m.x * view.z + view.ox;
      const y = m.y * view.z + view.oy;
      ctx.beginPath();
      if (m.kind === "chamber") ctx.ellipse(x, y, 7 * view.z, 3 * view.z, 0, 0, 6.3);
      else if (m.kind === "tunnel") {
        ctx.moveTo(x, y);
        ctx.lineTo(m.x1 * view.z + view.ox, m.y1 * view.z + view.oy);
      } else {
        ctx.moveTo(x, y);
        ctx.lineTo(x, view.oy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  function drawChamberLabels(ctx, nest, view, r) {
    if (view.z < 5) return;
    ctx.save();
    ctx.font = `${Math.round(11 * r.dpr)}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    for (const c of nest.chambers) {
      if (c.type === CH_TUNNEL || !c.dug || c.state === "collapsed") continue;
      const x = c.cx * view.z + view.ox;
      const y = (c.cy - c.ry - 1.2) * view.z + view.oy;
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillText(CHAMBER_NAMES[c.type], x + r.dpr, y + r.dpr);
      ctx.fillStyle = "rgba(255,238,205,0.85)";
      ctx.fillText(CHAMBER_NAMES[c.type], x, y);
    }
    ctx.restore();
  }
  function renderFrame(r, world) {
    r.frame++;
    r.lightBlend = easeBlend(r.lightBlend, targetBlend(r.lightingMode, r.simDaysPerSecond));
    r.shownRain = shownWeather(r.shownRain ?? world.weather.rain, world.weather.rain, r.lightBlend);
    r.shownTemp = shownWeather(r.shownTemp ?? world.weather.temp, world.weather.temp, r.lightBlend);
    clampCamera(r, world);
    const A = world.ants;
    if (r.follow >= 0) {
      if (A.alive[r.follow]) {
        const layer = A.layer[r.follow];
        if (layer === 0) {
          r.camS.x += (A.x[r.follow] - r.camS.x) * 0.15;
          r.camS.y += (A.y[r.follow] - r.camS.y) * 0.15;
          if (r.view !== "surface") r.view = "surface";
        } else if (layer === 1) {
          r.camN.x += (A.x[r.follow] - r.camN.x) * 0.15;
          r.camN.y += (A.y[r.follow] - r.camN.y) * 0.15;
          if (r.view !== "nest") r.view = "nest";
        }
      } else {
        r.follow = -1;
      }
    }
    if (r.view === "surface") renderSurface(r, world);
    else renderNest(r, world);
  }

  // src/save/save.js
  var SKIP_KEYS = /* @__PURE__ */ new Set(["cache", "tripLog", "species"]);
  var TYPED = {
    Float32Array,
    Float64Array,
    Int32Array,
    Uint32Array,
    Int16Array,
    Uint16Array,
    Int8Array,
    Uint8Array
  };
  function bytesToBase64(bytes) {
    const CHUNK2 = 32768;
    let s = "";
    for (let i = 0; i < bytes.length; i += CHUNK2) {
      s += String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK2));
    }
    return btoa(s);
  }
  function base64ToBytes(text) {
    const s = atob(text);
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function packZeros(bytes) {
    const out = [];
    let i = 0;
    while (i < bytes.length) {
      if (bytes[i] === 0) {
        let run = 1;
        while (i + run < bytes.length && bytes[i + run] === 0 && run < 65535) run++;
        out.push(0, run & 255, run >> 8);
        i += run;
      } else {
        out.push(bytes[i]);
        i++;
      }
    }
    return Uint8Array.from(out);
  }
  function unpackZeros(packed, expected) {
    const out = new Uint8Array(expected);
    let o = 0;
    for (let i = 0; i < packed.length; i++) {
      if (packed[i] === 0) {
        if (i + 2 >= packed.length) throw new Error("truncated zero run");
        o += packed[i + 1] | packed[i + 2] << 8;
        i += 2;
      } else {
        if (o >= expected) throw new Error("array overrun");
        out[o++] = packed[i];
      }
    }
    if (o !== expected) throw new Error("array length mismatch");
    return out;
  }
  function encode(value) {
    if (value === null || typeof value !== "object") {
      if (typeof value === "number" && !Number.isFinite(value)) return { $n: String(value) };
      if (Object.is(value, -0)) return { $n: "-0" };
      return value;
    }
    if (ArrayBuffer.isView(value)) {
      const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
      return { $t: value.constructor.name, n: value.length, d: bytesToBase64(packZeros(bytes)) };
    }
    if (Array.isArray(value)) return value.map(encode);
    const out = {};
    for (const k of Object.keys(value)) {
      if (SKIP_KEYS.has(k) || typeof value[k] === "function") continue;
      out[k] = encode(value[k]);
    }
    return out;
  }
  function decode(value) {
    if (value === null || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map(decode);
    if (typeof value.$n === "string") return Number(value.$n);
    if (value.$t !== void 0) {
      const Type = Object.hasOwn(TYPED, value.$t) ? TYPED[value.$t] : null;
      if (!Type || !Number.isInteger(value.n) || value.n < 0 || typeof value.d !== "string") {
        throw new Error(`bad array of type ${value.$t}`);
      }
      const bytes = unpackZeros(base64ToBytes(value.d), value.n * Type.BYTES_PER_ELEMENT);
      return new Type(bytes.buffer);
    }
    const out = {};
    for (const k of Object.keys(value)) {
      if (k === "__proto__" || k === "constructor" || k === "prototype") continue;
      out[k] = decode(value[k]);
    }
    return out;
  }
  function checksum(text) {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function refreshDerivedData(world) {
    refreshResourceGrid(world);
    const nest = world.colonies[0]?.nest;
    if (nest) rebuildNav(world, nest);
  }
  function serialiseWorld(world, meta = {}) {
    refreshDerivedData(world);
    const body = JSON.stringify(encode(world));
    return JSON.stringify({
      magic: SAVE_MAGIC,
      version: SAVE_VERSION,
      checksum: checksum(body),
      meta: {
        tick: world.tick,
        seed: world.seed,
        savedPop: world.colonies[0]?.counts.workers ?? 0,
        ...meta
      },
      body
    });
  }
  var REQUIRED_ARRAYS = [
    "x",
    "y",
    "h",
    "alive",
    "crop",
    "load",
    "state",
    "task",
    "colony",
    "layer"
  ];
  function validateWorld(w) {
    const fail = (why) => {
      throw new Error(`Save is damaged: ${why}`);
    };
    if (!w || typeof w !== "object") fail("no world");
    if (!Number.isInteger(w.tick) || w.tick < 0) fail("bad tick");
    if (!w.rng || !Array.isArray(w.rng.s) || w.rng.s.length !== 4) fail("bad rng");
    if (!w.params || typeof w.params !== "object") fail("no params");
    for (const k in w.params) if (!Number.isFinite(w.params[k])) fail(`param ${k} is not a number`);
    const s = w.surface;
    if (!s || !Number.isInteger(s.w) || !Number.isInteger(s.h) || s.w < 8 || s.h < 8)
      fail("bad surface");
    const n = s.w * s.h;
    for (const k of [
      "terrain",
      "elevation",
      "block",
      "speed",
      "persist",
      "water",
      "mound",
      "bridge"
    ]) {
      if (!s[k] || s[k].length !== n) fail(`surface.${k} has the wrong size`);
    }
    const A = w.ants;
    if (!A || !Number.isInteger(A.capacity) || A.capacity < 1) fail("no ants");
    for (const k of REQUIRED_ARRAYS)
      if (!A[k] || A[k].length !== A.capacity) fail(`ants.${k} has the wrong size`);
    if (!Number.isInteger(A.top) || A.top < 0 || A.top > A.capacity) fail("bad ant top");
    if (!Array.isArray(w.colonies) || !w.colonies.length) fail("no colonies");
    for (const c of w.colonies) {
      if (!SPECIES[c.speciesId]) fail(`unknown species ${c.speciesId}`);
      if (!c.stores || !Number.isFinite(c.stores.dry) || !Number.isFinite(c.stores.wet))
        fail("bad stores");
      if (!c.ledger || !c.counts || !c.fields && !c.extinct) fail("colony missing parts");
      if (!Array.isArray(c.entrances) || !c.entrances.length) fail("colony has no entrance");
    }
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i]) continue;
      if (A.colony[i] >= w.colonies.length) fail(`ant ${i} belongs to no colony`);
      if (!Number.isFinite(A.x[i]) || !Number.isFinite(A.y[i]) || !Number.isFinite(A.crop[i]))
        fail(`ant ${i} is corrupt`);
      if (A.layer[i] === 0) {
        if (A.x[i] < 0 || A.y[i] < 0 || A.x[i] >= s.w || A.y[i] >= s.h)
          fail(`ant ${i} is off the map`);
        if (s.block[(A.y[i] | 0) * s.w + (A.x[i] | 0)] & 1)
          fail(`ant ${i} is inside something solid`);
      } else if (A.layer[i] === 1) {
        const nest2 = w.colonies[A.colony[i]].nest;
        if (!nest2) fail(`ant ${i} is underground with no nest`);
        if (A.x[i] < 0 || A.y[i] < 0 || A.x[i] >= nest2.w || A.y[i] >= nest2.h)
          fail(`ant ${i} left the nest grid`);
        if (nest2.soil[(A.y[i] | 0) * nest2.w + (A.x[i] | 0)] !== 0) fail(`ant ${i} is buried`);
      }
    }
    const b = w.brood;
    if (!b || !b.alive || !b.x || !Number.isInteger(b.top)) fail("no brood");
    if (!Array.isArray(w.resources) || !Array.isArray(w.hazards) || !Array.isArray(w.corpses))
      fail("missing lists");
    for (const r of w.resources) {
      if (!Number.isFinite(r.x) || !Number.isFinite(r.y) || !Number.isFinite(r.amount))
        fail("bad resource");
    }
    const nest = w.colonies[0].nest;
    if (nest) {
      for (const k of ["soil", "temp", "hum", "moist", "water", "chamberId", "plan", "work"]) {
        if (!nest[k] || nest[k].length !== nest.w * nest.h) fail(`nest.${k} has the wrong size`);
      }
      if (!Array.isArray(nest.chambers) || !Array.isArray(nest.entrances)) fail("nest lists missing");
    }
  }
  function upgradeWorld(world) {
    const A = world.ants;
    const blank = createAntPool(A.capacity);
    for (const k of Object.keys(blank)) {
      if (A[k] === void 0) A[k] = blank[k];
    }
  }
  function deserialiseWorld(text) {
    let outer;
    try {
      outer = JSON.parse(text);
    } catch (e) {
      throw new Error("This is not a Formicary save: it is not valid JSON.");
    }
    if (!outer || outer.magic !== SAVE_MAGIC) throw new Error("This is not a Formicary save.");
    if (outer.version !== SAVE_VERSION) {
      throw new Error(
        `This save is from version ${outer.version}, and this game reads version ${SAVE_VERSION}.`
      );
    }
    if (typeof outer.body !== "string" || checksum(outer.body) !== outer.checksum) {
      throw new Error("Save is damaged: the checksum does not match.");
    }
    let world;
    try {
      world = decode(JSON.parse(outer.body));
    } catch (e) {
      throw new Error(`Save is damaged: ${e.message}`);
    }
    validateWorld(world);
    upgradeWorld(world);
    for (const c of world.colonies)
      c.species = { ...SPECIES[c.speciesId], ...c.speciesOverrides ?? {} };
    world.cache = { resDirty: true };
    if (world.colonies[0].nest) world.colonies[0].nest.dirty = true;
    return world;
  }
  function cloneWorld(world) {
    return deserialiseWorld(serialiseWorld(world));
  }
  var DB_NAME = "formicary";
  var STORE = "saves";
  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "name" });
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  async function storeSave(name, world, extra = {}) {
    const db = await openDb();
    const record = {
      name,
      text: serialiseWorld(world),
      at: Date.now(),
      tick: world.tick,
      history: world.stats.history.map((r) => ({
        day: r.day,
        pop: r.pop,
        stores: r.stores,
        income: r.income
      })),
      ...extra
    };
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(tx.error);
    });
  }
  async function listSaves() {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).getAll();
      req.onsuccess = () => resolve(
        req.result.map((r) => ({
          name: r.name,
          at: r.at,
          tick: r.tick,
          history: r.history,
          parent: r.parent
        }))
      );
      req.onerror = () => reject(req.error);
    });
  }
  async function loadSaveText(name) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readonly");
      const req = tx.objectStore(STORE).get(name);
      req.onsuccess = () => req.result ? resolve(req.result.text) : reject(new Error("No such save."));
      req.onerror = () => reject(req.error);
    });
  }
  async function deleteSave(name) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).delete(name);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  // src/ui/dom.js
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const k in props) {
      const v = props[k];
      if (k === "class") node.className = v;
      else if (k === "on") for (const ev in v) node.addEventListener(ev, v[ev]);
      else if (k === "style") Object.assign(node.style, v);
      else if (v !== void 0 && v !== null && v !== false) {
        if (k in node && k !== "list") node[k] = v;
        else node.setAttribute(k, v);
      }
    }
    for (const c of children.flat()) {
      if (c === null || c === void 0 || c === false) continue;
      node.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return node;
  }
  var byId = (id) => document.getElementById(id);
  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }
  function fmt(v) {
    if (v >= 1e4) return `${(v / 1e3).toFixed(1)}k`;
    return String(Math.round(v));
  }

  // src/data/sweepResults.js
  var SWEEP_SEEDS = 4;
  var SWEEP_YEARS = 2.25;
  var SWEEP_RESULTS = { "foodEvap": [[2e-4, 1], [6325e-7, 1], [16e-4, 1], [6325e-6, 1], [0.02, 1]], "homeEvap": [[1e-4, 0.75], [3162e-7, 1], [8e-4, 1], [3162e-6, 1], [0.01, 1]], "trailDiffusion": [[0, 0.75], [0.03, 1], [0.05, 1], [0.15, 1], [0.2, 1]], "depositBase": [[0.1, 1], [0.2991, 1], [1.5, 1], [2.675, 1], [8, 1]], "depositDecay": [[40, 1], [106.4, 1], [260, 1], [752.1, 1], [2e3, 1]], "senseK": [[0.01, 1], [0.04162, 1], [0.15, 1], [0.7208, 1], [3, 1]], "antSpeed": [[0.2, 0.75], [0.5, 1], [0.7, 1], [1.1, 1], [1.4, 1]], "turnNoise": [[0.02, 1], [0.05886, 1], [0.24, 1], [0.5097, 1], [1.5, 1]], "senseAngle": [[0.2, 1], [0.475, 1], [0.62, 1], [1.025, 1], [1.3, 1]], "senseDist": [[1, 1], [2.75, 0.75], [5, 1], [6.25, 1], [8, 1]], "vectorWeight": [[0, 1], [0.25, 1], [0.35, 1], [0.75, 1], [1, 0.75]], "searchRadius": [[20, 1], [70, 1], [130, 1], [170, 1], [220, 1]], "loadCapacity": [[0.5, 1], [1.625, 1], [2, 1], [3.875, 1], [5, 1]], "qualityWeight": [[0, 1], [0.75, 1], [1.2, 1], [2.25, 1], [3, 1]], "resourceAbundance": [[0.1, 0.5], [0.2515, 1], [1, 1], [1.591, 1], [4, 1]], "tandemRate": [[0, 0.75], [0.25, 1], [0.75, 1], [1, 1]], "forageNightFactor": [[0, 1], [0.25, 1], [0.75, 1], [1, 1]], "metabolism": [[1e-4, 1], [35e-5, 1], [575e-6, 1], [1525e-6, 0.75], [2e-3, 1]], "starveRate": [[2e-4, 1], [5e-4, 1], [6325e-7, 1], [6325e-6, 1], [0.02, 1]], "spoilRate": [[0, 0.75], [3e-5, 1], [125e-6, 1], [375e-6, 1], [5e-4, 1]], "dormancyMetabolism": [[0.02, 1], [0.04865, 1], [0.14, 1], [0.2878, 1], [0.7, 1]], "eggRate": [[2, 1], [4.681, 1], [7, 1], [25.64, 1], [60, 1]], "plentyLaying": [[0, 1], [1, 1], [1.5, 1], [3, 1], [4, 1]], "broodSpeed": [[0.25, 1], [0.9375, 1], [1, 1], [2.313, 1], [3, 1]], "larvaFood": [[0.3, 1], [0.975, 1], [1.3, 1], [2.325, 1], [3, 0.75]], "workerLifespan": [[15, 1], [65, 1], [86.25, 1], [228.8, 1], [300, 1]], "queenLifespan": [[2, 1], [11.5, 1], [15, 1], [30.5, 1], [40, 1]], "soldierFraction": [[0, 1], [0.06, 1], [0.125, 1], [0.375, 1], [0.5, 0.75]], "thresholdNoise": [[0, 1], [0.25, 1], [0.28, 1], [0.75, 1], [1, 1]], "taskReinforce": [[0, 1], [35e-4, 1], [75e-4, 1], [0.0225, 1], [0.03, 1]], "taskPeriod": [[10, 1], [27.83, 1], [70, 1], [215.6, 1], [600, 1]], "forageDrive": [[0.2, 1], [1, 1], [1.15, 1], [3.05, 1], [4, 1]], "nurseDrive": [[0.2, 1], [1, 1], [1.15, 1], [3.05, 1], [4, 1]], "digDrive": [[0.1, 1], [0.2515, 1], [1, 1], [1.591, 1], [4, 1]], "guardDrive": [[0.1, 1], [0.2515, 1], [1, 1], [1.591, 1], [4, 1]], "diseaseTransmission": [[0, 1], [0.012, 1], [0.05, 1], [0.15, 1], [0.2, 1]], "diseaseProgress": [[1e-5, 1], [3761e-8, 1], [12e-5, 1], [5318e-7, 1], [2e-3, 1]], "groomEffect": [[0, 1], [0.05, 1], [0.075, 1], [0.225, 1], [0.3, 1]], "digRate": [[0.01, 1], [0.02783, 1], [0.09, 1], [0.2156, 1], [0.6, 1]], "caveInRisk": [[0, 1], [8e-3, 1], [0.05, 1], [0.15, 1], [0.2, 1]], "moistureGain": [[0, 1], [0.5, 1], [1.5, 1], [2, 1]], "hazardRate": [[0, 1], [1, 1], [1.25, 1], [3.75, 1], [5, 1]], "predatorStrength": [[0.2, 1], [1, 1], [1.15, 1], [3.05, 1], [4, 1]], "antAttack": [[5e-3, 1], [0.01257, 1], [0.02, 1], [0.07953, 1], [0.2, 1]], "rivalGrowth": [[0, 1], [1, 1], [3, 1], [4, 1]], "rivalAggression": [[0, 1], [1, 1], [3, 1], [4, 1]], "rainFrequency": [[0, 1], [1, 1], [3, 0.25], [4, 0.25]], "winterSeverity": [[0, 1], [0.625, 1], [1, 1], [1.875, 1], [2.5, 1]] };

  // src/data/worldOptions.js
  var WORLD_PRESETS = [
    {
      id: "gentle",
      label: "Gentle",
      text: "More food, milder winters, fewer predators, and one quiet neighbour.",
      rivals: 1,
      params: {
        resourceAbundance: 1.4,
        hazardRate: 0.5,
        predatorStrength: 0.7,
        rivalAggression: 0.5,
        rivalGrowth: 0.7,
        winterSeverity: 0.7,
        rainFrequency: 0.8
      }
    },
    {
      id: "standard",
      label: "Standard",
      text: "The world the game was tuned for, with two neighbours.",
      rivals: 2,
      params: {}
    },
    {
      id: "harsh",
      label: "Harsh",
      text: "Less food, hard winters, more storms and predators, and three hostile neighbours.",
      rivals: 3,
      params: {
        resourceAbundance: 0.75,
        hazardRate: 1.6,
        predatorStrength: 1.3,
        rivalAggression: 1.6,
        rivalGrowth: 1.3,
        winterSeverity: 1.3,
        rainFrequency: 1.3
      }
    }
  ];
  var MAP_SIZES = [
    {
      id: "standard",
      label: "Standard",
      side: SURFACE_W,
      text: "A corner of a garden. Neighbours are close, and everything overlaps."
    },
    {
      id: "large",
      label: "Large",
      side: SURFACE_W * 2,
      text: "Four times the ground, with room for daughter colonies to spread."
    },
    {
      id: "huge",
      label: "Huge",
      side: SURFACE_W * 3,
      text: "Nine times the ground. Most of it stays unexplored for years, and it uses far more memory."
    }
  ];
  var CUSTOM_PRESET = "custom";
  var DEFAULT_WORLD_CHOICE = { preset: "standard", map: "standard", rivals: 2, params: {} };
  var mapById = (id) => MAP_SIZES.find((m) => m.id === id) ?? MAP_SIZES[0];
  var rivalCapOfMap = (id) => {
    const { side } = mapById(id);
    return rivalCapFor(side, side);
  };
  var WARN_BELOW_SURVIVAL = 0.75;
  var LOG_RANGE_RATIO = 20;
  var SLIDER_STEPS = 1e3;
  var presetById = (id) => WORLD_PRESETS.find((p) => p.id === id);
  function choiceFromPreset(id, map = DEFAULT_WORLD_CHOICE.map) {
    const p = presetById(id) ?? presetById(DEFAULT_WORLD_CHOICE.preset);
    const m = mapById(map);
    const rivals = Math.min(rivalCapOfMap(m.id), Math.round(p.rivals * m.side / SURFACE_W));
    return { preset: p.id, map: m.id, rivals, params: { ...p.params } };
  }
  function cleanWorldChoice(raw) {
    const c = raw && typeof raw === "object" ? raw : {};
    const custom = c.preset === CUSTOM_PRESET;
    const map = mapById(c.map).id;
    if (!custom && !presetById(c.preset)) return choiceFromPreset(DEFAULT_WORLD_CHOICE.preset, map);
    const fallback = choiceFromPreset(custom ? DEFAULT_WORLD_CHOICE.preset : c.preset, map);
    const rivals = Number.isInteger(c.rivals) ? c.rivals : fallback.rivals;
    const params = {};
    if (custom && c.params && typeof c.params === "object") {
      const clean = defaultParams(c.params);
      for (const t of TUNABLES) if (clean[t.key] !== t.def) params[t.key] = clean[t.key];
    }
    return {
      preset: custom ? CUSTOM_PRESET : c.preset,
      map,
      rivals: Math.min(rivalCapOfMap(map), Math.max(0, rivals)),
      params: custom ? params : fallback.params
    };
  }
  function worldOptionsFrom(choice) {
    const c = cleanWorldChoice(choice);
    const { side } = mapById(c.map);
    return { rivals: c.rivals, params: { ...c.params }, w: side, h: side };
  }
  var isLogScale = (t) => t.min > 0 && t.max / t.min > LOG_RANGE_RATIO;
  function sliderToValue(t, position) {
    const f = Math.min(1, Math.max(0, position / SLIDER_STEPS));
    return isLogScale(t) ? t.min * Math.pow(t.max / t.min, f) : t.min + (t.max - t.min) * f;
  }
  function valueToSlider(t, value) {
    const v = Math.min(t.max, Math.max(t.min, value));
    const f = isLogScale(t) ? Math.log(v / t.min) / Math.log(t.max / t.min) : (v - t.min) / (t.max - t.min);
    return Math.round(f * SLIDER_STEPS);
  }
  function tunableLabel(key) {
    const words = key.replace(/([A-Z])/g, " $1").toLowerCase();
    return words[0].toUpperCase() + words.slice(1);
  }
  function sweepWarning(key, value) {
    const points = SWEEP_RESULTS[key];
    if (!points?.length) return null;
    let nearest = points[0];
    for (const p of points) {
      if (Math.abs(p[0] - value) < Math.abs(nearest[0] - value)) nearest = p;
    }
    if (nearest[1] >= WARN_BELOW_SURVIVAL) return null;
    const alive2 = Math.round(nearest[1] * SWEEP_SEEDS);
    return `In testing near this value, ${alive2} of ${SWEEP_SEEDS} colonies were alive after ${SWEEP_YEARS} years.`;
  }

  // src/data/prefs.js
  var LIGHTING_MODES = [
    {
      id: "steady",
      label: "Steady at high speed",
      text: "Day and night show at normal speeds, and fade to steady daylight from about 8x, so that fast play does not flicker."
    },
    {
      id: "full",
      label: "Always on",
      text: "Day and night show at every speed. At the highest speeds the whole screen pulses about twice a second."
    },
    {
      id: "off",
      label: "Off, always daylight",
      text: "The picture stays in daylight. Ants still keep their own hours, because this only changes what you see."
    }
  ];
  var QUALITY_MODES = [
    {
      id: "auto",
      label: "Automatic",
      text: "Drops the decorative effects if the frame rate falls, and brings them back when it can."
    },
    { id: "high", label: "High", text: "Keeps every effect, even if the frame rate suffers." },
    { id: "low", label: "Low", text: "Leaves out the decorative effects. Nothing you need is lost." }
  ];
  var DEFAULT_PREFS = {
    volume: 1,
    muted: false,
    lighting: "steady",
    quality: "auto",
    hints: true,
    minimap: true,
    world: DEFAULT_WORLD_CHOICE
  };
  var oneOf = (list, v, fallback) => list.some((m) => m.id === v) ? v : fallback;
  function cleanPrefs(raw) {
    const p = raw && typeof raw === "object" ? raw : {};
    const volume = typeof p.volume === "number" && Number.isFinite(p.volume) ? p.volume : 1;
    return {
      volume: Math.min(1, Math.max(0, volume)),
      muted: p.muted === true,
      lighting: oneOf(LIGHTING_MODES, p.lighting, DEFAULT_PREFS.lighting),
      quality: oneOf(QUALITY_MODES, p.quality, DEFAULT_PREFS.quality),
      hints: p.hints !== false,
      minimap: p.minimap !== false,
      world: cleanWorldChoice(p.world)
    };
  }

  // src/ui/settings.js
  var STORAGE_KEY = "formicary.prefs";
  function loadPrefs() {
    try {
      return cleanPrefs(JSON.parse(localStorage.getItem(STORAGE_KEY)));
    } catch {
      return cleanPrefs(null);
    }
  }
  function savePrefs(prefs) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
    }
  }
  function applyPrefs(app) {
    const p = app.prefs;
    app.renderer.lightingMode = p.lighting;
    app.renderer.qualityMode = p.quality;
    setSound(app.audio, p.volume, p.muted);
    if (app.ui?.mute) app.ui.mute.textContent = p.muted ? "Sound off" : "Sound on";
    if (!p.hints) app.onboarding.done = true;
  }
  function setPref(app, key, value) {
    app.prefs = cleanPrefs({ ...app.prefs, [key]: value });
    savePrefs(app.prefs);
    applyPrefs(app);
  }
  function choiceRow(app, key, label, modes) {
    const note = el("div", { class: "note" });
    const show = () => {
      note.textContent = modes.find((m) => m.id === app.prefs[key]).text;
    };
    const select = el(
      "select",
      {
        "aria-label": label,
        "data-pref": key,
        on: {
          change: (e) => {
            setPref(app, key, e.target.value);
            show();
          }
        }
      },
      modes.map((m) => el("option", { value: m.id }, m.label))
    );
    select.value = app.prefs[key];
    show();
    return el(
      "div",
      { class: "setting" },
      el("div", { class: "row" }, el("b", {}, label), select),
      note
    );
  }
  function checkRow(app, key, label, text) {
    const box = el("input", {
      type: "checkbox",
      checked: app.prefs[key],
      "data-pref": key,
      on: {
        change: (e) => {
          app.resumeAudio();
          setPref(app, key, e.target.checked);
        }
      }
    });
    return el(
      "div",
      { class: "setting" },
      el("label", { class: "row" }, el("b", {}, label), box),
      el("div", { class: "note" }, text)
    );
  }
  function volumeRow(app) {
    const out = el("span", {}, `${Math.round(app.prefs.volume * 100)}%`);
    const input = el("input", {
      type: "range",
      min: "0",
      max: "100",
      step: "1",
      value: String(Math.round(app.prefs.volume * 100)),
      "aria-label": "Volume",
      "data-pref": "volume",
      on: {
        input: (e) => {
          app.resumeAudio();
          setPref(app, "volume", Number(e.target.value) / 100);
          out.textContent = `${e.target.value}%`;
        }
      }
    });
    return el(
      "div",
      { class: "setting slider" },
      el("label", {}, el("span", {}, "Volume"), out),
      input
    );
  }
  function fill2(app) {
    const box = byId("settings");
    clear(box);
    box.append(
      el(
        "div",
        { class: "card" },
        el("h1", {}, "Settings"),
        el(
          "p",
          { class: "tag" },
          "These change how the game looks and sounds here, never the colony."
        ),
        el("h2", {}, "Picture"),
        choiceRow(app, "lighting", "Day and night lighting", LIGHTING_MODES),
        choiceRow(app, "quality", "Graphics quality", QUALITY_MODES),
        el(
          "div",
          { class: "setting" },
          el(
            "div",
            { class: "row" },
            el("b", {}, "Hide the interface"),
            el(
              "button",
              {
                disabled: !app.world,
                on: {
                  click: () => {
                    showSettings(app, false);
                    app.setTerrarium(true);
                  }
                }
              },
              "Hide now"
            )
          ),
          el("div", { class: "note" }, "Press U at any time to hide it or bring it back.")
        ),
        checkRow(
          app,
          "minimap",
          "Minimap",
          "Shown on Large and Huge maps. Click or drag on it to move the view."
        ),
        el("h2", {}, "Sound"),
        volumeRow(app),
        checkRow(app, "muted", "Mute", "The same as the sound button in the top bar."),
        el("h2", {}, "Help"),
        checkRow(
          app,
          "hints",
          "Suggested experiments",
          "The short hints shown at the start of a new colony."
        ),
        el(
          "div",
          { class: "row", style: { marginTop: "14px" } },
          el(
            "button",
            {
              on: {
                click: () => {
                  app.prefs = cleanPrefs({ ...DEFAULT_PREFS, world: app.prefs.world });
                  savePrefs(app.prefs);
                  applyPrefs(app);
                  fill2(app);
                }
              }
            },
            "Back to defaults"
          ),
          el(
            "button",
            { "data-settings-done": "yes", on: { click: () => showSettings(app, false) } },
            "Done"
          )
        )
      )
    );
  }
  function showSettings(app, on) {
    app.ui.settingsOpen = on;
    byId("settings").classList.toggle("hidden", !on);
    if (on) fill2(app);
  }
  function attachSettingsKeys(app) {
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && app.ui.settingsOpen) showSettings(app, false);
    });
  }

  // src/ui/menu.js
  function randomSeed() {
    return Math.floor(Math.random() * 1e6);
  }
  var showNumber = (v) => String(Number(v.toPrecision(3)));
  function tunableRow(app, t, values, onChange) {
    const out = el("span", {});
    const warn = el("div", { class: "warn" });
    const show = () => {
      out.textContent = showNumber(values[t.key]);
      warn.textContent = sweepWarning(t.key, values[t.key]) ?? "";
    };
    const input = el("input", {
      type: "range",
      min: "0",
      max: String(SLIDER_STEPS),
      step: "1",
      value: String(valueToSlider(t, values[t.key])),
      "aria-label": tunableLabel(t.key),
      "data-tunable": t.key,
      on: {
        input: (e) => {
          values[t.key] = sliderToValue(t, Number(e.target.value));
          show();
          onChange();
        }
      }
    });
    show();
    return el(
      "div",
      { class: "slider" },
      el("label", {}, el("span", {}, tunableLabel(t.key)), out),
      input,
      el("div", { class: "note" }, t.effect),
      warn
    );
  }
  function worldOptions(app) {
    const box = el("div", {});
    const note = el("div", { class: "note" });
    const presetSel = el(
      "select",
      {
        "aria-label": "World preset",
        "data-world": "preset",
        on: {
          change: (e) => {
            if (e.target.value !== CUSTOM_PRESET)
              app.setPref("world", choiceFromPreset(e.target.value, app.prefs.world.map));
            draw();
          }
        }
      },
      WORLD_PRESETS.map((p) => el("option", { value: p.id }, p.label)),
      el("option", { value: CUSTOM_PRESET }, "Custom")
    );
    const rivalSel = el("select", {
      "aria-label": "Rival colonies",
      "data-world": "rivals",
      on: {
        change: (e) => {
          app.setPref("world", {
            ...app.prefs.world,
            preset: CUSTOM_PRESET,
            rivals: Number(e.target.value)
          });
          draw();
        }
      }
    });
    const mapNote = el("div", { class: "note" });
    const mapSel = el(
      "select",
      {
        "aria-label": "Map size",
        "data-world": "map",
        on: {
          change: (e) => {
            const choice = app.prefs.world;
            const map = e.target.value;
            app.setPref(
              "world",
              choice.preset === CUSTOM_PRESET ? { ...choice, map } : choiceFromPreset(choice.preset, map)
            );
            draw();
          }
        }
      },
      MAP_SIZES.map((m) => el("option", { value: m.id }, `${m.label}, ${m.side} across`))
    );
    const advanced = el("div", {});
    const details = el(
      "details",
      {},
      el("summary", { style: { cursor: "pointer" } }, "Advanced: every value in the simulation"),
      advanced
    );
    function draw() {
      const choice = app.prefs.world;
      presetSel.value = choice.preset;
      mapSel.value = choice.map;
      mapNote.textContent = mapById(choice.map).text;
      clear(rivalSel);
      for (let k = 0; k <= rivalCapOfMap(choice.map); k++)
        rivalSel.append(el("option", { value: String(k) }, String(k)));
      rivalSel.value = String(choice.rivals);
      note.textContent = presetById(choice.preset)?.text ?? "Your own world. Scenarios keep their own rules.";
      clear(advanced);
      const values = defaultParams(choice.params);
      const changed = () => {
        const params = {};
        for (const t of TUNABLES) if (values[t.key] !== t.def) params[t.key] = values[t.key];
        app.setPref("world", { ...app.prefs.world, preset: CUSTOM_PRESET, params });
        presetSel.value = CUSTOM_PRESET;
        note.textContent = "Your own world. Scenarios keep their own rules.";
      };
      advanced.append(
        el(
          "p",
          { class: "note" },
          "Warnings come from the sensitivity sweep, which ran each value alone, with four colonies. Combinations are untested, which is half the fun."
        )
      );
      for (const group of GROUP_ORDER) {
        advanced.append(el("h3", {}, group));
        for (const t of TUNABLES) {
          if (t.group === group) advanced.append(tunableRow(app, t, values, changed));
        }
      }
    }
    box.append(
      el("div", { class: "row" }, el("b", {}, "World"), presetSel),
      note,
      el("div", { class: "row", style: { marginTop: "6px" } }, el("b", {}, "Map size"), mapSel),
      mapNote,
      el(
        "div",
        { class: "row", style: { margin: "6px 0" } },
        el("b", {}, "Rival colonies"),
        rivalSel
      ),
      details
    );
    draw();
    return box;
  }
  function speciesEditor(app, seed, fail) {
    const choices = {};
    const cost = el("span", { class: "note" });
    const update = () => {
      const d = designSpecies(choices);
      cost.textContent = `Every ant will burn food at ${Math.round(d.burn * 100)}% of the usual rate.`;
    };
    const rows = DESIGN_TRAITS.map((t) => {
      const out = el("span", {}, "");
      const input = el("input", {
        type: "range",
        min: String(t.min),
        max: String(t.max),
        step: "0.05",
        value: String(SPECIES.player[t.key]),
        "aria-label": t.label,
        on: {
          input: (e) => {
            choices[t.key] = Number(e.target.value);
            out.textContent = e.target.value;
            update();
          }
        }
      });
      out.textContent = String(SPECIES.player[t.key]);
      return el(
        "div",
        { class: "slider", title: t.text },
        el("label", {}, el("span", {}, t.label), out),
        input
      );
    });
    const name = el("input", {
      type: "text",
      placeholder: "Name your species",
      "aria-label": "Species name",
      maxLength: 40
    });
    update();
    return el(
      "details",
      {},
      el(
        "summary",
        { style: { cursor: "pointer" } },
        "Choose its traits. Every advantage has a cost."
      ),
      el("div", { class: "row", style: { margin: "6px 0" } }, name),
      ...rows,
      el(
        "div",
        { class: "row" },
        cost,
        el(
          "button",
          {
            "data-start": "designed",
            on: {
              click: () => app.newGame({
                seed: seed(),
                mode: "sandbox",
                ...worldOptionsFrom(app.prefs.world),
                species: { ...choices, name: name.value }
              }).catch(fail)
            }
          },
          "Found this colony"
        )
      )
    );
  }
  function buildMenu(app) {
    const menu = byId("menu");
    clear(menu);
    const seedInput = el("input", {
      type: "number",
      min: "0",
      value: String(randomSeed()),
      "aria-label": "Seed",
      style: { maxWidth: "140px" }
    });
    const seed = () => {
      const v = Number(seedInput.value);
      return Number.isFinite(v) ? Math.floor(v) : randomSeed();
    };
    const fail = (e) => app.toast(`That did not work: ${e.message}`);
    const start = (label, text, onClick, id) => el(
      "button",
      { "data-start": id, on: { click: onClick } },
      el("b", {}, label),
      el("span", {}, text)
    );
    const fileInput = el("input", {
      type: "file",
      accept: ".json,application/json",
      class: "hidden",
      on: {
        change: (e) => {
          const f = e.target.files[0];
          if (!f) return;
          const reader = new FileReader();
          reader.onload = () => app.loadText(String(reader.result));
          reader.readAsText(f);
        }
      }
    });
    const resume = el(
      "button",
      { class: "hidden", on: { click: () => showMenu(app, false) } },
      "Back to the colony"
    );
    app.ui = app.ui ?? {};
    app.ui.resume = resume;
    menu.append(
      el(
        "div",
        { class: "card" },
        el("h1", {}, "Formicary"),
        el(
          "p",
          { class: "tag" },
          "Ants are simple. The colony is not. You are a gardener, not a general."
        ),
        el(
          "div",
          { class: "row" },
          el("h2", {}, "A new colony"),
          el(
            "button",
            { "data-open-settings": "menu", on: { click: () => showSettings(app, true) } },
            "Settings"
          )
        ),
        el(
          "div",
          { class: "choices" },
          start(
            "A lone queen",
            "Begin as the first day of a colony. Sandbox rules, all tools free.",
            () => app.newGame({ seed: seed(), mode: "sandbox", ...worldOptionsFrom(app.prefs.world) }).catch(fail),
            "sandbox"
          ),
          start(
            "An established colony",
            "Start with a working nest and sixty workers.",
            () => app.newGame({
              seed: seed(),
              mode: "sandbox",
              start: "established",
              workers: 60,
              ...worldOptionsFrom(app.prefs.world)
            }).catch(fail),
            "established"
          ),
          start(
            "Terrarium",
            "No interface and no goals. Watch the colony run itself.",
            () => app.newGame({ seed: seed(), mode: "terrarium", ...worldOptionsFrom(app.prefs.world) }).catch(fail),
            "terrarium"
          )
        ),
        el(
          "div",
          { class: "row", style: { marginTop: "8px" } },
          el("span", { class: "note" }, "Seed: the same number grows the same world."),
          seedInput
        ),
        el("h2", {}, "The world"),
        worldOptions(app),
        el("h2", {}, "Design a species"),
        speciesEditor(app, seed, fail),
        el("h2", {}, "Scenarios"),
        el(
          "div",
          { class: "choices" },
          SCENARIOS.map(
            (s) => start(s.title, s.goal, () => app.newScenario(s.id, seed()).catch(fail), s.id)
          )
        ),
        el("h2", {}, "Saved colonies"),
        el(
          "div",
          { class: "row" },
          el("span", { class: "note" }, "Saves and branches are in the Saves tab of a running game."),
          el(
            "span",
            {},
            resume,
            " ",
            el("button", { on: { click: () => fileInput.click() } }, "Import a file"),
            fileInput
          )
        ),
        el("div", { id: "menu-saves", class: "choices", style: { marginTop: "7px" } })
      )
    );
  }
  async function fillSaves(app) {
    const box = byId("menu-saves");
    clear(box);
    let saves = [];
    try {
      saves = await app.listSaves();
    } catch (e) {
      box.append(
        el(
          "span",
          { class: "note" },
          "Saved games are not available in this browser mode. Export and Import still work."
        )
      );
      return;
    }
    saves.sort((a, b) => b.at - a.at);
    for (const s of saves.slice(0, 6)) {
      box.append(
        el(
          "button",
          { on: { click: () => app.loadNamed(s.name) } },
          el("b", {}, s.name),
          el("span", {}, `Day ${Math.floor(s.tick / 600)}`)
        )
      );
    }
  }
  function showMenu(app, on) {
    byId("menu").classList.toggle("hidden", !on);
    if (on) {
      app.wasPaused = app.paused;
      app.paused = true;
      app.ui?.resume?.classList.toggle("hidden", !app.world);
      fillSaves(app);
    }
  }

  // src/ui/hud.js
  var WEATHER_WORDS = {
    clear: "clear",
    cloudy: "cloudy",
    rain: "rain",
    storm: "storm",
    windy: "windy",
    heatwave: "heatwave",
    coldsnap: "cold snap",
    drought: "drought"
  };
  var stats;
  var SPEEDS = [1, 2, 4, 8, 16, 32, 64];
  function buildHud(app) {
    const hud = byId("hud");
    clear(hud);
    stats = {
      date: el("span", { class: "stat" }),
      weather: el("span", { class: "stat" }),
      pop: el("span", { class: "stat", title: "Workers and soldiers" }),
      brood: el("span", { class: "stat", title: "Eggs, larvae and pupae" }),
      food: el("span", { class: "stat", title: "Food in store" }),
      speed: el("span", { class: "stat", title: "Actual simulation speed" })
    };
    app.ui = app.ui ?? {};
    const pause = el(
      "button",
      { title: "Pause or resume (space)", on: { click: () => app.paused = !app.paused } },
      "Pause"
    );
    const stepBtn = el("button", { title: "Run one tick", on: { click: () => app.step() } }, "Step");
    const speedSel = el(
      "select",
      {
        title: "Speed",
        on: {
          change: (e) => {
            app.speed = Number(e.target.value);
            app.timelapse = false;
            app.paused = false;
          }
        }
      },
      SPEEDS.map((s) => el("option", { value: String(s) }, `${s}x`))
    );
    const lapse = el(
      "button",
      {
        title: "Timelapse: run as fast as the machine can, for watching seasons pass",
        on: {
          click: () => {
            app.timelapse = !app.timelapse;
            if (app.timelapse) {
              app.speed = 64;
              app.paused = false;
            }
          }
        }
      },
      "Timelapse"
    );
    const viewBtn = el(
      "button",
      { title: "Switch view (V)", on: { click: () => switchView(app) } },
      "Nest view"
    );
    const heat = el("select", {
      title: "Heatmap",
      "aria-label": "Heatmap",
      on: {
        change: (e) => {
          if (app.renderer.view === "surface") app.renderer.heatmap = e.target.value;
          else app.renderer.nestHeatmap = e.target.value;
        }
      }
    });
    const antEye = el(
      "button",
      {
        title: "Ant-eye zoom: go right in close",
        on: {
          click: () => {
            const r = app.renderer;
            const cam = r.view === "surface" ? r.camS : r.camN;
            cam.z = cam.z >= 14 ? r.view === "surface" ? 4 : 7 : 26;
          }
        }
      },
      "Ant eye"
    );
    const mute = el(
      "button",
      {
        title: "Sound on or off",
        on: {
          click: () => {
            app.resumeAudio();
            app.setPref("muted", !app.prefs.muted);
          }
        }
      },
      "Sound on"
    );
    app.ui.mute = mute;
    const settings = el(
      "button",
      { "data-open-settings": "hud", on: { click: () => showSettings(app, true) } },
      "Settings"
    );
    const menu = el("button", { on: { click: () => showMenu(app, true) } }, "Menu");
    hud.append(
      el("div", { class: "bar" }, stats.date, stats.weather),
      el("div", { class: "bar" }, stats.pop, stats.brood, stats.food),
      el("div", { class: "bar" }, pause, stepBtn, speedSel, lapse, stats.speed),
      el("div", { class: "bar" }, viewBtn, heat, antEye),
      el("div", { class: "bar" }, mute, settings, menu)
    );
    app.ui.pause = pause;
    app.ui.speedSel = speedSel;
    app.ui.viewBtn = viewBtn;
    app.ui.heat = heat;
    app.ui.lapse = lapse;
    fillHeat(app);
  }
  function fillHeat(app) {
    const heat = app.ui.heat;
    clear(heat);
    const surface = app.renderer.view === "surface";
    const list = surface ? HEATMAPS : NEST_HEATMAPS;
    for (const k in list)
      heat.append(el("option", { value: k }, k === "none" ? "Heatmap: off" : list[k].label));
    heat.value = surface ? app.renderer.heatmap : app.renderer.nestHeatmap;
  }
  function switchView(app) {
    app.renderer.follow = -1;
    app.renderer.view = app.renderer.view === "surface" ? "nest" : "surface";
    app.ui.viewBtn.textContent = app.renderer.view === "surface" ? "Nest view" : "Surface view";
    fillHeat(app);
    app.refreshTools?.();
  }
  function renderHud(app) {
    const w = app.world;
    if (!w) return;
    const height = byId("hud").offsetHeight;
    if (height && height !== app.ui.hudHeight) {
      app.ui.hudHeight = height;
      document.documentElement.style.setProperty("--hud-h", `${height}px`);
    }
    const c = w.colonies[0].counts;
    const colony = w.colonies[0];
    stats.date.textContent = dateString(w.tick);
    stats.weather.textContent = `${Math.round(w.weather.temp)}\xB0, ${WEATHER_WORDS[w.weather.kind] ?? w.weather.kind}`;
    stats.pop.textContent = `Ants ${fmt(c.workers + c.soldiers)}${c.queens ? "" : ", no queen"}`;
    stats.brood.textContent = `Brood ${fmt(c.eggs + c.larvae + c.pupae)}`;
    stats.food.textContent = `Food ${fmt(colony.stores.dry + colony.stores.wet)}`;
    stats.speed.textContent = app.paused ? "paused" : `${app.measuredSpeed.toFixed(1)}x`;
    app.ui.pause.textContent = app.paused ? "Play" : "Pause";
    app.ui.pause.classList.toggle("on", app.paused);
    app.ui.lapse.classList.toggle("on", app.timelapse);
    if (document.activeElement !== app.ui.speedSel) app.ui.speedSel.value = String(app.speed);
    const expected = app.renderer.view === "surface" ? "Nest view" : "Surface view";
    if (app.ui.viewBtn.textContent !== expected) {
      app.ui.viewBtn.textContent = expected;
      fillHeat(app);
      app.refreshTools?.();
    }
  }

  // src/ui/input.js
  var PICK_RADIUS_PX = 18;
  var PAINT_SPACING = 0.6;
  var FOOD_AMOUNT = 60;
  var MARKER_RADIUS = 1.5;
  var MARKER_STRENGTH = 12;
  var DRAG_TOOLS = /* @__PURE__ */ new Set(["barrier", "unbarrier", "plank", "markTunnel"]);
  var PAINT_TOOLS = /* @__PURE__ */ new Set(["attract", "repel", "nogo"]);
  function activeCam(app) {
    return app.renderer.view === "surface" ? app.renderer.camS : app.renderer.camN;
  }
  function localPoint(app, e) {
    const dpr = app.renderer.dpr;
    return { x: e.clientX * dpr, y: e.clientY * dpr };
  }
  function worldPoint(app, e) {
    const p = localPoint(app, e);
    return screenToWorld(app.renderer, p.x, p.y, activeCam(app));
  }
  function pickAnt(app, e) {
    const A = app.world.ants;
    const r = app.renderer;
    const layer = r.view === "surface" ? 0 : 1;
    const cam = activeCam(app);
    const w = worldPoint(app, e);
    const reach = PICK_RADIUS_PX * r.dpr / cam.z;
    let best = -1;
    let bestD = reach * reach;
    for (let i = 0; i < A.top; i++) {
      if (!A.alive[i] || A.layer[i] !== layer) continue;
      const dx = A.x[i] - w.x;
      const dy = A.y[i] - w.y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }
  function chamberAt(app, w) {
    const nest = app.world.colonies[0].nest;
    if (w.x < 0 || w.y < 0 || w.x >= nest.w || w.y >= nest.h) return null;
    const id = nest.chamberId[(w.y | 0) * nest.w + (w.x | 0)];
    if (id > 0) return nest.chambers.find((c) => c.id === id) ?? null;
    let best = null;
    let bestD = 8;
    for (const c of nest.chambers) {
      if (c.state !== "ready" || c.type === 9) continue;
      const d = Math.hypot(c.cx - w.x, c.cy - w.y);
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    return best;
  }
  function paintAt(app, w) {
    const field = app.tool;
    issue(app.world, { type: "paint", field, x: w.x, y: w.y, r: app.brushSize, amount: 3 });
  }
  function clickTool(app, e) {
    const world = app.world;
    const w = worldPoint(app, e);
    switch (app.tool) {
      case "inspect": {
        const ant = pickAnt(app, e);
        app.renderer.selected = ant;
        app.renderer.selectedGen = ant >= 0 ? app.world.ants.gen[ant] : 0;
        if (ant < 0) app.renderer.follow = -1;
        break;
      }
      case "marker":
        issue(world, {
          type: "paint",
          field: "attract",
          x: w.x,
          y: w.y,
          r: MARKER_RADIUS,
          amount: MARKER_STRENGTH
        });
        break;
      case "markEntrance": {
        const door = world.colonies[0].nest.entrances[0];
        const sx = door.sx + (w.x - door.nx) * 2;
        issue(world, { type: "moveEntrance", x: sx, y: door.sy, keepOld: true });
        app.toast("A new door is planned. Diggers must cut it first.");
        break;
      }
      case "food":
        issue(world, { type: "placeFood", kind: "seed", x: w.x, y: w.y, amount: FOOD_AMOUNT });
        break;
      case "expedition":
        issue(world, { type: "expedition", x: w.x, y: w.y });
        app.toast("A scented road has been laid. More scouts are heading out.");
        break;
      case "counter":
        issue(world, { type: "counterPest", x: w.x, y: w.y });
        break;
      case "entrance":
        issue(world, { type: "moveEntrance", x: w.x, y: w.y });
        app.toast("A new door is planned. Diggers must cut it before it opens.");
        break;
      case "markChamber":
        issue(world, { type: "mark", kind: "chamber", chamberType: app.chamberType, x: w.x, y: w.y });
        app.toast("Marked. Diggers will come when they can.");
        break;
      case "markVent":
        issue(world, { type: "mark", kind: "vent", x: w.x, y: w.y });
        app.toast("Shaft marked.");
        break;
      case "relocate": {
        const room = chamberAt(app, w);
        if (room) {
          issue(world, { type: "relocateBrood", chamberId: room.id });
          app.toast("Nurses will carry the brood there.");
        } else {
          app.toast("Click on a chamber.");
        }
        break;
      }
      default:
        break;
    }
  }
  function endDrag(app, start, e) {
    const world = app.world;
    const w = worldPoint(app, e);
    const line2 = {
      x0: Math.round(start.x),
      y0: Math.round(start.y),
      x1: Math.round(w.x),
      y1: Math.round(w.y)
    };
    if (app.tool === "barrier") issue(world, { type: "barrier", ...line2 });
    else if (app.tool === "unbarrier") issue(world, { type: "barrier", ...line2, remove: true });
    else if (app.tool === "plank") issue(world, { type: "plank", ...line2 });
    else if (app.tool === "markTunnel") {
      issue(world, { type: "mark", kind: "tunnel", x: start.x, y: start.y, x1: w.x, y1: w.y });
      app.toast("Tunnel marked.");
    }
  }
  function attachInput(app) {
    const canvas = app.renderer.canvas;
    const pointers = /* @__PURE__ */ new Map();
    let pinch = null;
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      if (!app.world) return;
      app.resumeAudio();
      canvas.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: activeCam(app).z };
        drag = null;
        return;
      }
      const start = worldPoint(app, e);
      const panning = e.button === 1 || e.button === 2 || app.tool === "inspect" || e.shiftKey;
      drag = {
        mode: panning ? "pan" : DRAG_TOOLS.has(app.tool) ? "line" : PAINT_TOOLS.has(app.tool) ? "paint" : "click",
        sx: e.clientX,
        sy: e.clientY,
        moved: 0,
        start,
        last: start
      };
      if (drag.mode === "paint") paintAt(app, start);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!app.world) return;
      if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = app.renderer;
      const cam = activeCam(app);
      if (pinch && pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        cam.z = pinch.z * (Math.hypot(a.x - b.x, a.y - b.y) / Math.max(1, pinch.d));
        return;
      }
      const w = worldPoint(app, e);
      if (!drag) {
        if (PAINT_TOOLS.has(app.tool)) r.ghost = { x: w.x, y: w.y, r: app.brushSize };
        else if (app.tool === "markChamber") r.ghost = { x: w.x, y: w.y, rx: 7, ry: 3 };
        else r.ghost = null;
        return;
      }
      drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (drag.mode === "pan") {
        cam.x -= e.movementX * r.dpr / cam.z;
        cam.y -= e.movementY * r.dpr / cam.z;
        if (drag.moved > 4) r.follow = -1;
      } else if (drag.mode === "paint") {
        r.ghost = { x: w.x, y: w.y, r: app.brushSize };
        const spacing = Math.max(1, app.brushSize * PAINT_SPACING);
        if (Math.hypot(w.x - drag.last.x, w.y - drag.last.y) > spacing) {
          paintAt(app, w);
          drag.last = w;
        }
      } else if (drag.mode === "line") {
        r.ghost = { x: drag.start.x, y: drag.start.y, x1: w.x, y1: w.y };
      }
    });
    const finish = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = null;
      if (!drag || !app.world) return;
      if (drag.mode === "line") endDrag(app, drag.start, e);
      else if (drag.mode === "click" || drag.mode === "pan" && drag.moved < 5 && app.tool === "inspect")
        clickTool(app, e);
      drag = null;
      app.renderer.ghost = null;
    };
    canvas.addEventListener("pointerup", finish);
    canvas.addEventListener("pointercancel", (e) => {
      pointers.delete(e.pointerId);
      pinch = null;
      drag = null;
    });
    canvas.addEventListener("contextmenu", (e) => e.preventDefault());
    canvas.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        if (!app.world) return;
        const cam = activeCam(app);
        const before = worldPoint(app, e);
        cam.z *= Math.exp(-e.deltaY * 14e-4);
        cam.z = Math.max(1, Math.min(48, cam.z));
        const after = worldPoint(app, e);
        cam.x += before.x - after.x;
        cam.y += before.y - after.y;
      },
      { passive: false }
    );
    window.addEventListener("keydown", (e) => {
      if (!app.world || app.ui.settingsOpen) return;
      const active = document.activeElement;
      const typing = active?.tagName === "SELECT" || active?.tagName === "INPUT" && active.type !== "range";
      if (typing) return;
      if (e.code === "Space" && active?.tagName !== "BUTTON") {
        e.preventDefault();
        app.paused = !app.paused;
      } else if (e.key === "v" || e.key === "V") {
        switchView(app);
      } else if (e.key >= "1" && e.key <= "7") {
        app.speed = 2 ** (Number(e.key) - 1);
        app.paused = false;
      } else if (e.key === ".") {
        app.step();
      } else if (e.key === "u" || e.key === "U") {
        app.setTerrarium(!app.renderer.terrarium);
      } else if (e.key === "Escape") {
        app.renderer.selected = -1;
        app.renderer.follow = -1;
        app.tool = "inspect";
        app.refreshTools();
      }
    });
  }

  // src/ui/inspector.js
  var LOAD_NAMES = [
    "nothing",
    "seeds",
    "wet food",
    "leaf for the fungus",
    "soil",
    "waste",
    "a corpse",
    "brood"
  ];
  var parts = null;
  function build(app, box) {
    const r = app.renderer;
    const title = el("h3", {});
    const facts = el("dl", {});
    const history = el("ol", {});
    const follow = el(
      "button",
      {
        on: {
          click: () => {
            r.follow = r.follow === r.selected ? -1 : r.selected;
          }
        }
      },
      "Follow"
    );
    const close = el(
      "button",
      {
        on: {
          click: () => {
            r.selected = -1;
            r.follow = -1;
          }
        }
      },
      "Close"
    );
    clear(box);
    box.append(title, facts, history, el("div", { class: "row" }, follow, close));
    parts = { title, facts, history, follow };
  }
  function selectedAnt(r, A) {
    const i = r.selected;
    if (i < 0) return -1;
    if (!A.alive[i] || A.gen[i] !== r.selectedGen) {
      r.selected = -1;
      if (r.follow === i) r.follow = -1;
      return -1;
    }
    return i;
  }
  function renderInspector(app) {
    const box = byId("inspector");
    const r = app.renderer;
    const w = app.world;
    const A = w.ants;
    const i = selectedAnt(r, A);
    if (i < 0) {
      box.classList.add("hidden");
      return;
    }
    box.classList.remove("hidden");
    if (!parts) build(app, box);
    const colony = w.colonies[A.colony[i]];
    const days2 = A.age[i] / TICKS_PER_DAY;
    const life = A.life[i] / TICKS_PER_DAY;
    const rows = [
      ["Colony", colony.id === 0 ? "yours" : colony.species.name],
      ["Job", TASK_NAMES[A.task[i]]],
      ["Doing", STATE_NAMES[A.state[i]]],
      ["Age", `${days2.toFixed(1)} of ${life.toFixed(0)} days`],
      [
        "Carrying",
        A.load[i] > 0 ? `${A.load[i].toFixed(1)} of ${LOAD_NAMES[A.loadType[i]]}` : LOAD_NAMES[A.loadType[i]]
      ],
      ["Crop", `${Math.round(A.crop[i] * 100)}%`],
      ["Health", `${Math.round(A.health[i] / Math.max(1e-6, A.maxHealth[i]) * 100)}%`]
    ];
    if (A.infection[i] > 0) rows.push(["Infection", `${Math.round(A.infection[i] * 100)}%`]);
    rows.push([
      "Remembers",
      A.memQ[i] > 0 ? `food at ${Math.round(A.memX[i])}, ${Math.round(A.memY[i])}` : "no food site"
    ]);
    if (A.brush[i] !== BRUSH_NONE) {
      rows.push([
        "Your paint",
        A.brush[i] === BRUSH_FOLLOWING ? "following it this trip" : "passed it by this trip"
      ]);
    }
    const past = [];
    const base = i * HISTORY_LEN;
    for (let k = 0; k < HISTORY_LEN; k++) {
      const v = A.history[base + k];
      if (v > 0) past.push(v);
    }
    past.sort((a, b) => b - a);
    parts.title.textContent = `${CASTE_NAMES[A.caste[i]]} #${i}`;
    clear(parts.facts);
    parts.facts.append(...rows.flatMap(([a, b]) => [el("dt", {}, a), el("dd", {}, b)]));
    clear(parts.history);
    parts.history.append(
      ...past.map((v) => {
        const tick = Math.floor(v / 64);
        const code = v % 64;
        const what = code < NUM_TASKS ? `took up ${TASK_NAMES[code]}` : STATE_NAMES[code - 32] ?? "";
        return el("li", {}, `Day ${Math.floor(tick / TICKS_PER_DAY)}: ${what}`);
      })
    );
    const following = r.follow === i;
    parts.follow.classList.toggle("on", following);
    parts.follow.textContent = following ? "Following" : "Follow";
  }

  // src/ui/onboarding.js
  var STEPS = [
    {
      text: "This is your colony. You cannot tell an ant what to do. The queen is below ground, sealed in with her first eggs. Press Nest view to see her, then come back.",
      done: (app) => app.seenNest
    },
    {
      text: "Time is slow at first. The first worker takes about 16 minutes at normal speed. Try 8x from the bar at the top, or Skip to the first worker.",
      done: (app) => app.world.colonies[0].counts.workers >= 1
    },
    {
      text: "Workers are out looking for food. Open the Heatmap menu and choose Food trail to see the scent they lay as they come home.",
      done: (app) => app.renderer.heatmap === "food"
    },
    {
      text: "An experiment: pick Paint trail, and draw a line from the entrance across open ground. Watch foragers take it. If it leads to nothing, Trust in your trails on the Colony tab falls, and fewer follow.",
      done: (app) => (app.world.stats.brushStrokes ?? 0) >= 3
    },
    {
      text: "Now try the opposite. Place food somewhere awkward, or drop a barrier across a busy trail. Watch how long the colony takes to find its way round. Nobody tells it to.",
      done: (app) => (app.world.stats.foodPlaced ?? 0) > 0 || app.world.commandLog?.some((c) => c.type === "barrier" && c.ok)
    },
    {
      text: "Click any ant with Look to read its job, age and memory. You can follow it home. Foragers tend to be the old ones.",
      done: (app) => app.renderer.selected >= 0
    },
    {
      text: "Open the Colony tab and move a slider. Nothing happens at once. The colony drifts towards it as fast as ants change jobs. That is all the control you have, and all you need.",
      done: (app) => app.world.colonies[0].policy.taskBias.some((v, i) => i > 0 && v !== 1)
    },
    {
      text: "In Nest view, use Mark a chamber to suggest a new room. The Chronicle tab tells you what the colony has been doing. That is everything. Good luck.",
      done: (app) => app.world.colonies[0].nest.chambers.some((c) => c.fromMark) || app.hintFinal,
      last: true
    }
  ];
  function resetOnboarding(app, skip) {
    app.onboarding = { step: 0, done: skip };
    app.seenNest = false;
    app.hintFinal = false;
  }
  function renderHint(app) {
    const box = byId("hint");
    const ob = app.onboarding;
    if (app.renderer.view === "nest") app.seenNest = true;
    if (!app.world || ob.done || app.renderer.terrarium) {
      box.classList.add("hidden");
      return;
    }
    const step = STEPS[ob.step];
    if (step.done(app)) {
      ob.step++;
      ob.shown = -1;
      if (ob.step >= STEPS.length) {
        ob.done = true;
        box.classList.add("hidden");
        return;
      }
    }
    box.classList.remove("hidden");
    if (ob.shown === ob.step) return;
    ob.shown = ob.step;
    const current = STEPS[ob.step];
    clear(box);
    box.append(
      el("div", {}, current.text),
      el(
        "div",
        { class: "row" },
        el("span", { class: "note" }, `Experiment ${ob.step + 1} of ${STEPS.length}`),
        el(
          "span",
          {},
          el(
            "button",
            {
              on: {
                click: () => {
                  ob.step++;
                  ob.shown = -1;
                  if (ob.step >= STEPS.length) ob.done = true;
                }
              }
            },
            current.last ? "Done" : "Skip"
          ),
          " ",
          el(
            "button",
            {
              on: {
                click: () => {
                  ob.done = true;
                  app.setPref("hints", false);
                }
              }
            },
            "No more hints"
          )
        )
      )
    );
  }

  // src/ui/fastforward.js
  var SKIP_SPEED = 64;
  var NORMAL_SPEED = 1;
  var stillFounding = (world) => {
    const c = world.colonies[0];
    return c.stats.emerged === 0 && c.counts.workers === 0 && c.counts.queens > 0;
  };
  function attachFastForward(app) {
    byId("skip").addEventListener("click", () => {
      app.skipping = !app.skipping;
      app.paused = false;
      app.timelapse = false;
      app.speed = app.skipping ? SKIP_SPEED : NORMAL_SPEED;
    });
  }
  function renderFastForward(app) {
    const button = byId("skip");
    const world = app.world;
    const founding = !!world && stillFounding(world);
    if (app.skipping && !founding) {
      app.skipping = false;
      app.speed = NORMAL_SPEED;
      if (world?.colonies[0].counts.workers > 0) app.toast("Your first worker has emerged.");
    }
    const show = founding && world.mode !== "terrarium" && !app.renderer.terrarium;
    button.classList.toggle("hidden", !show);
    if (show) {
      button.textContent = app.skipping ? "Skipping. Back to normal speed" : "Skip to the first worker";
    }
  }

  // src/ui/goalstrip.js
  var dayOf2 = (tick) => Math.floor(tick / TICKS_PER_DAY);
  function renderGoalStrip(app) {
    const box = byId("goal");
    const state = app.world?.scenario;
    box.classList.toggle("hidden", !state);
    if (!state) return;
    const world = app.world;
    const sc = scenarioById(state.id);
    if (state.status === "playing") {
      box.textContent = `Day ${dayOf2(world.tick)} of ${sc.deadline}. ${sc.progress(world)}.`;
      return;
    }
    const won = state.status === "won";
    box.textContent = won ? `Won on day ${dayOf2(state.endTick)}. The colony carries on.` : `Lost on day ${dayOf2(state.endTick)}. See the Goals tab for what might help.`;
    if (app.goalShown !== state.status) {
      app.goalShown = state.status;
      app.toast(won ? `${sc.title}: you did it.` : `${sc.title}: not this time.`);
    }
  }

  // src/ui/minimap.js
  var SIZE_CSS = 150;
  var DOT_RADIUS = 2.5;
  var COLOURS = { own: "#ffd35a", family: "#7fe08a", rival: "#ff6a5a", view: "#ffffff" };
  function attachMinimap(app) {
    const canvas = byId("minimap");
    const jump = (e) => {
      const world = app.world;
      if (!world) return;
      const box = canvas.getBoundingClientRect();
      app.renderer.follow = -1;
      app.renderer.camS.x = (e.clientX - box.left) / box.width * world.surface.w;
      app.renderer.camS.y = (e.clientY - box.top) / box.height * world.surface.h;
    };
    canvas.addEventListener("pointerdown", (e) => {
      canvas.setPointerCapture(e.pointerId);
      jump(e);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (e.buttons) jump(e);
    });
  }
  function colourOf(world, colony) {
    if (colony.id === 0) return COLOURS.own;
    return areKin(world, world.colonies[0], colony) ? COLOURS.family : COLOURS.rival;
  }
  function renderMinimap(app) {
    const canvas = byId("minimap");
    const world = app.world;
    const r = app.renderer;
    const show = !!world && app.prefs.minimap && r.view === "surface" && world.surface.w > SURFACE_W;
    canvas.classList.toggle("hidden", !show);
    if (!show) return;
    const size = Math.round(SIZE_CSS * r.dpr);
    if (canvas.width !== size) {
      canvas.width = size;
      canvas.height = size;
    }
    const ctx = canvas.getContext("2d");
    const s = world.surface;
    const k = size / s.w;
    ctx.drawImage(r.terrain[r.terrain.length - 1].canvas, 0, 0, size, size);
    for (const c of world.colonies) {
      if (c.extinct) continue;
      ctx.fillStyle = colourOf(world, c);
      ctx.beginPath();
      ctx.arc(c.entrances[0].x * k, c.entrances[0].y * k, DOT_RADIUS * r.dpr, 0, 6.3);
      ctx.fill();
    }
    const cam = r.camS;
    const vw = r.width / cam.z * k;
    const vh = r.height / cam.z * k;
    ctx.strokeStyle = COLOURS.view;
    ctx.lineWidth = r.dpr;
    ctx.strokeRect(cam.x * k - vw / 2, cam.y * k - vh / 2, vw, vh);
  }

  // src/ui/charts.js
  var PAD = 4;
  function line(ctx, values, w, h, max, colour, dash) {
    if (values.length < 2) return;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 1.5;
    ctx.setLineDash(dash ? [4, 3] : []);
    ctx.beginPath();
    for (let k = 0; k < values.length; k++) {
      const x = PAD + k / (values.length - 1) * (w - 2 * PAD);
      const y = h - PAD - values[k] / max * (h - 2 * PAD);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function drawLines(canvas, series) {
    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth * dpr || 300;
    const h = canvas.clientHeight * dpr || 118;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    let max = 1;
    for (const s of series) for (const v of s.values) if (v > max) max = v;
    ctx.strokeStyle = "rgba(243,234,216,0.08)";
    ctx.beginPath();
    for (let k = 1; k < 4; k++) {
      ctx.moveTo(0, h * k / 4);
      ctx.lineTo(w, h * k / 4);
    }
    ctx.stroke();
    for (const s of series) line(ctx, s.values, w, h, max, s.colour, s.dash);
    ctx.fillStyle = "rgba(243,234,216,0.55)";
    ctx.font = `${10 * dpr}px system-ui`;
    ctx.fillText(Math.round(max).toLocaleString(), PAD + 2, 11 * dpr);
  }
  function thin(rows, limit = 400) {
    if (rows.length <= limit) return rows;
    const step = rows.length / limit;
    const out = [];
    for (let k = 0; k < limit; k++) out.push(rows[Math.floor(k * step)]);
    return out;
  }
  var pick2 = (rows, f) => rows.map(f);
  var DEATH_COLOURS = [
    "#b8ad98",
    "#d6a24a",
    "#c9463c",
    "#e2705a",
    "#7ca05a",
    "#5a8fc4",
    "#8d6a43",
    "#a0c4e0",
    "#6dbf8f",
    "#e0d060",
    "#6d6078",
    "#c9a0dc"
  ];
  var CHARTS = [
    {
      title: "Population by caste",
      series: (rows) => [
        { label: "Workers", colour: "#e2b264", values: pick2(rows, (r) => r.workers) },
        { label: "Soldiers", colour: "#e0705a", values: pick2(rows, (r) => r.soldiers) },
        { label: "Queens x10", colour: "#fff0a8", values: pick2(rows, (r) => r.queens * 10) }
      ]
    },
    {
      title: "Food",
      series: (rows) => [
        { label: "In store", colour: "#d9b36a", values: pick2(rows, (r) => r.stores) },
        { label: "Income per day", colour: "#9ec97a", values: pick2(rows, (r) => r.income) }
      ]
    },
    {
      title: "Brood",
      series: (rows) => [
        { label: "Eggs", colour: "#f8f4e6", values: pick2(rows, (r) => r.eggs) },
        { label: "Larvae", colour: "#e7cfa0", values: pick2(rows, (r) => r.larvae) },
        { label: "Pupae", colour: "#b98f58", values: pick2(rows, (r) => r.pupae) }
      ]
    },
    {
      title: "Who does what",
      series: (rows) => [
        {
          label: "Forage",
          colour: "#e2b264",
          values: pick2(rows, (r) => r.tasks.forage + r.tasks.scout)
        },
        { label: "Nurse", colour: "#f1c9c0", values: pick2(rows, (r) => r.tasks.nurse) },
        { label: "Dig", colour: "#a07a4d", values: pick2(rows, (r) => r.tasks.dig) },
        { label: "Guard", colour: "#e0705a", values: pick2(rows, (r) => r.tasks.guard) },
        { label: "Rest", colour: "#7f8fa0", values: pick2(rows, (r) => r.tasks.idle) }
      ]
    },
    {
      title: "Deaths per day",
      series: (rows) => DEATH_CAUSES.map((name, k) => ({
        label: name,
        colour: DEATH_COLOURS[k],
        values: pick2(rows, (r) => r.deaths[k] ?? 0)
      })).filter((s) => s.values.some((v) => v > 0))
    },
    {
      title: "Trail efficiency: straight line against the route walked, in percent",
      series: (rows) => [
        {
          label: "Efficiency",
          colour: "#ffbe3c",
          values: pick2(rows, (r) => (r.trailEfficiency ?? 0) * 100)
        }
      ]
    },
    {
      title: "Trail strength and territory",
      series: (rows) => [
        {
          label: "Food trail (total chemical)",
          colour: "#ffbe3c",
          values: pick2(rows, (r) => r.trailStrength)
        },
        { label: "Territory (cells)", colour: "#78f0aa", values: pick2(rows, (r) => r.territory) }
      ]
    }
  ];
  function renderChartsPanel(panel, world, compare) {
    const rows = thin(world.stats.history);
    const nodes = [];
    for (const c of CHARTS) {
      const canvas = el("canvas", { class: "chart" });
      const series = c.series(rows);
      const legend = el(
        "div",
        { class: "legend" },
        series.map((s) => el("span", {}, el("i", { style: { background: s.colour } }), s.label))
      );
      nodes.push(el("h4", {}, c.title), canvas, legend);
      c._pending = { canvas, series };
    }
    if (compare && compare.history?.length) {
      const canvas = el("canvas", { class: "chart" });
      const other = thin(compare.history);
      const series = [
        { label: "This colony", colour: "#e2b264", values: pick2(rows, (r) => r.pop) },
        { label: compare.name, colour: "#78c0f0", dash: true, values: pick2(other, (r) => r.pop) }
      ];
      const legend = el(
        "div",
        { class: "legend" },
        series.map((s) => el("span", {}, el("i", { style: { background: s.colour } }), s.label))
      );
      nodes.unshift(el("h4", {}, "Branch comparison: adults"), canvas, legend);
      panel.append(...nodes);
      drawLines(canvas, series);
    } else {
      panel.append(...nodes);
    }
    for (const c of CHARTS) drawLines(c._pending.canvas, c._pending.series);
  }

  // src/ui/panels.js
  var TABS = [
    ["colony", "Colony"],
    ["charts", "Charts"],
    ["chronicle", "Chronicle"],
    ["book", "Species"],
    ["goals", "Goals"],
    ["saves", "Saves"]
  ];
  var SLIDERS = [
    { task: T_FORAGE, label: "Foraging" },
    { task: T_NURSE, label: "Nursing" },
    { task: T_DIG, label: "Digging" },
    { task: T_GUARD, label: "Defence" }
  ];
  function buildPanels(app) {
    const tabs = byId("tabs");
    clear(tabs);
    for (const [id, label] of TABS) {
      tabs.append(
        el(
          "button",
          {
            "data-tab": id,
            on: {
              click: () => {
                app.tab = id;
                refreshPanel(app, true);
              }
            }
          },
          label
        )
      );
    }
  }
  function slider(label, value, min, max, step, format, onInput) {
    const out = el("span", {}, format(value));
    return el(
      "div",
      { class: "slider" },
      el("label", {}, el("span", {}, label), out),
      el("input", {
        type: "range",
        min: String(min),
        max: String(max),
        step: String(step),
        value: String(value),
        "aria-label": label,
        on: {
          input: (e) => {
            const v = Number(e.target.value);
            out.textContent = format(v);
            onInput(v);
          }
        }
      })
    );
  }
  var pct = (v) => `${Math.round(v * 100)}%`;
  function colonyPanel(panel, app) {
    const w = app.world;
    const colony = w.colonies[0];
    const policy = colony.policy;
    panel.append(
      el("h4", {}, "What the colony should care about"),
      el(
        "p",
        { class: "note" },
        "These change how urgent each job feels. Ants still choose for themselves, so the colony drifts, it does not jump."
      ),
      ...SLIDERS.map(
        (s) => slider(
          s.label,
          policy.taskBias[s.task],
          0.1,
          4,
          0.1,
          pct,
          (v) => issue(w, { type: "policy", task: s.task, value: v })
        )
      ),
      slider(
        "Soldiers among new adults",
        policy.soldierBias,
        0,
        4,
        0.1,
        pct,
        (v) => issue(w, { type: "policy", soldierBias: v })
      ),
      el("h4", {}, "War")
    );
    const rivals = w.colonies.slice(1).filter((c) => !c.extinct && !areKin(w, w.colonies[0], c));
    if (!rivals.length) panel.append(el("p", { class: "note" }, "No rival colonies nearby."));
    else {
      panel.append(
        el(
          "select",
          {
            "aria-label": "War target",
            on: {
              change: (e) => {
                issue(w, { type: "declareWar", target: Number(e.target.value) });
              }
            }
          },
          el("option", { value: "-1" }, "At peace"),
          rivals.map(
            (r) => el(
              "option",
              { value: String(r.id), selected: policy.warTarget === r.id },
              r.species.name
            )
          )
        )
      );
    }
    app.ui.live = el("div", { id: "liveCounts" });
    panel.append(el("h4", {}, "Right now"), app.ui.live);
    updateLive(app);
  }
  function updateLive(app) {
    const box = app.ui.live;
    if (!box || !box.isConnected) return;
    const c = app.world.colonies[0].counts;
    const colony = app.world.colonies[0];
    clear(box);
    const row = (a, b) => el("div", { class: "row" }, el("span", { class: "note" }, a), el("span", {}, b));
    box.append(
      row("Workers", fmt(c.workers)),
      row("Soldiers", fmt(c.soldiers)),
      row("Queens", c.queens),
      row("Winged young", c.gynes + c.males),
      row("Eggs, larvae, pupae", `${c.eggs}, ${c.larvae}, ${c.pupae}`),
      row("Dry food, wet food", `${fmt(colony.stores.dry)}, ${fmt(colony.stores.wet)}`),
      row("Fungus garden", fmt(colony.fungus.biomass + colony.fungus.substrate)),
      row("Waste in the nest", fmt(colony.waste)),
      row("Trust in your trails", pct(colony.brushTrust ?? 1))
    );
    const plug = colony.nest?.doorPlug ?? 0;
    if (plug > 0) box.append(row("Doors", plug >= 1 ? "sealed" : `plugged ${pct(plug)}`));
    const daughters = app.world.colonies.filter((d) => d.parent === 0 && !d.extinct);
    if (daughters.length) {
      const ants = daughters.reduce((sum, d) => sum + d.counts.workers + d.counts.soldiers, 0);
      box.append(row("Daughter colonies", `${daughters.length}, with ${fmt(ants)} ants`));
    }
    for (let t = 0; t < c.byTask.length; t++) {
      if (c.byTask[t] > 0) box.append(row(`  ${TASK_NAMES[t]}`, fmt(c.byTask[t])));
    }
  }
  function chroniclePanel(panel, app) {
    const entries = app.world.chronicle.entries;
    if (!entries.length) panel.append(el("p", { class: "note" }, "Nothing to report yet."));
    for (let k = entries.length - 1; k >= Math.max(0, entries.length - 120); k--) {
      const e = entries[k];
      panel.append(
        el("div", { class: `entry${e.big ? " big" : ""}` }, el("time", {}, e.date), e.text)
      );
    }
  }
  function bookPanel(panel, app) {
    const seen = Object.values(app.world.chronicle.seen);
    if (!seen.length)
      panel.append(
        el(
          "p",
          { class: "note" },
          "As the colony meets other creatures, they will be described here."
        )
      );
    for (const s of seen) {
      panel.append(
        el(
          "div",
          { class: "ency" },
          el("b", {}, s.title),
          s.latin ? el("em", {}, ` ${s.latin}`) : null,
          el("div", { class: "note" }, s.text),
          el("div", { class: "note" }, `First met: ${s.date}`)
        )
      );
    }
  }
  function goalsPanel(panel, app) {
    const w = app.world;
    if (w.scenario) {
      const s = scenarioById(w.scenario.id);
      panel.append(
        el("h4", {}, "Scenario"),
        el("b", {}, s.title),
        el("p", { class: "note" }, s.blurb),
        el(
          "p",
          {},
          `Goal: ${s.goal}. `,
          w.scenario.status === "won" ? "Done." : w.scenario.status === "lost" ? "Lost, though you may carry on." : `${s.progress(w)}. Day ${Math.floor(w.tick / TICKS_PER_DAY)} of ${s.deadline}.`
        ),
        w.scenario.status === "lost" ? el("p", { class: "note" }, `Next time: ${s.hint}`) : null
      );
    }
    panel.append(
      el("h4", {}, "Discoveries"),
      el(
        "p",
        { class: "note" },
        "Nothing here can be bought. These appear when the colony starts doing them."
      )
    );
    const found = w.discoveries ?? {};
    const KINDS2 = {
      foraging: "How it feeds",
      architecture: "How it builds",
      defence: "How it defends"
    };
    for (const kind in KINDS2) {
      panel.append(el("div", { class: "note", style: { marginTop: "6px" } }, KINDS2[kind]));
      for (const d of DISCOVERIES.filter((x) => x.kind === kind)) {
        const has = found[d.id] !== void 0;
        panel.append(
          el(
            "div",
            { class: `ach${has ? " got" : ""}` },
            el("span", { class: "mark" }, has ? "x" : ""),
            el(
              "span",
              {},
              el("b", {}, has ? d.title : "Not yet seen"),
              has ? el("div", { class: "note" }, d.text) : null
            )
          )
        );
      }
    }
    panel.append(el("h4", {}, "Achievements"));
    const got = w.achievements ?? {};
    for (const a of ACHIEVEMENTS) {
      panel.append(
        el(
          "div",
          { class: `ach${got[a.id] ? " got" : ""}` },
          el("span", { class: "mark" }, got[a.id] ? "x" : ""),
          el("span", {}, el("b", {}, a.title), el("div", { class: "note" }, a.text))
        )
      );
    }
  }
  async function savesPanel(panel, app) {
    const nameInput = el("input", {
      type: "text",
      value: `Colony ${(/* @__PURE__ */ new Date()).toLocaleString()}`,
      "aria-label": "Save name"
    });
    panel.append(
      el("h4", {}, "Save"),
      nameInput,
      el(
        "div",
        { class: "row", style: { marginTop: "6px" } },
        el("button", { on: { click: () => app.saveAs(nameInput.value || "Colony") } }, "Save"),
        el(
          "button",
          { title: "Keep a copy of this moment to come back to", on: { click: () => app.branch() } },
          "Branch here"
        ),
        el("button", { on: { click: () => app.exportSave() } }, "Export")
      ),
      el(
        "p",
        { class: "note" },
        "A branch saves this exact moment. Load it later and try something else, then compare the two with Compare."
      ),
      el("h4", {}, "Saved")
    );
    const list = el("div", {});
    panel.append(list);
    let saves = [];
    try {
      saves = await app.listSaves();
    } catch (e) {
      list.append(el("p", { class: "note" }, "Browser storage is unavailable. Export still works."));
      return;
    }
    saves.sort((a, b) => b.at - a.at);
    if (!saves.length) list.append(el("p", { class: "note" }, "Nothing saved yet."));
    for (const s of saves) {
      list.append(
        el(
          "div",
          { class: "ency" },
          el("b", {}, s.name),
          el("div", { class: "note" }, `Day ${Math.floor(s.tick / 600)}`),
          el(
            "div",
            { class: "row" },
            el("button", { on: { click: () => app.loadNamed(s.name) } }, "Load"),
            el(
              "button",
              { on: { click: () => app.compareWith({ name: s.name, history: s.history }) } },
              "Compare"
            ),
            el(
              "button",
              {
                on: {
                  click: async () => {
                    await app.removeSave(s.name);
                    refreshPanel(app, true);
                  }
                }
              },
              "Delete"
            )
          )
        )
      );
    }
  }
  function drawCharts(app) {
    const compare = app.parallel ? { name: app.parallel.name, history: app.parallel.world.stats.history } : app.compare;
    clear(app.ui.chartBody);
    renderChartsPanel(app.ui.chartBody, app.world, compare);
  }
  function refreshPanel(app, force) {
    if (!app.world) return;
    const panel = byId("panel");
    for (const b of byId("tabs").children) b.classList.toggle("on", b.dataset.tab === app.tab);
    const live = app.tab === "chronicle" || app.tab === "charts";
    if (!force) {
      if (app.tab === "colony") {
        updateLive(app);
        return;
      }
      if (!live) return;
      if (app.tab === "chronicle" && app.chronicleSeen === app.world.chronicle.entries.length) return;
    }
    const scroll = panel.scrollTop;
    if (!force && app.tab === "charts" && app.ui.chartBody?.isConnected) {
      drawCharts(app);
      panel.scrollTop = scroll;
      return;
    }
    clear(panel);
    if (app.tab === "colony") colonyPanel(panel, app);
    else if (app.tab === "charts") {
      app.ui.chartBody = el("div", {});
      panel.append(
        el(
          "button",
          { on: { click: () => app.parallel ? app.stopParallel() : app.startParallel() } },
          app.parallel ? "Stop the parallel colony" : "Start a parallel colony from here"
        ),
        app.ui.chartBody
      );
      drawCharts(app);
    } else if (app.tab === "chronicle") {
      chroniclePanel(panel, app);
      app.chronicleSeen = app.world.chronicle.entries.length;
    } else if (app.tab === "book") bookPanel(panel, app);
    else if (app.tab === "goals") goalsPanel(panel, app);
    else if (app.tab === "saves") savesPanel(panel, app);
    panel.scrollTop = scroll;
  }

  // src/ui/parallelview.js
  var WIDTH = 320;
  var HEIGHT = 200;
  var DRAW_EVERY_FRAMES = 3;
  var TERRAIN_SCALE2 = 2;
  function startParallelView(app) {
    const canvas = byId("parallelView");
    app.ui.parallelRenderer = app.ui.parallelRenderer ?? createRenderer(canvas);
    const r = app.ui.parallelRenderer;
    resizeRenderer(r, WIDTH, HEIGHT, 1);
    attachWorld(r, app.parallel.world, { terrainScale: TERRAIN_SCALE2 });
    r.plain = true;
    r.terrarium = true;
    byId("parallelBox").classList.remove("hidden");
  }
  function stopParallelView() {
    byId("parallelBox").classList.add("hidden");
  }
  function renderParallelView(app) {
    if (!app.parallel) return;
    const main = app.renderer;
    const r = app.ui.parallelRenderer;
    if (main.frame % DRAW_EVERY_FRAMES !== 0) return;
    const shrink = WIDTH / main.width;
    r.view = main.view;
    r.camS.x = main.camS.x;
    r.camS.y = main.camS.y;
    r.camS.z = main.camS.z * shrink;
    r.camN.x = main.camN.x;
    r.camN.y = main.camN.y;
    r.camN.z = main.camN.z * shrink;
    r.lightingMode = main.lightingMode;
    r.simDaysPerSecond = main.simDaysPerSecond;
    renderFrame(r, app.parallel.world);
  }

  // src/ui/tools.js
  var SURFACE_TOOLS = [
    { id: "inspect", label: "Look", hint: "Click an ant to follow its life. Drag to pan." },
    { group: "Scent" },
    {
      id: "attract",
      label: "Paint trail",
      hint: "Paint attractant. Ants may follow, if it leads anywhere."
    },
    { id: "repel", label: "Paint repellent", hint: "Paint a smell ants will turn from." },
    { id: "nogo", label: "No-go zone", hint: "A strong, lasting repellent." },
    { id: "marker", label: "Scent marker", hint: "One strong dab of attractant, to mark a spot." },
    { group: "Interventions" },
    { id: "food", label: "Place food", hint: "Drop a pile of seeds. Ants still have to find it." },
    {
      id: "barrier",
      label: "Barrier",
      hint: "Drag a line. Barriers will not land on an ant or a door."
    },
    { id: "unbarrier", label: "Remove barrier", hint: "Drag across a barrier to remove it." },
    { id: "plank", label: "Bridge", hint: "Drag a plank across water." },
    {
      id: "expedition",
      label: "Expedition",
      hint: "Click a far place. A scented road appears, and more scouts go out."
    },
    {
      id: "counter",
      label: "Counter a pest",
      hint: "Click near a pest. Small ones are cleared, large ones hurt."
    },
    {
      id: "entrance",
      label: "New entrance",
      hint: "Click where you want a new door. Diggers must cut it first."
    }
  ];
  var CHAMBER_TYPES = [
    CH_NURSERY,
    CH_STORE,
    CH_QUEEN,
    CH_HIBERNATE,
    CH_FUNGUS,
    CH_WASTE,
    CH_GRAVE,
    CH_GUARD
  ];
  var NEST_TOOLS = [
    { id: "inspect", label: "Look", hint: "Click an ant to follow its life. Drag to pan." },
    { group: "Nest planner" },
    {
      id: "markChamber",
      label: "Mark a chamber",
      hint: "Click where you would like a room. Diggers go there if they can spare the effort."
    },
    {
      id: "markTunnel",
      label: "Mark a tunnel",
      hint: "Drag from the nest to where the tunnel should go."
    },
    {
      id: "markVent",
      label: "Ventilation shaft",
      hint: "Click a spot. A shaft runs from there up to the surface."
    },
    {
      id: "markEntrance",
      label: "New entrance",
      hint: "Click a column of the nest. Diggers cut upward from there, and a second door opens."
    },
    {
      id: "relocate",
      label: "Move the brood",
      hint: "Click a chamber. Nurses will carry the brood there."
    }
  ];
  function sealWanted(world) {
    if (!world) return false;
    const queued = [...world.commands].reverse().find((k) => k.type === "sealDoors");
    return queued ? queued.shut === true : world.colonies[0].nest?.sealOrder ?? false;
  }
  function buildTools(app) {
    app.refreshTools = () => refresh(app);
    refresh(app);
  }
  function refresh(app) {
    const box = byId("tools");
    clear(box);
    const surface = app.renderer.view === "surface";
    const list = surface ? SURFACE_TOOLS : NEST_TOOLS;
    if (!list.some((t) => t.id === app.tool)) app.tool = "inspect";
    for (const t of list) {
      if (t.group) {
        box.append(el("h4", {}, t.group));
        continue;
      }
      if (t.id === "food" && app.world?.rules?.placedFood === false) continue;
      box.append(
        el(
          "button",
          {
            class: app.tool === t.id ? "on" : "",
            title: t.hint,
            "data-tool": t.id,
            on: {
              click: () => {
                app.tool = t.id;
                app.toast(t.hint);
                refresh(app);
              }
            }
          },
          t.label
        )
      );
    }
    if (!surface && app.tool === "markChamber") {
      box.append(
        el(
          "select",
          {
            "aria-label": "Chamber type",
            on: {
              change: (e) => {
                app.chamberType = Number(e.target.value);
              }
            }
          },
          CHAMBER_TYPES.map(
            (t) => el("option", { value: String(t), selected: t === app.chamberType }, CHAMBER_NAMES[t])
          )
        )
      );
    }
    if (surface && (app.tool === "attract" || app.tool === "repel" || app.tool === "nogo")) {
      box.append(
        el("label", { class: "note" }, "Brush size"),
        el("input", {
          type: "range",
          min: "1",
          max: "14",
          value: String(app.brushSize),
          "aria-label": "Brush size",
          on: {
            input: (e) => {
              app.brushSize = Number(e.target.value);
            }
          }
        })
      );
    }
    box.append(el("h4", {}, "Colony"));
    box.append(
      el(
        "button",
        {
          title: "Encourage the colony to rear winged young, and release any that are ready",
          on: {
            click: () => {
              issue(app.world, { type: "triggerNuptial" });
              app.toast(
                "The colony will favour winged young, and any that are ready may fly on a warm day."
              );
            }
          }
        },
        "Nuptial flight"
      ),
      el(
        "button",
        {
          title: "Raise the alarm and carry brood to the highest room",
          on: {
            click: () => {
              issue(app.world, { type: "evacuate" });
              app.toast("Alarm raised. Nurses are moving the brood.");
            }
          }
        },
        "Evacuate"
      ),
      el(
        "button",
        {
          class: sealWanted(app.world) ? "on" : "",
          title: "Plug the doors against raiders and floods. Nothing goes out, and no food comes in.",
          "data-action": "seal",
          on: {
            click: () => {
              const shut = !sealWanted(app.world);
              issue(app.world, { type: "sealDoors", shut });
              app.toast(
                shut ? "Workers are plugging the doors. Foragers can still get home, but nobody can leave until you open them." : "Workers are digging the doors out again."
              );
              refresh(app);
            }
          }
        },
        sealWanted(app.world) ? "Open the doors" : "Seal the doors"
      )
    );
  }

  // src/ui/app.js
  var TICKS_PER_SECOND = 20;
  var FRAME_BUDGET_MS = 11;
  var TIMELAPSE_BUDGET_MS = 30;
  var MAX_STEPS_BEHIND = 2;
  var HUD_PERIOD_MS = 200;
  var PANEL_PERIOD_MS = 700;
  var AUTOSAVE_MS = 12e4;
  function startApp() {
    const canvas = byId("game");
    const app = {
      world: null,
      renderer: createRenderer(canvas),
      speed: 1,
      paused: true,
      timelapse: false,
      tool: "inspect",
      chamberType: 2,
      brushSize: 4,
      tab: "colony",
      tickDebt: 0,
      measuredSpeed: 0,
      fps: 60,
      audio: createAudio(),
      compare: null,
      onboarding: { step: 0, done: false },
      toastUntil: 0,
      lastHud: 0,
      lastPanel: 0,
      lastAutosave: 0,
      pointer: null,
      scenario: null,
      prefs: loadPrefs()
    };
    window.__formicary = app;
    app.debug = { spawnHazard, renderFrame };
    app.newGame = (opts) => beginWorld(app, () => createWorld(opts), opts.mode ?? "sandbox");
    app.newScenario = (id, seed) => beginWorld(app, () => createScenarioWorld(id, seed), "campaign");
    app.toast = (text) => toast(app, text);
    app.saveAs = (name, extra) => saveAs(app, name, extra);
    app.branch = () => branch(app);
    app.loadText = (text) => loadText(app, text);
    app.loadNamed = (name) => loadNamed(app, name);
    app.removeSave = (name) => deleteSave(name);
    app.listSaves = listSaves;
    app.exportSave = () => exportSave(app);
    app.compareWith = (save) => {
      app.compare = save;
      app.tab = "charts";
      refreshPanel(app, true);
    };
    app.startParallel = () => {
      if (!app.world) return;
      app.parallel = { world: cloneWorld(app.world), name: "If you had done nothing from here" };
      startParallelView(app);
      app.tab = "charts";
      app.toast(
        "A parallel colony is now running without you. Anything you do from here shows up as a difference."
      );
      refreshPanel(app, true);
    };
    app.stopParallel = () => {
      app.parallel = null;
      stopParallelView();
      refreshPanel(app, true);
    };
    app.setTerrarium = (on) => setTerrarium(app, on);
    app.setPref = (key, value) => setPref(app, key, value);
    app.step = () => {
      app.paused = true;
      if (app.world) stepWorld(app.world);
      if (app.parallel) stepWorld(app.parallel.world);
    };
    app.resumeAudio = () => resumeAudio(app.audio);
    buildMenu(app);
    buildHud(app);
    buildTools(app);
    buildPanels(app);
    attachInput(app);
    attachSettingsKeys(app);
    attachMinimap(app);
    attachFastForward(app);
    applyPrefs(app);
    const resize = () => resizeRenderer(
      app.renderer,
      window.innerWidth,
      window.innerHeight,
      Math.min(2, window.devicePixelRatio || 1)
    );
    window.addEventListener("resize", resize);
    resize();
    byId("wake").addEventListener("click", () => setTerrarium(app, false));
    document.addEventListener("visibilitychange", () => {
      app.tickDebt = 0;
      app.lastFrame = performance.now();
    });
    window.addEventListener("error", (e) => {
      app.lastError = e.message;
    });
    document.body.classList.add("noworld");
    showMenu(app, true);
    requestAnimationFrame((t) => frame(app, t));
  }
  function beginWorld(app, makeWorld, mode) {
    const loading = byId("loading");
    loading.classList.remove("hidden");
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          installWorld(app, makeWorld(), mode);
          resolve();
        } catch (e) {
          reject(e);
        } finally {
          loading.classList.add("hidden");
        }
      }, 30);
    });
  }
  function installWorld(app, world, mode) {
    app.world = world;
    world.mode = mode ?? world.mode;
    document.body.classList.remove("noworld");
    attachWorld(app.renderer, world);
    app.paused = false;
    app.speed = 1;
    app.timelapse = false;
    app.renderer.follow = -1;
    app.renderer.selected = -1;
    app.renderer.view = "surface";
    app.compare = null;
    app.parallel = null;
    stopParallelView();
    app.skipping = false;
    app.tickDebt = 0;
    resetOnboarding(
      app,
      !app.prefs.hints || mode === "terrarium" || mode === "campaign" || world.tick > 0
    );
    showMenu(app, false);
    setTerrarium(app, mode === "terrarium");
    app.tool = "inspect";
    app.refreshTools?.();
    app.goalShown = null;
    refreshPanel(app, true);
  }
  function setTerrarium(app, on) {
    app.renderer.terrarium = on;
    document.body.classList.toggle("terrarium", on);
    byId("wake").classList.toggle("hidden", !on);
    if (on && app.world?.mode === "terrarium" && app.speed < 2) app.speed = 2;
  }
  function toast(app, text) {
    const t = byId("toast");
    t.textContent = text;
    t.classList.remove("hidden");
    app.toastUntil = performance.now() + 3500;
  }
  async function saveAs(app, name, extra) {
    if (!app.world) return;
    try {
      await storeSave(name, app.world, extra);
      toast(app, `Saved as "${name}".`);
      refreshPanel(app, true);
    } catch (e) {
      toast(app, `Could not save here: ${e.message}. Use Export instead.`);
    }
  }
  async function branch(app) {
    if (!app.world) return;
    const copy = cloneWorld(app.world);
    const name = `Branch at day ${Math.floor(copy.tick / 600)} (${(/* @__PURE__ */ new Date()).toLocaleTimeString()})`;
    try {
      await storeSave(name, copy, { parent: app.world.seed });
      toast(app, `Branched. "${name}" is saved, and you can load it to try another way.`);
      refreshPanel(app, true);
    } catch (e) {
      toast(app, `Could not store the branch: ${e.message}`);
    }
  }
  function loadText(app, text) {
    try {
      const world = deserialiseWorld(text);
      installWorld(app, world, world.mode);
      toast(app, "Loaded.");
      return true;
    } catch (e) {
      toast(app, e.message);
      return false;
    }
  }
  async function loadNamed(app, name) {
    try {
      loadText(app, await loadSaveText(name));
    } catch (e) {
      toast(app, e.message);
    }
  }
  function exportSave(app) {
    if (!app.world) return;
    const blob = new Blob([serialiseWorld(app.world)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `formicary-day-${Math.floor(app.world.tick / 600)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
  }
  function advance(app, dtMs) {
    const world = app.world;
    if (!world || app.paused) {
      app.measuredSpeed = 0;
      return;
    }
    const want = TICKS_PER_SECOND * app.speed * dtMs / 1e3;
    app.tickDebt = Math.min(app.tickDebt + want, TICKS_PER_SECOND * app.speed * MAX_STEPS_BEHIND);
    const budget = app.timelapse ? TIMELAPSE_BUDGET_MS : FRAME_BUDGET_MS;
    const start = performance.now();
    let done = 0;
    while (app.tickDebt >= 1) {
      stepWorld(world);
      if (app.parallel) stepWorld(app.parallel.world);
      app.tickDebt -= 1;
      done++;
      if ((done & 3) === 0 && performance.now() - start > budget) break;
    }
    const rate = done / Math.max(1e-3, dtMs / 1e3) / TICKS_PER_SECOND;
    app.measuredSpeed += (rate - app.measuredSpeed) * 0.1;
  }
  function frame(app, now) {
    requestAnimationFrame((t) => frame(app, t));
    const dt = Math.min(250, now - (app.lastFrame ?? now));
    app.lastFrame = now;
    app.fps += (1e3 / Math.max(1, dt) - app.fps) * 0.05;
    if (!app.world) return;
    advance(app, dt);
    adaptQuality(app.renderer, app.fps);
    app.renderer.simDaysPerSecond = app.measuredSpeed * TICKS_PER_SECOND / TICKS_PER_DAY;
    renderFrame(app.renderer, app.world);
    renderParallelView(app);
    updateAudio(app.audio, app.world, app.renderer.view);
    if (now - app.lastHud > HUD_PERIOD_MS) {
      app.lastHud = now;
      renderHud(app);
      renderMinimap(app);
      renderFastForward(app);
      renderGoalStrip(app);
      renderInspector(app);
      renderHint(app);
    }
    if (now - app.lastPanel > PANEL_PERIOD_MS) {
      app.lastPanel = now;
      refreshPanel(app, false);
    }
    if (app.toastUntil && now > app.toastUntil) {
      app.toastUntil = 0;
      byId("toast").classList.add("hidden");
    }
    if (now - app.lastAutosave > AUTOSAVE_MS) {
      app.lastAutosave = now;
      if (!app.paused && app.world.tick > 600) {
        storeSave("Autosave", app.world).catch(() => {
        });
      }
    }
  }

  // src/main.js
  startApp();
})();
