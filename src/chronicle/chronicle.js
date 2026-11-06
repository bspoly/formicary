// Chronicle state. Event detection and prose generation arrive in Phase 9. For now it keeps the
// raw event stream bounded, so that other systems can emit events without knowing who listens.
const EVENT_LIMIT = 2000;

export function createChronicle(rng) {
  return { rng, entries: [], seen: {} };
}

export function stepChronicle(world) {
  if (world.chronicleEvents.length > EVENT_LIMIT) {
    world.chronicleEvents.splice(0, world.chronicleEvents.length - EVENT_LIMIT);
  }
}
