// Every tunable in the simulation, with its range and intended effect.
// The sensitivity sweep iterates this table, DESIGN.md is generated from it, and the
// sandbox can expose any of them. Rates are per tick unless the unit says otherwise.

export const TUNABLES = [
  // Pheromones
  { key: 'foodEvap', def: 0.0016, min: 0.0002, max: 0.02, group: 'pheromone', effect: 'Food trail evaporation. Low: stale trails linger. High: trails vanish between ants.' },
  { key: 'homeEvap', def: 0.0008, min: 0.0001, max: 0.01, group: 'pheromone', effect: 'Home trail evaporation. High: returning ants depend on their vector.' },
  { key: 'trailDiffusion', def: 0.03, min: 0, max: 0.2, group: 'pheromone', effect: 'Spread of trail chemicals. High: wide vague trails that are harder to follow.' },
  { key: 'depositBase', def: 1.5, min: 0.1, max: 8, group: 'pheromone', effect: 'Chemical per deposit. Low: weak recruitment. High: strong lock-in on first source.' },
  { key: 'depositDecay', def: 260, min: 40, max: 2000, group: 'pheromone', effect: 'Steps over which deposit strength falls by 1/e. This creates the shorter-path advantage.' },
  { key: 'senseK', def: 0.15, min: 0.01, max: 3, group: 'pheromone', effect: 'Choice function constant. Low: follow weak trails. High: ignore weak trails.' },
  // Movement
  { key: 'antSpeed', def: 0.7, min: 0.2, max: 1.4, group: 'movement', effect: 'Worker speed in cells per tick. Sets trips per day and so food income.' },
  { key: 'turnNoise', def: 0.32, min: 0.02, max: 1.5, group: 'movement', effect: 'Random heading noise. Low: loyal, slow to explore. High: ants lose trails.' },
  { key: 'senseAngle', def: 0.62, min: 0.2, max: 1.3, group: 'movement', effect: 'Angle between sensors. Wide: follows curves but zigzags.' },
  { key: 'senseDist', def: 3, min: 1, max: 8, group: 'movement', effect: 'How far ahead an ant smells. Long: smoother trails, can cut corners.' },
  { key: 'vectorWeight', def: 0.35, min: 0, max: 1, group: 'movement', effect: 'Weight of path integration when returning. 0: trail only. 1: straight line home.' },
  { key: 'searchRadius', def: 90, min: 20, max: 220, group: 'movement', effect: 'How far an ant strays before giving up and turning home.' },
  // Foraging
  { key: 'loadCapacity', def: 1, min: 0.3, max: 3, group: 'foraging', effect: 'Food carried per trip. Direct multiplier on food income.' },
  { key: 'qualityWeight', def: 1.2, min: 0, max: 3, group: 'foraging', effect: 'How strongly food quality scales the trail. 0: all food looks alike.' },
  { key: 'resourceAbundance', def: 1, min: 0.1, max: 4, group: 'foraging', effect: 'Food appearing in the world. The main carrying-capacity control.' },
  { key: 'tandemRate', def: 0.25, min: 0, max: 1, group: 'foraging', effect: 'Chance a successful small-colony forager leads a tandem run.' },
  { key: 'forageNightFactor', def: 0.25, min: 0, max: 1, group: 'foraging', effect: 'Foraging activity at night relative to day.' },
  // Metabolism and food
  { key: 'metabolism', def: 0.00042, min: 0.0001, max: 0.002, group: 'metabolism', effect: 'Food burned per worker per tick. 0.00042 is about 4 days per unit.' },
  { key: 'starveRate', def: 0.002, min: 0.0002, max: 0.02, group: 'metabolism', effect: 'Health lost per tick with an empty crop.' },
  { key: 'spoilRate', def: 0.00003, min: 0, max: 0.0005, group: 'metabolism', effect: 'Wet food spoilage per tick in storage.' },
  { key: 'dormancyMetabolism', def: 0.14, min: 0.02, max: 0.7, group: 'metabolism', effect: 'Metabolism multiplier while dormant. High: winter eats the stores.' },
  // Life cycle
  { key: 'eggRate', def: 7, min: 0.5, max: 60, group: 'lifecycle', effect: 'Eggs per day from a mature well-fed queen.' },
  { key: 'broodSpeed', def: 1, min: 0.25, max: 3, group: 'lifecycle', effect: 'Brood development speed multiplier.' },
  { key: 'larvaFood', def: 1.3, min: 0.3, max: 5, group: 'lifecycle', effect: 'Food a larva needs to pupate. High: growth is expensive.' },
  { key: 'workerLifespan', def: 65, min: 15, max: 300, group: 'lifecycle', effect: 'Mean worker lifespan in days. Sets the steady population.' },
  { key: 'queenLifespan', def: 15, min: 2, max: 40, group: 'lifecycle', effect: 'Mean queen lifespan in years.' },
  { key: 'soldierFraction', def: 0.06, min: 0, max: 0.5, group: 'lifecycle', effect: 'Base chance a larva becomes a soldier. Soldiers defend but do not gather.' },
  // Task allocation
  { key: 'thresholdNoise', def: 0.28, min: 0, max: 1, group: 'tasks', effect: 'Individual variation in thresholds. 0: all ants respond alike, tasks switch in lurches.' },
  { key: 'taskReinforce', def: 0.0035, min: 0, max: 0.03, group: 'tasks', effect: 'How quickly doing a task makes an ant a specialist.' },
  { key: 'taskPeriod', def: 90, min: 10, max: 600, group: 'tasks', effect: 'Ticks between task reconsiderations. High: a slow to adapt colony.' },
  { key: 'forageDrive', def: 1, min: 0.2, max: 4, group: 'tasks', effect: 'Base stimulus to forage.' },
  { key: 'nurseDrive', def: 1, min: 0.2, max: 4, group: 'tasks', effect: 'Base stimulus to nurse.' },
  { key: 'digDrive', def: 1, min: 0.1, max: 4, group: 'tasks', effect: 'Base stimulus to dig. High: sprawling nests and fewer foragers.' },
  { key: 'guardDrive', def: 1, min: 0.1, max: 4, group: 'tasks', effect: 'Base stimulus to guard.' },
  // Disease
  { key: 'diseaseTransmission', def: 0.012, min: 0, max: 0.2, group: 'disease', effect: 'Infection passed per contact. High: epidemics.' },
  { key: 'diseaseProgress', def: 0.00012, min: 0.00001, max: 0.002, group: 'disease', effect: 'Infection growth per tick. High: faster deaths.' },
  { key: 'groomEffect', def: 0.05, min: 0, max: 0.3, group: 'disease', effect: 'Infection removed by a grooming contact.' },
  // Nest
  { key: 'digRate', def: 0.09, min: 0.01, max: 0.6, group: 'nest', effect: 'Soil work per tick by a digger. High: fast nest growth.' },
  { key: 'caveInRisk', def: 0.012, min: 0, max: 0.2, group: 'nest', effect: 'Daily base chance of roof falls in a wide chamber.' },
  { key: 'moistureGain', def: 0.5, min: 0, max: 2, group: 'nest', effect: 'How quickly rain soaks into the nest soil.' },
  { key: 'floodRate', def: 0.25, min: 0, max: 1.5, group: 'nest', effect: 'Water entering the nest from a flooded entrance.' },
  // Hazards and rivals
  { key: 'hazardRate', def: 1, min: 0, max: 5, group: 'hazards', effect: 'Multiplier on hazard appearances.' },
  { key: 'predatorStrength', def: 1, min: 0.2, max: 4, group: 'hazards', effect: 'Multiplier on predator health and kill rate.' },
  { key: 'antAttack', def: 0.03, min: 0.005, max: 0.2, group: 'combat', effect: 'Damage per tick by a worker in a fight. Soldiers multiply it.' },
  { key: 'rivalGrowth', def: 1, min: 0, max: 4, group: 'rivals', effect: 'Multiplier on rival colony growth.' },
  { key: 'rivalAggression', def: 1, min: 0, max: 4, group: 'rivals', effect: 'Multiplier on rival raid frequency.' },
  // Weather
  { key: 'rainFrequency', def: 1, min: 0, max: 4, group: 'weather', effect: 'Multiplier on rain probability. High: washed-out trails and floods.' },
  { key: 'winterSeverity', def: 1, min: 0, max: 2.5, group: 'weather', effect: 'Depth of the winter temperature drop.' },
];

/** A fresh params object, optionally with overrides, clamped to the table's ranges. */
export function defaultParams(overrides = {}) {
  const p = {};
  for (const t of TUNABLES) {
    const v = overrides[t.key];
    p[t.key] = typeof v === 'number' && Number.isFinite(v) ? Math.min(t.max, Math.max(t.min, v)) : t.def;
  }
  return p;
}
