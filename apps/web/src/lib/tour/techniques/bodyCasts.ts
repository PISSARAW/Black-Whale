import { startTreatment } from '../cookieTreatment'
import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { blackVoiceEndsAt } from '../blackVoice'
import { type TourWorld, type VowState } from '../cast/types'
import { daysLeft, daysNeeded, isBuilt, isDeciphered } from '../decipher'
import { isTheVisitors } from '../emperor'
import { solidById, strandTension, solidNow } from './world'
import { holdsInWorld } from './held'
import { type BodyCast } from './bodyContext'
import { boardOrAlight, mendWhatWasHurt, raiseTheSun, playTheTune } from './bodyActions'

/** What each technique does to the visitor, one entry per kind. */
export const BODY_CASTS: Partial<Record<HatsuInteractionKind, BodyCast>> = {
  // Reinforcement in proportion to the aura committed, and it is committed a
  // handful at a time.
  enhance: ({ body, withBody }) => {
    const committed = Math.min(6, body.enhance + 1)
    const eyes = committed > 0 ? null : body.eyes
    return {
      world: withBody({ enhance: committed, eyes }),
      report: { kind: 'reinforced', committed },
    }
  },

  puppet: ({ withBody }) => {
    return {
      world: withBody({ autopilotUntil: blackVoiceEndsAt(Date.now()) }),
      report: { kind: 'autopilot-started' },
    }
  },

  vehicle: boardOrAlight,

  // Hanzo leaves the body where it is and goes on without it. The double
  // walks through the ship; the body is a place you have to come back to.
  projection: ({ world, body, input, withBody }) => {
    if (body.projected) {
      return {
        world: withBody({ projected: null }),
        report: { kind: 'returned', spaceId: body.projected.spaceId },
        travelTo: body.projected.spaceId,
        landing: body.projected.at,
      }
    }
    if (!input.standingIn) return { world, report: { kind: 'no-target' } }
    return {
      world: withBody({ projected: { spaceId: input.standingIn, at: input.at } }),
      report: { kind: 'projected', spaceId: input.standingIn },
    }
  },

  // The body changes radically and the identity underneath does not: a child's
  // eyes, the walk's own, and something that sees over the bulkheads.
  transformation: ({ body, withBody }) => {
    // The walk's own eyes, the girl she goes about as, and what she actually
    // is. Cycling from `null` rather than from a height keeps the visitor's
    // ordinary body first in the ring, where it belongs.
    const cycle: (number | null)[] = [null, 0.95, 3.4]
    const eyes = cycle[(cycle.indexOf(body.eyes) + 1) % cycle.length]
    return { world: withBody({ eyes }), report: { kind: 'reshaped', metres: eyes ?? 1.7 } }
  },

  restoration: startTreatment,

  healing: mendWhatWasHurt,

  rhythm: ({ body, withBody }) => {
    const bars = body.dance + 1
    return { world: withBody({ dance: bars }), report: { kind: 'dance-played', bars } }
  },

  // Metamorphosen runs on the prologue: without the music there is nothing to
  // change shape with.
  mimicry: ({ world, ship, body, input, withBody }) => {
    if (!body.dance) return { world, report: { kind: 'dance-needed' } }
    if (body.mimic) {
      return { world: withBody({ mimic: null, eyes: null }), report: { kind: 'unmimicked' } }
    }
    const shape = solidById(ship, world, input.targetSolidId ?? null)
    if (!shape) return { world, report: { kind: 'no-solid' } }
    const worn = solidNow(shape, world.solids[shape.id])
    return {
      world: withBody({ mimic: shape.id, eyes: Math.max(0.4, worn.base + worn.height) }),
      report: { kind: 'mimicked', solidId: shape.id },
    }
  },

  /**
   * Music carried straight into the listener.
   *
   * What it soothes is the only thing in the walk that can be done to a sense:
   * it holds open the three the monkeys sealed. **Held open, not opened** — the
   * seal is another technique's hold and Melody does not undo it, she plays
   * over it, which is why `sealed` survives the piece and `soothed` is what the
   * muffle actually reads. Put the flute down and the ship closes over again,
   * and that difference is the whole of ch. 45's ending.
   *
   * The refusal first, because it is the one thing about her that a
   * reconstruction has to be careful with. Her ear reaches further than the
   * walk draws — that is attested and it is why the refusal is worded as a
   * refusal rather than as a failure — but a room the visitor is not standing
   * in has a bulkhead in front of it, and a walk that started reporting the
   * contents of the next compartment would be sourcing rooms off a sense
   * nobody can check.
   */
  melody: ({ world, ship, body, input }) => {
    if (input.targetId && input.standingIn && input.targetId !== input.standingIn) {
      return { world, report: { kind: 'ear-refused', spaceId: input.targetId } }
    }
    // Off the book there is no flute in the hand and no key to choose an air
    // with: the music is still hers, and it is still what holds a sense open.
    const opened = world.sealed > 0
    const heard: TourWorld = { ...world, body: { ...body, soothed: true } }
    if (!input.tune) return { world: heard, report: { kind: 'soothed', opened } }
    // A flute is heard where it is played: the reticle is never consulted for
    // *which* room, and a piece with nowhere to land is one nobody was in for.
    if (!input.standingIn) return { world: heard, report: { kind: 'no-target' } }
    return playTheTune(heard, ship, { tune: input.tune, spaceId: input.standingIn })
  },

  // Tyson's eye-wog, which is the one Guardian Spirit Beast in the walk that
  // comes up in front of its own user rather than being sent anywhere. It takes
  // what they have committed — the levy is the whole of the cost, and it takes
  // it whether or not there was any — and gives it back as light, in proportion
  // to what it got. Where the light goes is not a choice:
  //
  //   the room is dark    it goes into the room, and stays there
  //   the room is not     it goes onto the reader, as a bubble they carry
  //
  // Dark means what the blueprint says it means: a room the ship put no window
  // in. Nothing else aboard has an opinion about brightness, and inventing a
  // second one would be the walk making a claim it cannot support.
  'aura-levy': ({ world, ship, body, input }) => {
    const here = input.standingIn ? ship.spaces.get(input.standingIn) : null
    if (!here) return { world, report: { kind: 'no-target' } }
    const levied = body.enhance
    const daylight = ship.structures.some(
      (solid) => solid.spaceId === here.id && solid.kind === 'window',
    )
    if (!daylight && !world.lit.includes(here.id)) {
      return {
        world: { ...world, lit: [...world.lit, here.id], body: { ...body, enhance: 0 } },
        report: { kind: 'room-brightened', spaceId: here.id, levied },
      }
    }
    const halo = body.halo + 1 + levied
    return {
      world: { ...world, body: { ...body, enhance: 0, halo } },
      report: { kind: 'halo-raised', spaceId: here.id, levied, halo },
    }
  },

  // Predator gets stronger by correctly naming what it is up against. There
  // is exactly one thing in the walk to be up against: the aura's own holds.
  predator: ({ world, body, withBody }) => {
    const unnamed = holdsInWorld(world).find((hold) => !body.deduced.includes(hold))
    if (!unnamed) return { world, report: { kind: 'nothing-to-deduce' } }
    const deduced = [...body.deduced, unnamed]
    return {
      world: withBody({ deduced }),
      report: { kind: 'deduced', what: unnamed, strength: deduced.length },
    }
  },

  // The damage precedes the wrapping. Once committed, it cannot be packed a
  // second time even though the injury itself remains on the body.
  'pain-armour': ({ world, body, withBody }) =>
    body.packed === null
      ? body.availablePain > 0
        ? {
            world: withBody({ packed: body.availablePain, availablePain: 0 }),
            report: { kind: 'armour-worn', packed: body.availablePain },
          }
        : { world, report: { kind: 'no-injury' } }
      : { world, report: { kind: 'armour-holding', packed: body.packed } },

  'sun-flare': raiseTheSun,

  /**
   * The console with the reticle empty: SELECT, and then the menu.
   *
   * Nothing is read here — a reading needs somebody to be beside — so what an
   * untargeted cast does is load the bench against whatever the console last
   * decoded, and take it off again when it is done. Which slot is the visitor's
   * own choice; the walk offers TOOL, because that is the one ch. 415 draws
   * being used and the other two are named on the screen and never opened.
   */
  decipher: ({ world, input }) => {
    if (world.fabrication) {
      const built = world.fabrication
      return {
        world: { ...world, fabrication: null },
        report: isBuilt(built)
          ? { kind: 'fabricated', slot: built.slot }
          : { kind: 'fabrication-lost', slot: built.slot, days: built.days },
      }
    }
    if (!world.decipher || !isDeciphered(world.decipher)) {
      return {
        world,
        report: { kind: 'console-locked', left: world.decipher ? daysLeft(world.decipher) : 0 },
      }
    }
    if (!input.standingIn) return { world, report: { kind: 'no-target' } }
    const reading = world.decipher.reading
    const needs = daysNeeded(reading === 'decodeCurse' ? 'counterCurse' : reading)
    return {
      world: {
        ...world,
        fabrication: { slot: 'TOOL', days: 0, spaceId: input.standingIn, needs },
      },
      report: { kind: 'fabrication-started', slot: 'TOOL', days: needs },
    }
  },

  /**
   * Bird Manipulation with the reticle empty: have the flock survey the ship
   * and file what it sees. The walk will not.
   *
   * Every panel of this ability is a bird carrying something to somebody. Not
   * one of them is a bird looking, and a reconstruction that started sourcing
   * rooms from a survey no chapter draws would be manufacturing evidence under
   * the name of a real character — the exact thing `/tour/sources` exists to
   * make impossible. So the use is offered, refused, and the refusal says why:
   * that is a fact about the technique, and hiding the key would have hidden
   * the fact.
   */
  flock: ({ world }) => ({ world, report: { kind: 'flock-survey-refused' } }),

  // Judgment Chain plants a rule in a heart. Cast on a room, the heart is the
  // person standing there; cast with no target, the heart is the visitor's own.
  // The rules are spoken aloud at activation and never amended afterwards.
  'heart-vow': ({ world, ship, input }) => {
    if (!isTheVisitors(world.scarlet)) return { world, report: { kind: 'needs-emperor-time' } }
    const subjectId = input.targetId ?? 'self'
    if (subjectId !== 'self' && !ship.spaces.has(subjectId)) {
      return { world, report: { kind: 'no-target' } }
    }
    if (world.vows[subjectId]) {
      return { world, report: { kind: 'vow-locked', subjectId } }
    }
    const rules = input.rules ?? [
      subjectId === 'self'
        ? 'while the rule holds, Chain Jail is certain'
        : `do not enter ${subjectId}`,
      subjectId === 'self'
        ? 'to break the oath is to pierce your own heart'
        : `do not lay a hand on ${subjectId}`,
    ]
    const vow: VowState = { subjectId, rules, violated: false }
    return {
      world: {
        ...world,
        vows: { ...world.vows, [subjectId]: vow },
        body: subjectId === 'self' ? { ...world.body, vowed: vow } : world.body,
      },
      report: { kind: 'vow-declared', subjectId, rules },
    }
  },

  /**
   * Bungee Gum turned on its own user, which the manga does two ways.
   *
   * With a punishment packed away, it is Faux Tissu closing what was opened.
   * With nothing packed, it is the propulsion of ch. 39: the strand is anchored
   * and the visitor is pulled towards the anchor rather than the anchor towards
   * them. What that is worth rises with the stretch, because the force does —
   * a propulsion that gave the same shove from one metre and from nine would be
   * a winch, and this aura is not one. With nothing stuck, the gum still has
   * the visitor's own frame to contract against, and that is the floor.
   */
  elastic: ({ world, ship, body, input, withBody }) => {
    if (body.packed !== null && body.packed > 0) {
      return {
        world: withBody({ packed: body.packed - 1 }),
        report: { kind: 'gum-healed', healed: 1 },
      }
    }
    const tension = strandTension(world, ship, input.at)
    const committed = Math.min(6, body.enhance + 1 + Math.round(tension * 2))
    return { world: withBody({ enhance: committed }), report: { kind: 'gum-propulsion', tension } }
  },
}
