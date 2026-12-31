import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { distanceTo } from '../../geometry'
import type { Structure } from '@black-whale/scene-kit/tour/types'
import { punchRuns } from '../../punch'
import { SNAKE_ARMS, boundSolidIds, toolFor, HAMMERED_SQUASH } from '../../solidTechniques'
import { solidById, onFloorOf, solidNow, calledUp } from '../world'
import { withHold, dropHold, clearanceOf, shove } from '../movement'
import { type SolidCast } from '../solidContext'

export const dowsingSolidCasts = {
  // The chain is fixed to the hand and the weight is on the far end of it, so
  // what it does to a thing is what a whip does: the ball goes through it, it
  // is knocked back and spun by the blow, and the chain lets go again. Nothing
  // is held afterwards — a lash is over the moment it lands, and the count is
  // only so the read-out can say this is the fourth time you have hit it.
  dowsing: ({ world, ship, structure, hold, id, away, at, standingIn }) => {
    // Parer et frapper (ch. 76) : la chaîne pare le coup qui arrive puis claque
    // en retour. On ne pare que ce qui est dans la même pièce.
    if (standingIn === structure.spaceId) {
      const now = solidNow(structure, hold)
      const landing = shove(ship, { structure, hold }, away(2))
      return {
        world: withHold(world, id, {
          hits: (hold?.hits ?? 0) + 1,
          rotation: now.rotation + 40,
          ...(landing ? { at: landing } : {}),
        }),
        report: { kind: 'lashed', solidId: id, hits: (hold?.hits ?? 0) + 1 },
      }
    }

    // Sonder un objet perdu (ch. 369) : le solide perdu de vue est marqué
    // « probable » sur la carte, sans qu'on l'ait revu. La position devient
    // la salle dowsée, comme pour une salle.
    const targetRoom = ship.spaces.get(structure.spaceId)
    if (!targetRoom) return { world, report: { kind: 'no-target' } }

    const distance = distanceTo(ship, targetRoom, { at, standingIn })
    return {
      world: { ...world, dowsing: structure.spaceId },
      report: {
        kind: 'dowsed',
        spaceId: structure.spaceId,
        distance: distance.metres,
        decks: distance.decks,
      },
    }
  },

  // Two arms, two snakes, and no more than that. Letting one go is always
  // allowed — that is the hand opening — but a third catch has nothing left to
  // catch it with, so the cast is refused and says which two are busy.
  serpent: ({ world, hold, id }) => {
    if (hold?.bound) {
      return {
        world: withHold(world, id, { bound: false }),
        report: { kind: 'released', solidId: id },
      }
    }
    const held = boundSolidIds(world)
    if (held.length >= SNAKE_ARMS) {
      return { world, report: { kind: 'arms-full', solidIds: held } }
    }
    return { world: withHold(world, id, { bound: true }), report: { kind: 'bound', solidId: id } }
  },

  /**
   * Leorio strikes the deck under his own feet and the fist comes out where he
   * chose. Between the two, the aura runs in the surface — and only in it.
   *
   * The line is worked out first and everything else waits on it: a strike that
   * would have to cross an open well is refused with its rule rather than
   * quietly landing, which is the one thing about this ability that ch. 385 is
   * unambiguous about. A bulkhead in the way is not in the way — the panel is
   * a fist coming out of a closed door — so the run is stopped by the absence
   * of matter and by nothing else. See `punch.ts` and `onFloorOf`.
   *
   * Where it went *in* stays the visitor's own feet, which is what makes the
   * exit a decision rather than an accident: they choose the point, and the
   * ship decides whether there is anything joining the two.
   */
  'remote-strike': ({ world, ship, structure, hold, id, away, at }) => {
    const now = solidNow(structure, hold)
    const room = ship.spaces.get(structure.spaceId)
    if (!room) return { world, report: { kind: 'no-target' } }
    const through = punchRuns({ from: at, to: now.at, onFloor: onFloorOf(ship, room.tierId) })
    if (!through) return { world, report: { kind: 'punch-refused', spaceId: structure.spaceId } }
    const source =
      [...ship.structures, ...world.copies].find(
        (candidate) =>
          candidate.spaceId === structure.spaceId &&
          candidate.id !== id &&
          !world.solids[candidate.id]?.gone,
      ) ?? structure
    const landing = shove(ship, { structure, hold }, away(2.5))
    return {
      world: withHold(world, id, landing ? { at: landing } : { hits: (hold?.hits ?? 0) + 1 }),
      report: {
        kind: 'came-up-under',
        solidId: source.id,
        otherId: id,
        through,
        throughDoor: world.shut.includes(structure.spaceId),
      },
    }
  },

  // The thread that puts things back: the blueprint's own record, whatever
  // was done to it — crushed, shredded, swallowed, moved.
  stitch: ({ world, hold, id }) =>
    hold
      ? { world: dropHold(world, id), report: { kind: 'stitched', solidId: id } }
      : { world, report: { kind: 'nothing-to-stitch', solidId: id } },

  animate: ({ world, hold, id }) => ({
    world: withHold(world, id, { alive: !hold?.alive }),
    report: { kind: 'animated', solidId: id },
  }),

  shred: ({ world, id }) => ({
    world: { ...world, wound: id },
    report: { kind: 'shred-stuck', solidId: id },
  }),

  // Padaille: swing, and find out what the arm was.
  //
  // The one technique in the walk whose result the visitor has no say in. Every
  // other cast here is a decision — which room, which thing, which of two
  // hands, which of three airs — and this one is a decision to swing and
  // nothing more. So the tool is drawn before anything is read off the target,
  // and the three outcomes are three different things rather than three
  // strengths of one: driven into the deck, holed through, or in two pieces.
  //
  // The swing lands whatever it draws, including on something already dealt
  // with: a cupboard the hammer flattened can still be halved, and the halves
  // are half of what is left rather than half of what the blueprint had.
  'weapon-body': ({ world, ship, structure, hold, id }) => {
    const tool = toolFor(id, world.swings)
    const swung = { ...world, swings: world.swings + 1 }

    if (tool === 'hammer') {
      return {
        world: withHold(swung, id, { squash: HAMMERED_SQUASH }),
        report: { kind: 'hammered', solidId: id },
      }
    }

    if (tool === 'drill') {
      return {
        world: withHold(swung, id, { bored: true }),
        report: { kind: 'bored', solidId: id },
      }
    }

    // The axe. Two pieces where there was one, so the half that keeps the
    // blueprint's id stays put and the other is a copy set down beside it —
    // the same machinery Gallery Fake's forgery uses, because a half is a
    // solid the ship never had either. If the room has no space to lay the
    // second half in, the cut still happens and the halves stand in the same
    // place: an axe stopped by the width of a cabin would be an axe that
    // failed, and this one did not.
    const halved = Math.max(0.05, (hold?.scale ?? 1) * 0.5)
    const now = solidNow(structure, { ...hold, scale: halved })
    const beside = shove(ship, { structure, hold: { ...hold, scale: halved } }, [
      clearanceOf(now) * 1.2,
      0,
    ])
    const offcutId = `${id}::half${world.copies.length + 1}`
    const offcut: Structure = { ...now, id: offcutId, at: beside ?? now.at }
    return {
      world: {
        ...withHold(swung, id, { scale: halved }),
        copies: [...world.copies, offcut],
        solids: {
          ...withHold(swung, id, { scale: halved }).solids,
          [offcutId]: { copyOf: id },
        },
      },
      report: { kind: 'halved', solidId: id, apart: beside !== null },
    }
  },

  // Dramatic on a thing, and weak on anything Nen is already holding.
  growth: ({ world, hold, id }) => {
    if (hold?.bound || hold?.alive || hold?.copyOf) {
      return { world, report: { kind: 'growth-refused', solidId: id } }
    }
    return {
      world: withHold(world, id, { scale: Math.min(3, (hold?.scale ?? 1) * 1.8) }),
      report: { kind: 'grown', solidId: id },
    }
  },

  // Tserriednich's Guardian Spirit Beast, which is sent at a thing rather than
  // cast on one: it walks over, touches it, and what the touch does depends
  // only on how many have come before.
  //
  //   first   it shoves the thing, and that is all it does
  //   second  the green is on it, and stays on it
  //   third   whatever this was, it is not that any more
  //
  // The escalation is the ability, so the count is on the solid and not on the
  // world: the beast can be walked round a room marking three separate things
  // once each, and none of them is any nearer its third for the others. The
  // room the beast is standing in is wherever it last touched something.
  'lie-marks': ({ world, ship, structure, hold, id, away, at, heading, standingIn: here }) => {
    const lies = (hold?.lies ?? 0) + 1
    const beside = { ...world, chimera: structure.spaceId, summoned: calledUp(here, at, heading) }

    if (lies === 1) {
      const landing = shove(ship, { structure, hold }, away(1.4))
      return {
        world: withHold(beside, id, { lies, ...(landing ? { at: landing } : {}) }),
        report: { kind: 'lie-pushed', solidId: id, metres: landing ? 1.4 : 0 },
      }
    }

    if (lies === 2) {
      return {
        world: withHold(beside, id, { lies, aura: 'green' }),
        report: { kind: 'lie-greened', solidId: id },
      }
    }

    // The third contact removes the original from the deck. Keep the
    // transformation in the simulation state even when no replacement
    // anatomy is established for the renderer.
    return {
      world: withHold(beside, id, { lies, monster: true, gone: true }),
      report: { kind: 'lie-transformed', solidId: id },
    }
  },

  // The Sun and Moon: one hand puts the sun on, the other the moon, and which
  // hand cast is the visitor's own decision rather than a turn taken — the walk
  // gives them a key each. A marked thing wakes up and goes looking for its
  // opposite; what happens when it finds it is `polarityStep`'s.
  polarity: ({ world, id, mark }) => ({
    world: withHold(world, id, { mark, alive: true }),
    report: { kind: 'marked', solidId: id, mark },
  }),

  // The two exchange appearances, and nothing else: each stays where it is
  // and stays what it is.
  'identity-swap': ({ world, ship, structure, hold, id }) => {
    if (!world.pairing || world.pairing === id) {
      return { world: { ...world, pairing: id }, report: { kind: 'solid-paired', solidId: id } }
    }
    const other = solidById(ship, world, world.pairing)
    if (!other)
      return { world: { ...world, pairing: id }, report: { kind: 'solid-paired', solidId: id } }
    const mine = solidNow(structure, hold)
    const theirs = solidNow(other, world.solids[other.id])
    return {
      world: {
        ...withHold(withHold(world, id, { kind: theirs.kind }), other.id, { kind: mine.kind }),
        pairing: null,
      },
      report: { kind: 'swapped', solidId: id, otherId: other.id },
    }
  },

  relay: ({ world, id }) => ({
    world: { ...world, pairing: id },
    report: { kind: 'cargo-taken', solidId: id },
  }),

  // Into the bag, and the bag remembers the order. Blinky swallows what is not
  // alive and not Nen — a solid another technique has hold of is refused before
  // this is ever reached — and what he swallows is gone from the room until he
  // is asked for it back.
  vacuum: ({ world, id }) => ({
    world: {
      ...withHold(world, id, { gone: true }),
      hoover: [...world.hoover.filter((held) => held !== id), id],
    },
    report: { kind: 'swallowed', solidId: id, held: world.hoover.length + 1 },
  }),
} satisfies Partial<Record<HatsuInteractionKind, SolidCast>>
