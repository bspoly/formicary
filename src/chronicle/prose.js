// The Chronicle's voice. A small grammar: each event type has several sentence shapes, and
// {a|b|c} picks among phrases. A memory of recent sentences steers it away from repeating itself.
// Keep these plain, varied and true: every number comes from the sim. No em dashes.
import { rand } from '../sim/rng.js';
import { dayOf, seasonName, yearOf } from '../sim/time.js';

const T = {
  firstWorker: [
    'The first worker chewed free of her cocoon today. The queen is no longer alone.',
    'A worker walked out of the brood pile, small and pale. After weeks of waiting, there are two of them.',
    'The queen has company at last: her first daughter has hatched, tiny from a thin diet, and {already|straight away} went looking for the way out.',
  ],
  sourceFound: [
    'A forager found {akind} {dist} paces to the {dir}.',
    'Word went round about {akind} to the {dir}, some {dist} paces out.',
    '{akind:cap} turned up {dist} paces {dir} of the nest, found by {a forager|an old worker|a wandering ant}.',
    'New food to the {dir}: {akind}. {Within hours|Before long|Soon} there was a trail.',
  ],
  sourceFoundScout: [
    'A scout, walking far from any trail, found {akind} {dist} paces to the {dir}.',
    'It took a scout to find it: {akind}, {dist} paces {dir}, where no trail had ever gone.',
  ],
  sourceGone: [
    'The {kind} to the {dir} ran out after {loads} loads, and the trail began to fade.',
    'Foragers carried away the last of the {kind} to the {dir}, {loads} loads in all. Those still following the trail found nothing and turned back.',
    'Nothing is left of the {kind} to the {dir}. It fed the colony for {loads} trips.',
    'A good source is finished: {loads} loads of {kind}, over on the {dir} side.',
    'Foragers reached the end of the {kind} to the {dir}, and stood about for a while before giving up on it.',
  ],
  trailWashedOut: [
    'The rain washed out the trail to the {dir}, and foragers lost the way to the {kind}.',
    'The trail to the {kind} on the {dir} side died in the rain. Foragers came back with nothing.',
    'Water took the {dir} trail. There is still food out there, but nobody can smell the way to it.',
  ],
  trailRecovered: [
    'Foragers took {days} {days:days} to find the {kind} to the {dir} again.',
    'After {days} {days:days} of searching, the {dir} trail to the {kind} is back.',
    'A forager stumbled on the {kind} to the {dir}, and within the day a trail had grown back. It had been {days} {days:days}.',
  ],
  weather_rain: [
    'Rain set in.',
    'It began to rain, and the foragers hurried home.',
    'A soft rain all day. The trails are going.',
  ],
  weather_snow: [
    'Snow on the ground. Nothing stirs up top.',
    'It snowed. Down below, nobody noticed.',
    'Sleet all day, and a hard crust on the soil by night.',
  ],
  weather_storm: [
    'A storm came through, hard enough to wash the ground clean.',
    'A violent storm. Nothing moved on the surface.',
    'Thunder through the soil, and the water came down in sheets.',
  ],
  weather_heatwave: [
    'A heatwave. The topsoil baked, and foraging moved to the edges of the day.',
    'The ground is too hot to walk at noon.',
  ],
  weather_coldsnap: [
    'A cold snap caught the colony out.',
    'A hard frost, unexpected. Everyone went below.',
    'The cold came early and all at once.',
  ],
  weather_windy: [
    'A strong wind today, carrying the scent of everything sideways.',
    'Wind all day. Trails drifted off their lines.',
  ],
  weather_drought: [
    'No rain for a long time now. The puddles have gone.',
    'The ground is cracking. The nearest water is a memory.',
  ],
  dormancyStart: [
    'Winter. {pop} ants went below and slowed down to wait it out, with {food} food put by.',
    'The cold has settled in. The colony sleeps, {pop} strong, on {food} food.',
    'Nothing moves up top now. {pop} ants lie packed together below ground, living on {food} food.',
  ],
  dormancyEnd: [
    'Spring. The first ants came up into the light, {pop} of them left, with {food} food remaining.',
    'The soil warmed. {pop} ants stirred, and the entrance was busy again by noon.',
    'Winter is over. {pop} ants made it through, and {food} food is left in store.',
  ],
  humanArrives: [
    'The {name} came through to the {dir}. There is no warning of these things.',
    'Without warning, the {name}, over to the {dir}.',
  ],
  hazardKilled: [
    'The colony killed a {name} on the {dir} side, at a cost of {kills} {kills:workers}. They carried it home in pieces.',
    'A {name} died to the {dir} with ants on every leg. It had taken {kills} {kills:workers} first.',
    'Guards brought down a {name} to the {dir}, after it had killed {kills}.',
  ],
  hazardDrivenOff: [
    'A {name} took {kills} {kills:workers} from the {dir} patch before the guards drove it off.',
    'Guards drove off a {name} to the {dir}. It had already killed {kills}.',
    'Bitten and harried, a {name} left the {dir} side, leaving {kills} dead behind it.',
  ],
  hazardLeft: [
    'A {name} hunted the {dir} patch and moved on, with {kills} {kills:workers} dead.',
    'The {name} on the {dir} side had killed {kills} by the time it wandered off. Nobody could stop it.',
    'For a while a {name} worked the {dir} trail unopposed. It took {kills}.',
  ],
  hazardInfected: [
    'A {name} on the {dir} side left {infected} ants carrying something.',
    '{infected} foragers came back from the {dir} with signs of the {name}.',
  ],
  queenDied: [
    'The queen is dead, of {cause}. The scent of her fades through the nest, and the workers are growing restless.',
    'The queen has died of {cause}. Without her there will be no more eggs, and everyone in the nest will know it within days.',
  ],
  queenDiedOthers: [
    'One of the queens died of {cause}. The others go on laying.',
    'A queen is gone, of {cause}. The colony has others, and barely paused.',
  ],
  newQueen: [
    'A new queen has taken over, the {generation:ord} of this line.',
    'A young queen mated close to home and has been accepted. The colony lives on.',
    'The nursery raised a successor. Her scent went through the nest, and the workers settled.',
  ],
  secondQueen: [
    'A second queen has been accepted. The colony can now lay faster than ever.',
    'The workers have taken in another queen. For now, they share the nest in peace.',
  ],
  queenFight: [
    'With food running short, the queens stopped tolerating each other. One of them is dead.',
    'The peace between the queens ended today. The workers helped kill the weaker.',
  ],
  gyneEmerged: [
    'A winged young queen hatched in the nursery. She waits for the right day.',
    'There is a virgin queen in the nest.',
    'A princess, winged and huge beside her sisters.',
  ],
  chamberReady: [
    'Diggers finished a new {name} at depth {depth}.',
    'A new {name} has opened up, {depth} cells down.',
    'The nest grew: there is now a {name} at depth {depth}.',
    'Nobody planned it, but there is a {name} now, {depth} cells down, and it looks as if it was always there.',
  ],
  chamberReadyMarked: [
    'Diggers finished the {name} you marked.',
    'The {name} you asked for is done, though nobody down there knows you asked.',
    'Your mark has become a {name}. It took a while.',
  ],
  markFailed: [
    'Diggers could not make anything of your mark for a {name}: the ground there is too hard, or there is no way to reach it.',
  ],
  caveIn: [
    'The roof of a {name} came down, killing {deaths}. Diggers started clearing the rubble.',
    'A cave-in in a {name}: {deaths} {deaths:ants} crushed.',
    'Damp soil gave way over a {name}. {deaths} dead, and the diggers were at work on it within the hour.',
  ],
  chamberLost: [
    'A {name} has been cut off and lost.',
    'A whole {name} is gone, sealed behind fallen soil.',
  ],
  floodStart: [
    'Water is pouring in through the entrance. Nurses have begun carrying the brood upward.',
    'The nest is flooding. Everything that can move is moving up.',
  ],
  floodEnd: [
    'The water has drained away. The colony is counting what is left.',
    'The flood is over. The tunnels are wet, and the diggers have work to do.',
  ],
  rivalFounded: [
    'A colony of {name}s has settled to the {dir}.',
    'There are {name}s to the {dir} now. Foragers have begun to smell them.',
  ],
  daughterColony: [
    'One of the young queens survived the flight. A daughter colony has started to the {dir}.',
    'A new nest to the {dir} smells nearly like home: a daughter of this colony.',
  ],
  noRoomForQueen: [
    'A young queen came down safely, but this garden has no room for another colony. She did not last long.',
    "Another queen landed with nowhere left to dig. Every spot worth having is already somebody else's.",
    'The flight went well, and still no new nest came of it. There is no room left out there.',
  ],
  rivalFell: [
    'The {name}s to the {dir} are gone. Their entrance stands empty, and nobody goes near it.',
    'The {name} colony to the {dir} has fallen, to {how}.',
  ],
  raidStarted: [
    'A column of {name}s has set out from the {dir}, and it is heading this way.',
    'Raiders. {name}s are marching from the {dir}. Alarm scent went down the tunnels ahead of them.',
  ],
  raidEnded: [
    'The {name} raid is over. The colony lost {lost} adults, and has its queen.',
    'The {name}s have gone home. {lost} dead, and the door held.',
    'The raid has ended. {lost} {lost:adults} lost to the {name}s.',
  ],
  warDeclared: [
    'You have turned the colony against the {name}s. Parties are gathering at the door.',
    'War with the {name}s. The bravest are leaving first.',
  ],
  warEnded: [
    'The parties sent against the {name}s have come home.',
    'The fighting with the {name}s has died down, and the colony has gone back to its work.',
  ],
  bivouacMoved: [
    'The army ants have moved their bivouac, and now hang somewhere to the {dir}.',
    'A river of army ants crossed the garden overnight. They are to the {dir} now.',
  ],
  supersedure: [
    'The old queen is failing, and her scent has thinned. The workers have accepted a daughter in her place.',
    'A young queen is laying alongside the old one now. The colony has chosen its next generation.',
  ],
  colonyEnded: [
    'The last of them is gone. The colony lived {age} years. The tunnels will stand empty for a while, until the rain finds them.',
    'That is the end of it, after {age} years. Nothing moves in the nest now.',
  ],
  doorsSealed: [
    'The last pellet went into place, and the doors are shut. Nothing goes out now, and nothing comes in to eat.',
    'The doors are plugged with soil. Whatever is out there will have to wait, and so will the larder.',
    'Sealed in. The colony is living on what it has.',
  ],
  doorsOpened: [
    'The plugs are dug out, and the first foragers are feeling their way back along fading trails.',
    'The doors are open again. The old trails have gone stale, and it will take a while to find them.',
    'Daylight in the shaft again. The colony goes back to work.',
  ],
  evacuation: ['At your urging, the alarm has gone through the nest. Nurses are moving the brood.'],
  entranceMoved: [
    'The diggers broke through to daylight, and the colony has a new door to the {dir}.',
    'A new entrance has opened to the {dir}. The old way has been closed.',
  ],
  nuptialFlight: [
    '{flew} winged ants climbed the grass stems and took to the air. Almost none of them will live.',
    'A warm still day, and the colony let its young go: {flew} flyers in the air at once.',
  ],
  firstTandem: [
    'A forager tapped a sister on the head and led her out, one slow step at a time. It is a slow way to teach someone a route, but it works.',
    'A tandem run: one ant showing another the way to food, stopping whenever she falls behind.',
  ],
  firstBridge: [
    'Ants linked their bodies across the water to the {dir}, and others walked over them. No ant knows it is part of a bridge.',
    'A living bridge has formed to the {dir}.',
  ],
  groupCarry: [
    '{carriers} ants hauled {akind} home whole. Nobody was in charge.',
    '{akind:cap} went past on {carriers} sets of legs, heading for the door.',
    'Too big for one, so {carriers} of them took it together: {akind}, on the way home.',
  ],
  fungusFarming: [
    'Something new: the leaf litter in the deep chamber has grown a garden of fungus, and gardeners are tending it.',
    'The colony has started to farm. Fungus grows on the leaves below ground, and the ants eat the fungus.',
  ],
  aphidsHerded: [
    'Foragers keep going back to {herd} aphids to the {dir}. They stroke them for honeydew, and the herd is growing.',
    'The colony now has livestock: {herd} aphids to the {dir}, guarded and milked.',
  ],
  discovery: [
    'Something new: {title}. {text}',
    'The colony has found a new way of living. {title}: {text}',
    'Nobody taught them this. {title}. {text}',
  ],
  achievement: ['Achieved: {title}.'],
  scenarioWon: ['The goal has been met. The colony does not know, and carries on.'],
  scenarioLost: ['It is over. The colony could not do what was asked.'],
  milestone: [
    '{n} adults now, in {season}.',
    'The colony has reached {n}.',
    'There are {n} of them now.',
    '{n} workers and soldiers. There is more traffic at the door than there used to be.',
  ],
  epidemic: [
    '{infected} ants are carrying an infection. Some have walked out of the nest and not come back. They do this on purpose.',
    'Sickness: {infected} infected, and the groomers are busy.',
  ],
  famine: [
    'The stores are nearly empty, with {pop} mouths to feed. Nurses have started eating the eggs.',
    'Hunger. {pop} ants, and almost nothing in store.',
  ],
  crash: [
    'A hard few days: down from {from} to {to}, most of them to {cause}.',
    'The colony has lost a third of itself in days, from {from} to {to}. Mainly {cause}.',
  ],
  boom: [
    'Foragers brought in {income} loads today, far more than of late.',
    'A good day on the trails: {income} food came in.',
  ],
  court: [
    'There are {n} queens in the nest now.',
    'The colony has {n} queens, and an egg pile to match.',
  ],
};

const ORDINALS = [
  'zeroth',
  'first',
  'second',
  'third',
  'fourth',
  'fifth',
  'sixth',
  'seventh',
  'eighth',
];
const MEMORY = 30;

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function fill(world, template, data) {
  const r = world.chronicle.rng;
  return template.replace(/\{([^{}]+)\}/g, (_m, body) => {
    if (body.includes('|')) {
      const options = body.split('|');
      return options[Math.floor(rand(r) * options.length)];
    }
    const [key, mod] = body.split(':');
    const v = data[key];
    if (mod === 'cap') return cap(String(v));
    if (mod === 'ord') return ORDINALS[v] ?? `${v}th`;
    if (mod === 'days') return v === 1 ? 'day' : 'days';
    if (mod === 'workers') return v === 1 ? 'worker' : 'workers';
    if (mod === 'ants') return v === 1 ? 'ant' : 'ants';
    if (mod === 'adults') return v === 1 ? 'adult' : 'adults';
    return v === undefined ? '' : String(v);
  });
}

/** Writes one sentence, avoiding the shapes used most recently. */
export function describe(world, type, data) {
  const ch = world.chronicle;
  let shapes = T[type];
  if (type === 'sourceFound' && data.scout) shapes = T.sourceFoundScout;
  if (!shapes) return '';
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

const OPENERS = [
  (s) => `End of ${s}.`,
  (s) => `${s} is over.`,
  (s) => `Another ${s} gone.`,
  (s) => `So ends ${s}.`,
];

/** A short note at each change of season, written from the numbers. */
export function daySummary(world) {
  const r = world.chronicle.rng;
  const colony = world.colonies[0];
  const c = colony.counts;
  const adults = c.workers + c.soldiers;
  const food = Math.round(colony.stores.dry + colony.stores.wet);
  const prevSeason = seasonName(world.tick - 600).toLowerCase();
  const open = OPENERS[Math.floor(rand(r) * OPENERS.length)](prevSeason);
  const hist = world.stats.history;
  const back = hist[Math.max(0, hist.length - 10)];
  const change = back ? adults - back.pop : 0;
  let trend;
  if (change > adults * 0.25) trend = `The colony grew by ${change}, to ${adults}.`;
  else if (change < -adults * 0.25)
    trend = `It has been a hard season: ${-change} fewer than before, ${adults} now.`;
  else if (adults === 0 && c.queens > 0) trend = 'The queen is still alone with her brood.';
  else if (adults === 0)
    trend = 'There is no queen and there are no workers. What brood remains is on its own.';
  else trend = `The colony holds at ${adults}.`;
  const larder =
    adults === 0
      ? `Her reserves stand at ${food}.`
      : food > adults
        ? `The stores are full, at ${food}.`
        : food > adults * 0.2
          ? `There is ${food} food in store.`
          : `Only ${food} food in store.`;
  const year = yearOf(world.tick) + 1;
  const when = dayOf(world.tick) % 40 === 0 ? ` Year ${year} begins.` : '';
  return `${cap(open)} ${trend} ${larder}${when}`;
}

export const TEMPLATE_KEYS = Object.keys(T);
