import { ceilingOf, floorOf, type Ship } from './blueprint'
import { centroid, type TourWorld } from './hatsu'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
/** How wide a mouth of the tunnel stands, in metres. A door, not a gate. */
export const PORTAL_RADIUS = 1.15

/**
 * How close is close enough to have stepped into the tunnel.
 *
 * Slightly wider than the mouth itself: the walk is a camera at head height and
 * the ring is a disc on the floor, so a visitor who has walked into it is
 * measured against where their feet are, and a hair of margin is what stops a
 * shoulder passing through a doorway nobody meant to take.
 */
export const PORTAL_REACH = PORTAL_RADIUS + 0.35
/** The floor and the headroom of a room, both in metres above sea level. */
export function room(ship: Ship, space: Space) {
  const tier = ship.tiers.find((candidate) => candidate.id === space.tierId)
  if (!tier) return null
  const floor = floorOf(space, tier)
  return { floor, ceiling: floor + ceilingOf(space, tier), at: centroid(space) }
}

/** Where the walk is standing: a point on a deck, and which deck it is. */
export interface Footing {
  at: Vec2
  tierId: string
  /** Current room, when the renderer knows it and may lazily materialize occupants. */
  spaceId?: string | null
}

/**
 * Where the two ends of Fugetsu's tunnel stand.
 *
 * The middle of the room, at head height: a door has to be somewhere a visitor
 * can walk into, and the centre is the one point of a room the walk can always
 * name without a second value in the world. A half-placed tunnel has one end
 * and cannot be crossed, so it is listed but never paired.
 */
export function wormMouths(
  ship: Ship,
  world: TourWorld,
): { spaceId: string; tierId: string; at: Vec2; y: number }[] {
  const worm = world.worm
  if (!worm) return []
  const mouths: { spaceId: string; tierId: string; at: Vec2; y: number }[] = []
  for (const id of [worm.a, worm.b]) {
    const space = id ? ship.spaces.get(id) : null
    const measured = space ? room(ship, space) : null
    if (!space || !measured) continue
    mouths.push({
      spaceId: space.id,
      tierId: space.tierId,
      // Where the door was put, which is where the aura came down — the same
      // point the ring is drawn at. Read off the middle of the room instead and
      // the doorway you can see and the doorway you can walk into are two
      // different places, which is a tunnel that cannot be entered.
      at: world.landed[space.id] ?? measured.at,
      y: Math.min(measured.floor + 0.65, measured.ceiling - 0.3),
    })
  }
  return mouths
}

/**
 * Which mouth of the tunnel the visitor has walked into, if either.
 *
 * The walk used to teleport anyone who set foot in the room, which meant a
 * tunnel you could not stand beside and could not choose to take. Now it is the
 * doorway itself that has to be crossed: the visitor's own position against the
 * mouth on the deck they are on.
 */
export function wormMouthAt(ship: Ship, world: TourWorld, standing: Footing): string | null {
  const { at, tierId } = standing
  for (const mouth of wormMouths(ship, world)) {
    if (mouth.tierId !== tierId) continue
    if (Math.hypot(mouth.at[0] - at[0], mouth.at[1] - at[1]) <= PORTAL_REACH) return mouth.spaceId
  }
  return null
}
