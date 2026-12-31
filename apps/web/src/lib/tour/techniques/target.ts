import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { acceptsFamily } from '$lib/nen/targeting'
import { BODY_HATSU_KINDS, EITHER_TARGET, ROOM_OR_BODY, SOLID_HATSU_KINDS } from '../cast/kinds'
import { type TourCastInput, type TourCastResult, type TourWorld } from '../cast/types'
import { daysLeft, isLocked } from '../decipher'
import { nextSign } from '../texture'
import { landingIn } from '../hatsuPlan'
import { toolFor } from '../solidTechniques'

import { withHold } from './movement'
import { castOnSolid } from './solidTarget'
import { castOnBody } from './bodyTarget'
import { castOnTechniques, BOOK_HATSU_KINDS } from './techniques'
import { pullBackTheBody, castWithoutARoom } from './projection'
import { ROOM_CASTS } from './roomActions'

/**
 * Texture Surprise laid on a door rather than on a thing.
 *
 * The room aimed at, or the one being stood in when the reticle is on nothing —
 * a plaque is read from the corridor as readily as from inside. What it writes
 * is a room id and nothing else: `identityOf` copies the name across and leaves
 * the category, the provenance and the source where they were, so the panel
 * reads the lie and the card reads the room.
 */
export function forgeTheSign(world: TourWorld, input: TourCastInput): TourCastResult {
  const spaceId = input.targetId ?? input.standingIn
  const space = spaceId ? input.ship.spaces.get(spaceId) : null
  if (!space) return { world, report: { kind: 'no-target' } }

  const siblings = [...input.ship.spaces.values()]
    .filter((other) => other.tierId === space.tierId)
    .map((other) => other.id)
  const next = nextSign(siblings, space.id, world.signs[space.id] ?? null)
  const signs = { ...world.signs }
  if (next) signs[space.id] = next
  else delete signs[space.id]

  return {
    world: { ...world, signs },
    report: next
      ? { kind: 'sign-forged', spaceId: space.id, asId: next }
      : { kind: 'sign-restored', spaceId: space.id },
  }
}

export function runCast(
  world: TourWorld,
  kind: HatsuInteractionKind,
  input: TourCastInput,
): TourCastResult {
  const { ship, targetId, standingIn, at } = input

  // The first applicable target owns the cast. Later handlers must stay lazy.
  return (
    checkAvailability() ??
    castOnBodyOrSolid() ??
    castOnObject() ??
    castWeapon() ??
    castWithoutARoom(world, kind, input) ??
    castInRoom()
  )

  function checkAvailability(): TourCastResult | null {
    const pulledBack = pullBackTheBody(world)
    if (pulledBack) return pulledBack

    // The five minutes ch. 380 pairs with the year, ahead of everything else
    // including the console's lock: a body with no Nen at all is not a body that
    // is busy, it is a body that has none. Emperor Time itself is refused here
    // too, which is the point — the price cannot be paid a second time to escape
    // the first.
    if (world.forcedZetsu > 0) {
      return { world, report: { kind: 'in-forced-zetsu', left: world.forcedZetsu } }
    }

    // Combo Master's lock, ahead of everything: while the console is reading or
    // building it has the whole of its user's aura, and nothing else goes out.
    // The panel greys the wheel off this same answer and quotes the condition —
    // a refusal a reader can see is worth more than a key that does nothing.
    if (kind !== 'decipher' && isLocked(world)) {
      return {
        world,
        report: { kind: 'console-locked', left: world.decipher ? daysLeft(world.decipher) : 0 },
      }
    }
    return null
  }

  function castOnBodyOrSolid(): TourCastResult | null {
    // The body goes first, because most of what is worn is only ever worn. The
    // ones in `EITHER_TARGET` are the exception: a thing under the reticle takes
    // the cast instead, and the body only gets it when the reticle is empty.
    if (
      BODY_HATSU_KINDS.has(kind) &&
      (!EITHER_TARGET.has(kind) ||
        (!input.targetSolidId && (!ROOM_OR_BODY.has(kind) || !input.targetId)))
    ) {
      return castOnBody(world, kind, input)
    }
    if (SOLID_HATSU_KINDS.has(kind) && (!EITHER_TARGET.has(kind) || input.targetSolidId)) {
      return castOnSolid(world, kind, input)
    }
    return null
  }

  function castOnObject(): TourCastResult | null {
    /**
     * Air Blow held on a thing, which is the one thing it is *not* recorded doing.
     *
     * The catalogue's entry is four sentences long and three of them say the same
     * thing: it comes out of the left palm, contact does not appear to be
     * required, and its precise functioning remains unknown. Nothing about a
     * rate, nothing about a reach, nothing about what a second gust adds to the
     * first. So the walk offers the sustained fire and refuses it with its
     * reason, which is more honest than inventing a cadence and quieter than
     * hiding the key: a reader who tries it learns what the archive does not say.
     *
     * Decided here rather than in the room table, because what it is refusing is
     * the *reticle* — a thing rather than a room — and the room table never sees
     * one: aimed at the deck the same key still sweeps the compartment.
     */
    if (kind === 'blast' && input.targetSolidId) {
      return { world, report: { kind: 'blast-solid-refused', solidId: input.targetSolidId } }
    }

    // The plaque. A cabin number is a flat, limited surface with writing on it,
    // which is the technique's own description of what it takes — so with nothing
    // under the reticle the mask goes on the door of the room being looked at,
    // and repaints the one thing a door carries. Decided here for the reason the
    // gust above is: the room table would have to be told that a room aimed at
    // and a room stood in are different, and here they already are.
    if (kind === 'disguise') return forgeTheSign(world, input)

    // The cloth opened with nothing under the reticle: whatever is folded away
    // comes out here. The only way out there can be — a package is standing in no
    // room, so the reticle has nothing to find — and it is also the gesture
    // ch. 372 draws, which is a thing being set down somewhere else.
    if (kind === 'pocket') {
      const packed = Object.entries(world.solids).find(([, hold]) => hold.pocketed)
      if (!packed) return { world, report: { kind: 'nothing-in-the-cloth' } }
      if (!input.standingIn) return { world, report: { kind: 'no-target' } }
      return {
        world: withHold(world, packed[0], {
          pocketed: false,
          scale: 1,
          squash: 1,
          at: input.at,
          spaceId: input.standingIn,
        }),
        report: { kind: 'unwrapped', solidId: packed[0], spaceId: input.standingIn },
      }
    }
    return null
  }

  function castWeapon(): TourCastResult | null {
    // Double Machine Gun aimed at neither a thing nor a room — over the rail, out
    // of the deck — is the ungated shot, and the walk refuses it with its reason.
    // The restriction is not a price paid for this ability, it *is* the ability,
    // and Franklin is the archive's own worked example of a vow: a key that
    // simply did nothing would have taught the reader nothing at all.
    // Padaille's own body, which is what ch. 383 draws and the walk had no room
    // for: it forged tools as solids standing about the place, when the chapter
    // has the man's arm becoming one. With nothing under the reticle the limb
    // transforms — which tool is drawn, never chosen — and with the limb already
    // armed the same gesture is the fight ending: the tool goes back in.
    if (kind === 'weapon-body' && !input.targetSolidId) {
      const body = world.body
      if (body.armed) {
        return {
          world: { ...world, body: { ...body, armed: null } },
          report: { kind: 'limb-human' },
        }
      }
      const tool = toolFor(input.standingIn ?? 'padaille', world.swings)
      return {
        world: { ...world, swings: world.swings + 1, body: { ...body, armed: tool } },
        report: { kind: 'limb-armed', tool },
      }
    }

    if (kind === 'barrage' && !input.targetSolidId && !input.targetId) {
      return { world, report: { kind: 'fingers-intact-refused' } }
    }
    return null
  }

  function castInRoom(): TourCastResult {
    const roomTarget = targetId ?? (kind === 'ability-loan' ? standingIn : null)
    const target = roomTarget ? ship.spaces.get(roomTarget) : null
    if (!target) return { world, report: { kind: 'no-target' } }

    // Steal Chain leaves the room it drained with no aura to reach: nothing
    // touches it again until the book gives the ability back.
    if (world.book.zetsu.includes(target.id) && kind !== 'theft') {
      return { world, report: { kind: 'in-zetsu', spaceId: target.id } }
    }

    if (BOOK_HATSU_KINDS.has(kind)) return castOnTechniques(world, kind, target)

    const cast = acceptsFamily(kind, 'room') ? ROOM_CASTS[kind] : undefined
    if (!cast) return { world, report: { kind: 'inert' } }

    const result = cast({ world, ship, target, input, at, standingIn })
    // Where the aura actually landed in the room, remembered for whatever the
    // technique leaves standing there.
    //
    // A room is a hundred and forty metres of promenade as readily as it is a
    // cabin, and everything the walk hangs in one used to hang at its centroid —
    // which from where the cast was made was as often as not behind a bulkhead,
    // sixty metres off and forty centimetres wide. The technique landed and
    // nothing appeared to have happened. What is kept here is the point down the
    // reticle, so the card is laid where it was aimed.
    return {
      ...result,
      world: {
        ...result.world,
        landed: landingIn(target, { at, heading: input.heading }, result.world.landed),
      },
    }
  }
}
