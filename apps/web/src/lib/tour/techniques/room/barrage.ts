import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { centroid, distanceTo } from '../../geometry'
import { frameOf, roomsFilmed } from '../../hatsuTraversal'
import { calledUp, standingIn } from '../world'
import { withHold } from '../movement'
import { type RoomCast, aimPalm } from '../roomContext'

export const barrageRoomCasts = {
  /**
   * Ten barrels across a sector rather than at one thing.
   *
   * Ch. 353 draws the ability both ways in the same fight, and the walk only
   * had the first: a solid under the reticle took bursts, and a room took
   * nothing. What the sweep does is exactly what the aimed volley does, to
   * everything standing in the room at once — same three bursts, same third one
   * that ends it — because a barrage that were gentler for being wider would be
   * the walk inventing a falloff the page does not draw.
   */
  barrage: ({ world, ship, target }) => {
    const swept = standingIn(ship, world, target.id)
    if (!swept.length) return { world, report: { kind: 'nothing-there', spaceId: target.id } }

    let next = world
    let broken = 0
    for (const solid of swept) {
      const hits = (next.solids[solid.id]?.hits ?? 0) + 1
      if (hits >= 3) broken += 1
      next = withHold(next, solid.id, hits >= 3 ? { hits, gone: true } : { hits })
    }
    return {
      world: next,
      report: { kind: 'swept', spaceId: target.id, solids: swept.length, broken },
    }
  },

  'door-network': ({ world, target }) => {
    // Two frames and no more. Arming a third starts a new pair rather than
    // opening a network onto everywhere, which is the rule the hideout keeps.
    if (world.doors.length >= 2) {
      return {
        world: { ...world, doors: [target.id] },
        report: { kind: 'doors-rearmed', spaceId: target.id },
      }
    }
    if (world.doors.includes(target.id)) {
      return { world, report: { kind: 'door-armed', spaceId: target.id } }
    }
    const doors = [...world.doors, target.id]
    return {
      world: { ...world, doors },
      report:
        doors.length === 2
          ? { kind: 'doors-paired', spaceId: doors[0], otherId: doors[1] }
          : { kind: 'door-armed', spaceId: target.id },
    }
  },

  // Sayird's sphere, which is the one technique in the walk whose whole body is
  // somewhere else. A cast is read against where the insect already is and what
  // it was last told:
  //
  //   nothing out       → the sphere goes on a host in the room aimed at
  //   aimed elsewhere   → it is flown there, which is the module's `pilot`
  //   aimed at its room → it is called in, or, told to film, it records instead
  //
  // Every room it reaches goes on the film with what was standing in it. A new
  // attachment opens a new film: two flights are not one recording, exactly as
  // the owl has it.
  scout: ({ world, ship, target }) => {
    const frame = frameOf(ship, world, target.id)
    if (world.eye === target.id) {
      if (world.eyeMode === 'film') {
        return {
          world: { ...world, eyeFilm: [...world.eyeFilm, frame] },
          report: { kind: 'eye-filmed', spaceId: target.id, seen: frame.seen },
        }
      }
      return {
        world: { ...world, eye: null },
        report: { kind: 'eye-recalled', rooms: roomsFilmed(world.eyeFilm) },
      }
    }
    if (!world.eye) {
      return {
        world: { ...world, eye: target.id, eyeFilm: [frame] },
        report: { kind: 'eye-sent', spaceId: target.id },
      }
    }
    return {
      world: { ...world, eye: target.id, eyeFilm: [...world.eyeFilm, frame] },
      report: { kind: 'eye-piloted', spaceId: target.id },
    }
  },

  // The chain with nothing down the reticle to hit: it swings, and where it
  // settles is a room and how far off it is. Aim it at a thing instead and it
  // is the whip it also is — see `SOLID_CASTS`.
  dowsing: ({ world, ship, target, at, standingIn }) => {
    const distance = distanceTo(ship, target, { at, standingIn })
    return {
      world: { ...world, dowsing: target.id },
      report: {
        kind: 'dowsed',
        spaceId: target.id,
        distance: distance.metres,
        decks: distance.decks,
      },
    }
  },

  'paper-spy': ({ world, target }) => {
    if (world.watched.some((doll) => doll.spaceId === target.id)) {
      return { world, report: { kind: 'watching', spaceId: target.id } }
    }
    return {
      world: { ...world, watched: [...world.watched, { spaceId: target.id, visits: 0 }] },
      report: { kind: 'watching', spaceId: target.id },
    }
  },

  // Marayam's, which used to be a boundary and nothing else: the room went
  // behind a wall nobody could see and the visitor was left standing outside
  // it. The beast is what actually does that, and it does it the way the
  // drawing has it — it takes you into the room and then it is between you and
  // the door.
  //
  // So the cast delivers rather than describes. The visitor is put inside, which
  // makes them the occupant whatever they were before, and `pinned` is what
  // holds them: the walk's own answer to a room that will not let go, already
  // enforced by `arriveInTour`. Cast again on the room you are shut in and the
  // beast stands down.
  'room-isolation': ({ world, target }) => {
    if (world.dragon === target.id) {
      return {
        world: { ...world, dragon: null, isolated: null, pinned: null },
        report: { kind: 'isolation-lifted', spaceId: target.id },
      }
    }
    return {
      world: {
        ...world,
        isolated: { spaceId: target.id, occupant: true },
        dragon: target.id,
        pinned: target.id,
      },
      travelTo: target.id,
      report: { kind: 'isolated', spaceId: target.id, occupant: true },
    }
  },

  blast: aimPalm,

  // ── The doors ────────────────────────────────────────────────────────
  //
  // A shut room is not a room with a locked door drawn on it: the deck's
  // doorways are derived from the walls its rooms share, and these tell the
  // derivation to treat those walls as blind. The opening stops being drawn
  // and stops being walkable in the same pass.

  // The body adapter verifies actual Troupe membership. A held room
  // cannot substitute for a Spider, even when it contains another ability.
  'chain-bind': ({ world, target }) => ({
    world,
    report: { kind: 'jail-refused', spaceId: target.id },
  }),

  // The fish only eat inside a closed room, and the room they are loosed in is
  // the room they stay in — which is how the walk keeps that rule. It is not
  // kept by chaining the doorways shut: that takes the openings out of the
  // geometry, and a shoal that arrives and the doors that leave with it reads
  // as fish eating the doors. It is not kept by refusing the cast either, which
  // is what it used to do — in a walk that hands out one aura at a time, a
  // technique that first needs Kurapika's chain can never be used at all.
  devour: ({ world, target }) => ({
    world: { ...world, devouring: [...new Set([...world.devouring, target.id])] },
    report: { kind: 'fish-loosed', spaceId: target.id },
  }),

  'legal-defense': ({ world, target }) => ({
    world: { ...world, guarded: [...new Set([...world.guarded, target.id])] },
    report: { kind: 'guards-posted', spaceId: target.id },
  }),

  // Blue admits, yellow restrains — and the restraint is only ever applied
  // to someone already warned — red dismisses and shuts the room behind them.
  tribunal: ({ world, target, standingIn }) => {
    const card = Math.min(3, (world.cards[target.id] ?? 0) + 1)
    const cards = { ...world.cards, [target.id]: card }
    if (card === 1) {
      return { world: { ...world, cards }, report: { kind: 'card-blue', spaceId: target.id } }
    }
    if (card === 2) {
      return {
        world: { ...world, cards, pinned: standingIn === target.id ? target.id : world.pinned },
        report: { kind: 'card-yellow', spaceId: target.id },
      }
    }
    return {
      world: {
        ...world,
        cards,
        pinned: world.pinned === target.id ? null : world.pinned,
        shut: [...new Set([...world.shut, target.id])],
        guarded: [...new Set([...world.guarded, target.id])],
      },
      report: { kind: 'card-red', spaceId: target.id },
    }
  },

  contract: ({ world, target }) => ({
    world: { ...world, pact: target.id },
    report: { kind: 'pact-taken', spaceId: target.id },
  }),

  // The bait is what the victim wanted: a copy of something out of the room
  // they are standing in, stood in the trap. Coercion comes after it is taken.
  'desire-trap': ({ world, ship, target, at, input, standingIn }) => {
    const wanted = ship.structures.find((solid) => solid.spaceId === standingIn)
    const copies = wanted
      ? [
          ...world.copies,
          {
            ...wanted,
            id: `${wanted.id}::bait${world.copies.length + 1}`,
            spaceId: target.id,
            at: centroid(target),
          },
        ]
      : world.copies
    const solids = wanted
      ? { ...world.solids, [copies[copies.length - 1].id]: { copyOf: wanted.id } }
      : world.solids
    // And the beast that closes it. The bait was always the visible half of the
    // technique; this is the half that was missing — it coils in the room it
    // baited and secretes over everything standing there, the copy included,
    // because a trap that spares the bait is a trap with a way out of it.
    for (const solid of [...ship.structures, ...copies]) {
      if (solid.spaceId !== target.id || solids[solid.id]?.gone) continue
      if (solids[solid.id]?.glued === undefined) {
        solids[solid.id] = { ...solids[solid.id], glued: 0 }
      }
    }
    return {
      world: {
        ...world,
        copies,
        solids,
        trap: target.id,
        centipede: target.id,
        summoned: calledUp(standingIn, at, input.heading),
      },
      report: { kind: 'bait-set', spaceId: target.id },
    }
  },

  // Ten rooms in range, four snakes, and a curse that comes back on the user
  // if it is dismissed without a victim.
  snakes: ({ world, ship, target, at, standingIn }) => {
    const here = standingIn ? ship.spaces.get(standingIn) : null
    const rooms = [...ship.spaces.values()]
      .filter((space) => space.tierId === (here?.tierId ?? target.tierId))
      .map((space) => ({ space, distance: distanceTo(ship, space, { at, standingIn }).metres }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10)
      .map((near) => near.space.id)
    return {
      world: { ...world, snakes: { rooms, fed: false } },
      report: { kind: 'snakes-loosed', rooms: rooms.length },
    }
  },

  // The tunnel works once a night. Asking it again is what exhausts it.
  portal: ({ world, target }) => {
    if (world.worm && !world.worm.b) {
      const worm = { ...world.worm, b: target.id }
      return { world: { ...world, worm }, report: { kind: 'worm-open', a: worm.a, b: worm.b } }
    }
    return {
      world: { ...world, worm: { a: target.id, b: '', crossings: 0 } },
      report: { kind: 'worm-set', spaceId: target.id },
    }
  },

  guardian: ({ world, target }) => ({
    world: { ...world, double: target.id, doubleMode: world.doubleMode ?? 'follow' },
    report: { kind: 'double-posted', spaceId: target.id },
  }),
} satisfies Partial<Record<HatsuInteractionKind, RoomCast>>
