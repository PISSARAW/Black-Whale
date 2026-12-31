import type { Ship } from '../blueprint'
import { pointInPolygon, structureFootprint } from '../geometry'
import type { Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'
import { type HeldSolid, type SolidHold, type TourCastResult, type TourWorld } from '../cast/types'
import { solidNow } from './world'

export const withHold = (world: TourWorld, id: string, patch: SolidHold): TourWorld => ({
  ...world,
  solids: { ...world.solids, [id]: { ...world.solids[id], ...patch } },
})

export const dropHold = (world: TourWorld, id: string): TourWorld => {
  const solids = { ...world.solids }
  delete solids[id]
  return {
    ...world,
    solids,
    copies: world.copies.filter((copy) => copy.id !== id),
    // A thing put back is a thing out of the bag: Nen Stitches undoes being
    // swallowed like it undoes everything else, and Blinky cannot then be asked
    // for something that is standing in the room again.
    hoover: world.hoover.filter((held) => held !== id),
  }
}

/** Half the diagonal of a solid: how far off its centre you have to stand. */
export const clearanceOf = (structure: Structure) =>
  Math.hypot(structure.size[0], structure.size[1]) / 2

/**
 * The metres a standing body takes up, for anything reeled in towards one.
 *
 * The same half-metre `footing.ts` gives the visitor: a wardrobe that finished
 * its trip inside the person who pulled it would be a collision the walk has no
 * way to resolve, so the contraction stops one body's width short.
 */
export const VISITOR_CLEARANCE = 0.5

/**
 * Moves a solid, but never out through the wall of the room it stands in.
 *
 * A bed shoved through the party wall would be a claim about the ship rather
 * than about the technique, so a push that would leave the room is spent
 * against it and the solid stays where it is.
 */
export function shove(ship: Ship, solid: HeldSolid, delta: Vec2): Vec2 | null {
  const { structure, hold } = solid
  const now = solidNow(structure, hold)
  const room = ship.spaces.get(structure.spaceId)
  if (!room) return null
  const target: Vec2 = [now.at[0] + delta[0], now.at[1] + delta[1]]
  const outline = structureFootprint({ ...now, at: target })
  return outline.every((corner) => pointInPolygon(corner, room.footprint)) ? target : null
}

// ── Order Stamp ───────────────────────────────────────────────────────────
//
// The one technique in the walk that keeps a crowd rather than a target, so
// its three pieces of bookkeeping live together here rather than inside the
// roster below.

/** How many heads the stamp can be on at once. */
export const STAMP_LIMIT = 20

/** Everything wearing the 人, whether or not it is being spoken to. */
export const stampedPuppets = (world: TourWorld): string[] =>
  Object.entries(world.solids)
    .filter(([, hold]) => hold.stamped && !hold.gone)
    .map(([id]) => id)

/** The puppets an order would actually reach. */
export const lockedPuppets = (world: TourWorld): string[] =>
  Object.entries(world.solids)
    .filter(([, hold]) => hold.stamped && hold.locked && !hold.gone)
    .map(([id]) => id)

/**
 * The order itself: one simple instruction, and it goes to the locked only.
 *
 * They are set down in a ring around the point that was pointed at, because
 * twenty puppets sent to one spot would be twenty puppets inside each other.
 * The stamp is not spent by being obeyed — they stay stamped and stay locked,
 * so the next order finds the same crowd.
 */
export function orderThePuppets(world: TourWorld, room: Space, to: Vec2): TourCastResult {
  const locked = lockedPuppets(world)
  if (!locked.length) {
    return { world, report: { kind: 'no-lock', stamped: stampedPuppets(world).length } }
  }

  const solids = { ...world.solids }
  locked.forEach((id, index) => {
    const angle = (index * Math.PI * 2) / locked.length
    const ring = locked.length > 1 ? 1.4 : 0
    const stood: Vec2 = [to[0] + Math.cos(angle) * ring, to[1] + Math.sin(angle) * ring]
    // A puppet told to go somewhere goes somewhere inside the room: a ring wide
    // enough to keep twenty apart is wide enough to put one through a bulkhead,
    // and a solid standing in the steel is a wall the visitor cannot get past.
    solids[id] = { ...solids[id], at: pointInPolygon(stood, room.footprint) ? stood : to }
  })

  return {
    world: {
      ...world,
      solids,
      // A puppet that walked into another room stands in that room now, the
      // same way a relay's cargo does.
      copies: world.copies.map((copy) =>
        locked.includes(copy.id) ? { ...copy, spaceId: room.id } : copy,
      ),
    },
    report: { kind: 'ordered', spaceId: room.id, puppets: locked.length },
  }
}
