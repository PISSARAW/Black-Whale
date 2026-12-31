import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { acceptsFamily } from '$lib/nen/targeting'
import type { Ship } from '../blueprint'
import { centroid } from '../geometry'
import type { Structure, Vec2 } from '@black-whale/scene-kit/tour/types'
import { type TourCastInput, type TourCastResult, type TourWorld } from '../cast/types'
import { punchRuns } from '../punch'
import { landingIn } from '../hatsuPlan'
import { nenHeld, solidById, onFloorOf, solidNow } from './world'
import { withHold, orderThePuppets } from './movement'
import { SOLID_CASTS } from './solidActions'
import { CAPACITY } from './limits'

/**
 * Anything aimed at a solid while Kurton is being ridden loads it instead, up
 * to the five he carries: a vehicle passes what it is given to its hold.
 */
export function loadIntoHold(world: TourWorld, structure: Structure | null): TourCastResult | null {
  if (!world.body.riding || !structure) return null
  if (world.body.passengers.includes(structure.id)) return null
  if (world.body.passengers.length >= CAPACITY) return { world, report: { kind: 'hold-full' } }

  const passengers = [...world.body.passengers, structure.id]
  return {
    world: { ...withHold(world, structure.id, {}), body: { ...world.body, passengers } },
    report: { kind: 'loaded', solidId: structure.id, passengers: passengers.length },
  }
}

/**
 * The three casts that do not go to the solid the visitor is aiming at.
 *
 * Winding up needs nothing to hit, the confetti goes wherever it first stuck,
 * and Transport Portals asks for a room second. Each is answered before the
 * target is looked up, because for these the target is not where the cast goes.
 */
export function castPastTheTarget(
  world: TourWorld,
  kind: HatsuInteractionKind,
  aimedAt: { input: TourCastInput; structure: Structure | null },
): TourCastResult | null {
  const { input, structure } = aimedAt
  const { ship } = input

  return (
    prepareStrike() ?? castVacuum() ?? commandPuppets() ?? strikeThroughSurface() ?? relayCargo()
  )

  function prepareStrike(): TourCastResult | null {
    if (kind === 'windup' && !structure) {
      // Whose arm is turning. Phinks walking the lower decks towards the hunt
      // with his arm already going used to wind up the *visitor's*, because the
      // conduct casts through this same door and there was one counter for the
      // whole ship. His gauge is his; the visitor's is `windup`.
      const by = input.caster
      if (by) {
        const turns = (world.winding[by] ?? 0) + 1
        return {
          world: { ...world, winding: { ...world.winding, [by]: turns } },
          report: { kind: 'wound-up', turns, by },
        }
      }
      const turns = world.windup + 1
      return { world: { ...world, windup: turns }, report: { kind: 'wound-up', turns, by: null } }
    }

    if (kind === 'shred' && world.wound) return shredTheWound(world, ship, world.wound)
    return null
  }

  function castVacuum(): TourCastResult | null {
    // The aura runs along the floor and comes up wherever it was sent, and a
    // stretch of empty deck is somewhere it can be sent: the technique was
    // refusing every room the reticle happened to cross without a solid in it,
    // which from inside the walk was a punch that did nothing four casts in five.
    // Nothing is struck and nothing is moved — the floor answers, and that is the
    // whole of the report.
    // Nothing down the reticle, and something in the bag: the last thing in is
    // the first thing out, set down where the aura came down. An empty bag falls
    // back to what Blinky did before he had one — the room, swallowed whole.
    if (kind === 'vacuum' && !structure) {
      const room = input.targetId ? ship.spaces.get(input.targetId) : null
      if (!room) return { world, report: { kind: 'no-target' } }
      const last = world.hoover[world.hoover.length - 1]
      const coughed = solidById(ship, world, last ?? null)
      if (!coughed) {
        if (nenHeld(world).includes(room.id)) {
          return { world, report: { kind: 'refused', spaceId: room.id } }
        }
        if (world.emptied.includes(room.id)) {
          return { world, report: { kind: 'emptied', spaceId: room.id, structures: 0 } }
        }
        const structures = ship.structures.filter((solid) => solid.spaceId === room.id).length
        return {
          world: { ...world, emptied: [...world.emptied, room.id] },
          report: { kind: 'emptied', spaceId: room.id, structures },
        }
      }
      const hoover = world.hoover.slice(0, -1)
      return {
        world: {
          ...withHold(world, coughed.id, {
            gone: false,
            at: landingIn(room, { at: input.at, heading: input.heading })[room.id],
          }),
          hoover,
          // It comes out where it was put down, so it belongs to that room now.
          copies: world.copies.map((copy) =>
            copy.id === coughed.id ? { ...copy, spaceId: room.id } : copy,
          ),
        },
        report: { kind: 'coughed-up', solidId: coughed.id, spaceId: room.id, held: hoover.length },
      }
    }
    return null
  }

  function commandPuppets(): TourCastResult | null {
    // Order Stamp aimed at no solid is the order: the stamp is already on the
    // heads that matter, and this is the click that tells the locked ones where
    // to go. Nothing locked and the order is spoken into the room and ignored,
    // which is the whole point of the lock.
    if (kind === 'command' && !structure) {
      const room = input.targetId ? ship.spaces.get(input.targetId) : null
      if (!room) return { world, report: { kind: 'no-target' } }
      return orderThePuppets(
        world,
        room,
        landingIn(room, { at: input.at, heading: input.heading })[room.id],
      )
    }
    return null
  }

  function strikeThroughSurface(): TourCastResult | null {
    // The same blow with nothing under the reticle but deck: the exit is the
    // point the aura came down at in the room aimed at, and the rule is the same
    // rule — a room across an open well is a room the fist cannot reach.
    if (kind === 'remote-strike' && !structure) {
      const room = input.targetId ? ship.spaces.get(input.targetId) : null
      if (!room) return { world, report: { kind: 'no-target' } }
      const exit =
        landingIn(room, { at: input.at, heading: input.heading })[room.id] ?? centroid(room)
      const through = punchRuns({
        from: input.at,
        to: exit,
        onFloor: onFloorOf(ship, room.tierId),
      })
      if (!through) return { world, report: { kind: 'punch-refused', spaceId: room.id } }
      return { world, report: { kind: 'came-up-empty', spaceId: room.id, through } }
    }
    return null
  }

  function relayCargo(): TourCastResult | null {
    if (kind === 'relay' && world.pairing) {
      const cargoId = world.pairing
      const cargo = solidById(ship, world, cargoId)
      const room = input.targetId ? ship.spaces.get(input.targetId) : null
      if (!cargo || !room) return { world, report: { kind: 'no-target' } }
      return {
        world: {
          ...withHold(world, cargoId, { at: centroid(room) }),
          pairing: null,
          // The cargo now stands in the far relay, so it belongs to that room.
          copies: world.copies.map((copy) =>
            copy.id === cargoId ? { ...copy, spaceId: room.id } : copy,
          ),
        },
        report: { kind: 'cargo-landed', solidId: cargoId, spaceId: room.id },
      }
    }
    return null
  }
}

/** One more volley into whatever the confetti is already stuck to. */
export function shredTheWound(world: TourWorld, ship: Ship, woundId: string): TourCastResult {
  const wounded = solidById(ship, world, woundId)
  const hold = world.solids[woundId]
  if (!wounded || hold?.gone) {
    return { world: { ...world, wound: null }, report: { kind: 'no-solid' } }
  }
  const left = (hold?.scale ?? 1) * 0.7
  if (left < 0.2) {
    return {
      world: { ...withHold(world, woundId, { gone: true }), wound: null },
      report: { kind: 'shattered', solidId: woundId, by: 'shred' },
    }
  }
  return {
    world: withHold(world, woundId, { scale: left }),
    report: { kind: 'shred-cut', solidId: woundId, left: Math.round(left * 100) },
  }
}

/**
 * One cast on the solid.
 *
 * Split out of `castInTour` because the two halves share nothing but the world:
 * a room is a place and a solid is a thing, and the rules that bind them —
 * Snake Arm holding one fast, Nen Stitches putting one back — are all here.
 */
export function castOnSolid(
  world: TourWorld,
  kind: HatsuInteractionKind,
  input: TourCastInput,
): TourCastResult {
  const { ship, targetSolidId, at, heading = 0 } = input
  const structure = solidById(ship, world, targetSolidId ?? null)

  const elsewhere =
    loadIntoHold(world, structure) ?? castPastTheTarget(world, kind, { input, structure })
  if (elsewhere) return elsewhere

  if (!structure) return { world, report: { kind: 'no-solid' } }
  const id = structure.id
  const hold = world.solids[id]

  function blockedByHold(): TourCastResult | null {
    // Snake Arm holds a thing fast. Only the chain that undoes damage, and the
    // blast that strips holds off a room, get past it.
    if (!hold) return null
    if (hold.bound && kind !== 'serpent' && kind !== 'stitch') {
      return { world, report: { kind: 'bound-fast', solidId: id } }
    }
    if (hold.gone && kind !== 'stitch') return { world, report: { kind: 'no-solid' } }

    // In the cloth, and nothing reaches it there. Everything comes out of Fun Fun
    // Cloth unharmed — that is the rule ch. 372 states — so a blow aimed at a
    // package is refused with the rule rather than being allowed to mark it. Only
    // the cloth itself answers, which is how the thing gets out again.
    if (hold.pocketed && kind !== 'pocket') {
      return { world, report: { kind: 'in-the-cloth', solidId: id } }
    }
    return null
  }
  const blockedByHoldResult = blockedByHold()
  if (blockedByHoldResult) return blockedByHoldResult

  const away = (metres: number): Vec2 => {
    const now = solidNow(structure, hold)
    const dx = now.at[0] - at[0]
    const dz = now.at[1] - at[1]
    const length = Math.hypot(dx, dz) || 1
    return [(dx / length) * metres, (dz / length) * metres]
  }

  // What may be aimed at a solid is the module's declaration, not this table's
  // shape: the table says how the cast looks, the manifest says whether it is
  // allowed at all. The two agree for the eighty-two — `targeting.test.ts`
  // holds them to it — so this refuses nothing the walk used to do.
  const cast = acceptsFamily(kind, 'solid') ? SOLID_CASTS[kind] : undefined
  return cast
    ? cast({
        world,
        ship,
        structure,
        hold,
        id,
        heading,
        away,
        mark: input.mark ?? 'sun',
        at,
        standingIn: input.standingIn,
      })
    : { world, report: { kind: 'inert' } }
}
