import { type TourWorld } from '../cast/types'
import { isTheVisitors } from '../emperor'

/** Everything the aura is holding, named plainly, for Predator to work through. */
export function holdsInWorld(world: TourWorld): string[] {
  return [...roomEffects(world), ...boundObjects(world), ...guardianBeasts(world)]
}
function roomEffects(world: TourWorld) {
  return [
    ...(world.laidOpen ? ['laidOpen'] : []),
    ...(isTheVisitors(world.scarlet) ? ['emperor-time'] : []),
    ...(world.isolated ? [`isolated:${world.isolated.spaceId}`] : []),
    ...world.doors.map((id) => `door:${id}`),
    ...world.emptied.map((id) => `emptied:${id}`),
    ...(world.eye ? [`eye:${world.eye}`] : []),
    ...(world.sealed ? [`sealed:${world.sealed}`] : []),
    ...(world.phasing ? ['phasing'] : []),
    ...world.watched.map((doll) => `doll:${doll.spaceId}`),
    ...(world.dowsing ? [`dowsing:${world.dowsing}`] : []),
    // A gathered flock is a bird's worth of aura times however many came, all
    // of it still being spent — which is exactly what Predator names one at a
    // time and what the panel has to count.
    ...(world.flock ? [`birds:${world.flock.spaceId}`] : []),
  ]
}
function boundObjects(world: TourWorld) {
  return [
    ...Object.keys(world.solids).map((id) => `solid:${id}`),
    ...world.shut.map((id) => `shut:${id}`),
    ...world.guarded.map((id) => `guarded:${id}`),
    ...(world.pinned ? [`pinned:${world.pinned}`] : []),
    ...Object.keys(world.vows).map((id) => `vow:${id}`),
    ...(world.pact ? [`pact:${world.pact}`] : []),
    ...world.devouring.map((id) => `fish:${id}`),
    ...Object.keys(world.cards).map((id) => `card:${id}`),
    ...(world.double ? [`double:${world.double}`] : []),
    ...(world.worm ? [`worm:${world.worm.a}`] : []),
    ...(world.snakes ? ['snakes'] : []),
    ...(world.trap ? [`trap:${world.trap}`] : []),
    ...world.gumTraps.map((id) => `gum:${id}`),
    ...(world.gum ? [`strand:${world.gum.solidId}`] : []),
    ...world.flowered.map((id) => `flowered:${id}`),
    ...world.scattered.map((id) => `scattered:${id}`),
  ]
}
function guardianBeasts(world: TourWorld) {
  return [
    // The Guardian Spirit Beasts. Each is a hold like any other: something the
    // aura is doing to the ship that would stop if it were let go of — which is
    // what this list answers, and what Predator names one at a time.
    ...(world.medusa ? [`beast:${world.medusa}`] : []),
    ...(world.chimera ? [`chimera:${world.chimera}`] : []),
    ...(world.toad ? [`gas:${world.toad}`] : []),
    ...(world.centipede ? [`secretion:${world.centipede}`] : []),
    ...(world.cat ? [`cat:${world.cat}`] : []),
    ...(world.dragon ? [`dragon:${world.dragon}`] : []),
    ...(world.wheel ? [`wheel:${world.wheel.spaceId}`] : []),
    ...(world.smoke ? [`smoke:${world.smoke.spaceId}`] : []),
    ...world.menagerie.map((id) => `flock:${id}`),
    ...world.lit.map((id) => `lit:${id}`),
  ]
}
