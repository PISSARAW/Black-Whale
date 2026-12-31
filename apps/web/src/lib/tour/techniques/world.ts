import type { Ship } from '../blueprint'
import {
  blocksTheFloor,
  distanceTo,
  pointInPolygon,
  structureWalls,
  wanderOffset,
} from '../geometry'
import type { Space, Structure, Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'
import {
  type DeckMoment,
  type LoadedDeck,
  type SolidHold,
  type Stood,
  type TourCastResult,
  type TourWorld,
} from '../cast/types'
import { FLOCK_PER_ROOM, FLOCK_ROOMS } from '../effects'
import { gumTension } from '../gum'
import { emptiedOn } from '../hatsuPlan'
import { CAPACITY } from './limits'

/**
 * The techniques that have something to take hold of in a reconstruction.
 *
 * The archive holds eighty-two, and most of them work on what a page *says*:
 * they seal a control, forge a heading, read a chapter that has not happened
 * yet. The walk has none of that — it has rooms, walls, doors, distance, a
 * visitor and the punishments it deals them — so a technique is carried across
 * only when one of those is what it is actually about. The rest stay inert here
 * and say so, which is honest: a technique that quietly did nothing would be
 * worse than one that tells you the walk is the wrong ground for it.
 */
export const without = <T>(list: T[], predicate: (item: T) => boolean) =>
  list.filter((i) => !predicate(i))

/** Rooms whose contents the aura is holding, which Blinky will not swallow. */
export function nenHeld(world: TourWorld): string[] {
  return [
    ...(world.isolated ? [world.isolated.spaceId] : []),
    ...world.doors,
    ...world.watched.map((doll) => doll.spaceId),
    ...(world.eye ? [world.eye] : []),
  ]
}

// ── The solids ────────────────────────────────────────────────────────────
//
// Everything from here to `castInTour` is the second noun the walk learned:
// the thing standing in the room, as opposed to the room. It is deliberately
// the same shape as the first — a value in `TourWorld`, a pure reducer, and a
// renderer that knows nothing but how to draw what it is handed.

/** The blueprint's record for a solid, or the Gallery Fake copy standing in for one. */
export function solidById(ship: Ship, world: TourWorld, id: string | null): Structure | null {
  if (!id) return null
  return (
    ship.structures.find((structure) => structure.id === id) ??
    world.copies.find((copy) => copy.id === id) ??
    null
  )
}

/**
 * Whether there is anything under this point on this deck to strike through.
 *
 * The same question the footing asks and the thread asks, put once so that
 * Remote Punch's one rule — the blow goes through matter, not through air — is
 * decided by the ship's own plan rather than by a number. A point inside any
 * room's outline has deck under it; a point inside none is the open well over
 * the promenade, and that is what the aura will not cross.
 *
 * Note what this deliberately does *not* consult: walls. A bulkhead is matter,
 * and ch. 385 draws the fist coming out of the leaf of a closed door — a model
 * in which steel stopped the aura would refuse the panel the ability is drawn
 * in. See `punch.ts`.
 */
export function onFloorOf(ship: Ship, tierId: string): (at: Vec2) => boolean {
  const outlines = [...ship.spaces.values()]
    .filter((space) => space.tierId === tierId)
    .map((space) => space.footprint)
  return (at) => outlines.some((outline) => pointInPolygon(at, outline))
}

/**
 * What the strand out of the wrist is holding right now, from 0 to 1.
 *
 * Nought when there is nothing stuck, which is not a refusal: the gum still
 * has the body it came out of to contract against. `gum.ts` owns the reading;
 * this only finds the far end of the filament in the ship and hands it over.
 */
export function strandTension(world: TourWorld, ship: Ship, at: Vec2): number {
  if (!world.gum) return 0
  const anchor = solidById(ship, world, world.gum.solidId)
  if (!anchor) return 0
  const now = solidNow(anchor, world.solids[world.gum.solidId])
  return gumTension(world.gum, Math.hypot(now.at[0] - at[0], now.at[1] - at[1]))
}

/**
 * The solid as the aura currently leaves it.
 *
 * The blueprint's own record is never edited: what is stored is a modifier,
 * and this is where the two are put together, so `/tour/sources` and the
 * validator go on reading the ship as it was drawn.
 */
export function solidNow(structure: Structure, hold: SolidHold | undefined): Structure {
  if (!hold) return structure
  const scale = hold.scale ?? 1
  return {
    ...structure,
    at: hold.at ?? structure.at,
    rotation: hold.rotation ?? structure.rotation,
    size: [structure.size[0] * scale, structure.size[1] * scale],
    height: structure.height * (hold.squash ?? 1),
    kind: hold.kind ?? structure.kind,
    // A copy has none of the original's standing: it is drawn cold, like every
    // other thing in the walk that no page supports.
    provenance: hold.copyOf ? 'inferred' : structure.provenance,
    aura: hold.aura ?? structure.aura,
  }
}

/**
 * Momoze's flock, out over the rooms nearest wherever the visitor is.
 *
 * Not a cast. Everything else in the walk that puts something in the ship is
 * aimed at a room, and this one has nothing to aim: what the ability does is
 * ask, endlessly, wherever it happens to be, and the beasts are the asking. So
 * the page looses them the moment the aura goes up — see the passive branch in
 * `/tour` — and this is what it calls.
 *
 * They are loosed over the ten rooms nearest the visitor, which is the snakes'
 * own reach and deliberately the same number: it is the walk's established
 * answer to "near where you are standing", and a flock spread over three
 * hundred rooms is a flock nobody ever meets. `null` when they are already out,
 * so raising the aura twice does not re-roll where they are.
 */
export function looseTheFlock(world: TourWorld, ship: Ship, from: Stood): TourCastResult | null {
  const { at, standingIn } = from
  if (world.menagerie.length) return null
  const here = standingIn ? ship.spaces.get(standingIn) : null
  const rooms = [...ship.spaces.values()]
    .filter((space) => space.tierId === (here?.tierId ?? ship.tiers[0].id))
    .map((space) => ({ space, distance: distanceTo(ship, space, { at, standingIn }).metres }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, FLOCK_ROOMS)
    .map((near) => near.space.id)
  return {
    world: { ...world, menagerie: rooms },
    report: { kind: 'flock-loosed', rooms: rooms.length, beasts: rooms.length * FLOCK_PER_ROOM },
  }
}

/**
 * Where a Guardian Spirit Beast comes up: in front of the visitor, or nowhere.
 *
 * The spot and the way they were facing together, because the apparition layer
 * needs both to put the body where it will be seen.
 *
 * `null` when the walk does not know what room the caster is in — cast from the
 * index rather than from the deck — and the apparition layer then falls back to
 * the room the beast was sent to, which is the only other honest answer.
 */
export const calledUp = (spaceId: string | null, at: Vec2, heading = 0) =>
  spaceId ? { spaceId, at, heading } : null

/**
 * Everything actually standing in a room, the aura's own copies included.
 *
 * What "in the room" means to a technique that works on a whole room at once:
 * the blueprint's fittings and Gallery Fake's copies together, less whatever
 * has already been swallowed, shredded or transformed out of existence.
 */
export const standingIn = (ship: Ship, world: TourWorld, spaceId: string): Structure[] =>
  [...ship.structures, ...world.copies]
    .filter((solid) => {
      const hold = world.solids[solid.id]
      if (hold?.gone) return false
      // In the cloth is in nobody's room. It is not destroyed — it left with
      // whoever wrapped it, and it comes back whole. See `SolidHold.pocketed`.
      if (hold?.pocketed) return false
      return (hold?.spaceId ?? solid.spaceId) === spaceId
    })
    // Set down somewhere the blueprint never drew it, the solid still has to
    // answer as a thing standing in *this* room.
    .map((solid) => {
      const moved = world.solids[solid.id]?.spaceId
      return moved && moved !== solid.spaceId ? { ...solid, spaceId: moved } : solid
    })

/**
 * A room the jellyfish has let go of: everything in it back on its own floor.
 *
 * Only the levitation is taken off. A thing that was pushed, grown or stamped
 * before the beast got hold of it keeps all of that — the beast lifted it, it
 * did not repair it — and a thing the walk was holding *only* because it was in
 * the air is let go of entirely, or the empty hold would keep it out of the
 * deck's own mesh for good.
 */
export function settleTheRoom(world: TourWorld, ship: Ship, spaceId: string): TourWorld {
  const solids = { ...world.solids }
  for (const solid of standingIn(ship, world, spaceId)) {
    const hold: SolidHold = { ...solids[solid.id] }
    delete hold.adrift
    if (Object.keys(hold).length) solids[solid.id] = hold
    else delete solids[solid.id]
  }
  return { ...world, solids }
}

// A visit represents one day. Picking up a coin cannot mature or mint another.
export function takeTheCoin(world: TourWorld): TourCastResult | null {
  const wheel = world.wheel
  if (!wheel || world.body.gilded > 0) return null
  const gilded = world.body.gilded + wheel.coin
  return {
    world: {
      ...world,
      wheel: null,
      body: { ...world.body, gilded },
    },
    report: { kind: 'coin-taken', spaceId: wheel.spaceId, value: wheel.coin, gilded },
  }
}

/** Everything one air took hold of, which is what the panel counts. */
export const dancingSolidIds = (world: TourWorld): string[] =>
  Object.entries(world.solids)
    .filter(([, hold]) => hold.dancing && !hold.gone)
    .map(([id]) => id)

/** Everything the walk has to draw itself on one deck, ready to extrude. */
export function detachedOn(
  ship: Ship,
  world: TourWorld,
  on: LoadedDeck,
): { structure: Structure; room: Space }[] {
  const { tierId, seconds = 0, carrier } = on
  const emptied = new Set(emptiedOn(world, tierId, ship))
  const out: { structure: Structure; room: Space }[] = []

  for (const [id, hold] of Object.entries(world.solids)) {
    if (hold.gone) continue
    // Folded into Fun Fun Cloth, so it is not standing anywhere: it left with
    // whoever wrapped it. Skipped here as well as in `standingIn`, or the scene
    // would go on drawing a package in the room it was taken out of — which is
    // the one thing ch. 372 does not draw.
    if (hold.pocketed) continue
    const original = solidById(ship, world, id)
    if (!original) continue
    // Set down somewhere the blueprint never put it. The room the scene draws
    // it in has to be the room it is *in*, not the room it came from.
    const room = ship.spaces.get(hold.spaceId ?? original.spaceId)
    if (!room || room.tierId !== tierId || emptied.has(room.id)) continue

    const movedStructure = () => {
      let structure = solidNow(original, hold)
      // Riding: set around the vehicle rather than where it was picked up.
      if (carrier && world.body.passengers.includes(id)) {
        const seat = world.body.passengers.indexOf(id)
        const angle = (seat * Math.PI * 2) / CAPACITY
        structure = {
          ...structure,
          at: [carrier[0] + Math.cos(angle) * 1.6, carrier[1] + Math.sin(angle) * 1.6],
        }
      }
      if (hold.alive) {
        const drift = wanderOffset(id, seconds)
        structure = { ...structure, at: [structure.at[0] + drift[0], structure.at[1] + drift[1]] }
      }
      return structure
    }
    const structure = movedStructure()
    out.push({ structure, room })
  }
  return out
}

/** What those solids stop the visitor with, since they are no longer in the deck. */
export function solidWalls(ship: Ship, world: TourWorld, on: DeckMoment): WallSegment[] {
  const { tierId, seconds = 0 } = on
  // What is being carried is not something to walk around: it moves with you.
  // Nor is what is over your head — a room Camilla's beast has hold of has
  // nothing on its floor, and that is most of what the technique feels like
  // from inside it.
  return (
    detachedOn(ship, world, { tierId, seconds })
      .filter(({ structure }) => !world.body.passengers.includes(structure.id))
      .filter(({ structure }) => !world.solids[structure.id]?.adrift)
      // And what the drill went through is not either: the hole is the whole of
      // what the walk can show of a bore, so it has to be a hole you can use.
      .filter(({ structure }) => !world.solids[structure.id]?.bored)
      .filter(({ structure }) => blocksTheFloor(structure))
      .flatMap(({ structure }) => structureWalls(structure))
  )
}
