import { type TierPlan, type Ship } from './blueprint'
import { doorwaySurfaceRise } from './standingSurface'
import { EPSILON, STEP_UP, pointInPolygon, blocksTheFloor, structureFootprint } from './geometry'
import { type Doorway, type Structure, type Vec2 } from '@black-whale/scene-kit/tour/types'

function checkDoorway(plan: TierPlan, doorway: Doorway, issues: string[]) {
  const middle: Vec2 = [
    (doorway.start[0] + doorway.end[0]) / 2,
    (doorway.start[1] + doorway.end[1]) / 2,
  ]
  const along = Math.hypot(doorway.end[0] - doorway.start[0], doorway.end[1] - doorway.start[1])
  if (along < EPSILON) return
  const normal: Vec2 = [
    -(doorway.end[1] - doorway.start[1]) / along,
    (doorway.end[0] - doorway.start[0]) / along,
  ]

  for (const structure of plan.structures) {
    if (!obstructs(structure, doorway)) continue
    const outline = structureFootprint(structure)
    for (const step of [-1.2, 1.2]) {
      const at: Vec2 = [middle[0] + normal[0] * step, middle[1] + normal[1] * step]
      if (pointInPolygon(at, outline)) {
        issues.push(`structure ${structure.id}: stands in the doorway ${doorway.a} | ${doorway.b}`)
      }
    }
  }
}
function obstructs(structure: Structure, doorway: Doorway) {
  if (structure.spaceId !== doorway.a && structure.spaceId !== doorway.b) return false
  // Only what stands on the floor can shut a door. A solid hung clear of
  // the head is the case `blocksTheFloor` already exists for: the casino
  // mezzanine over its shops, the marquee over the police-station doors.
  if (!blocksTheFloor(structure) || (structure.kind === 'platform' && /-stair-/.test(structure.id)))
    return false
  return true
}
function checkThresholds(ship: Ship, issues: string[]) {
  // Two floors at different heights may share a doorway, so long as the
  // difference is one the visitor takes in stride. Past that it is a fall
  // dressed as a door.
  for (const plan of ship.plans.values()) {
    for (const doorway of plan.doorways) {
      const rise = doorwaySurfaceRise(plan, doorway)
      if (rise > STEP_UP + EPSILON) {
        issues.push(`doorway ${doorway.a} | ${doorway.b}: ${rise} m is a climb, not a step`)
      }
    }
  }
}
function checkConnectivity(ship: Ship, issues: string[]) {
  const source = ship.blueprint
  const start = source.spaces[0]
  if (start) {
    const reached = new Set<string>([start.id])
    const queue = [start.id]
    while (queue.length) {
      for (const next of ship.adjacency.get(queue.shift()!) ?? []) {
        if (reached.has(next)) continue
        reached.add(next)
        queue.push(next)
      }
    }
    for (const space of source.spaces) {
      if (!reached.has(space.id)) issues.push(`space ${space.id}: unreachable from ${start.id}`)
    }
  }
}
export function checkRoutes(ship: Ship, issues: string[]) {
  // A doorway is derived from a shared wall, so nothing in the room knows it is
  // there. A solid set down in front of one leaves an opening that is drawn,
  // walked through by the connectivity check, and shut in the visitor's face.
  for (const plan of ship.plans.values()) {
    for (const doorway of plan.doorways) {
      checkDoorway(plan, doorway, issues)
    }
  }
  checkThresholds(ship, issues)
  checkConnectivity(ship, issues)
}
