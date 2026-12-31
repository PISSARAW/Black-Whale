import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import { OWL_SECONDS } from '../../cast/kinds'
import { perchFor } from '../../targeting'
import { dialReading, identityOf, tenSecondsOn, unwalked, verseFor } from '../../hatsuRecord'
import { lastTenSeconds } from '../../hatsuTraversal'
import { looseTheFlock, calledUp, standingIn } from '../world'
import { type RoomCast } from '../roomContext'

export const coerciveBeastRoomCasts = {
  // ── The Guardian Spirit Beasts ─────────────────────────────────────────
  //
  // Three animals, and one rule between them: there is one of each, so a cast
  // on the room it is already in puts it down, and a cast anywhere else is that
  // same animal walking there. What each of them does to the room it arrives in
  // is written on the solids standing in it, and what it leaves behind when it
  // goes is exactly as much as the ability says it leaves.

  // Only the guardian's appearance is known. Its coercion has no revealed trigger.
  'coercive-beast': ({ world, target, at, input, standingIn: here }) => {
    const dismiss = world.medusa === target.id
    return {
      world: {
        ...world,
        medusa: dismiss ? null : target.id,
        summoned: dismiss ? null : calledUp(here, at, input.heading),
      },
      report: { kind: dismiss ? 'beast-dismissed' : 'beast-raised', spaceId: target.id, solids: 0 },
    }
  },

  // Zhang Lei's, which does nothing to the room at all: it hangs there and puts
  // a coin out of its mouth, and whether that is worth anything is entirely a
  // question of whether somebody walks up and takes it. Taking is not a cast —
  // see `takeTheCoin` — so the only two things a cast can do here are raise it
  // and put it down.
  'coin-growth': ({ world, target, at, input, standingIn: here }) => {
    if (world.wheel?.spaceId === target.id) {
      return {
        world: { ...world, wheel: null, summoned: null },
        report: { kind: 'wheel-dismissed', spaceId: target.id },
      }
    }
    // Moved rather than minted afresh: the coin at its mouth is worth what it
    // was worth in the last room, because it is the same wheel and the same
    // day's coin.
    if (world.body.gilded > 0) return { world, report: { kind: 'no-target' } }
    const coin = world.wheel?.coin ?? 1
    return {
      world: {
        ...world,
        wheel: { spaceId: target.id, coin },
        summoned: calledUp(here, at, input.heading),
      },
      report: { kind: 'wheel-raised', spaceId: target.id, coin },
    }
  },

  // Tubeppa's, which synthesizes and then simply lets it out: the gas fills the
  // room and what is standing in the room goes down in it. The cast only opens
  // the tap — `gasStep` is what actually melts anything, on the walk's clock,
  // so a room left with the beast in it goes on melting after you have walked
  // out of it.
  'drug-synthesis': ({ world, ship, target }) => {
    if (world.toad === target.id) {
      return { world: { ...world, toad: null }, report: { kind: 'gas-lifted', spaceId: target.id } }
    }
    const standing = standingIn(ship, world, target.id)
    const solids = { ...world.solids }
    // Nothing is melted by the cast itself: what it does is start them at
    // stage nought, which is the room having gas in it and nothing yet showing.
    for (const solid of standing) {
      if (!solids[solid.id]?.melting) solids[solid.id] = { ...solids[solid.id], melting: 0 }
    }
    return {
      world: { ...world, solids, toad: target.id },
      report: { kind: 'gas-loosed', spaceId: target.id, solids: standing.length },
    }
  },

  // Salé-salé's, which does nothing to the things in the room and everything to
  // the room: every mouth on it opens, each with its own colour coming out, and
  // the room takes them a part at a time until there is no part of it left to
  // take. Then the mouths close — `smokeStep` is what actually fills it, on the
  // walk's clock, so being full is something that arrives rather than something
  // the cast declares.
  'diffusive-smoke': ({ world, target, at, input, standingIn: here }) => {
    if (world.smoke?.spaceId === target.id) {
      return {
        world: { ...world, smoke: null, summoned: null },
        report: { kind: 'smoke-lifted', spaceId: target.id, filled: world.smoke.filled },
      }
    }
    // One beast: sent to a second room, it starts that room empty. What it had
    // already put into the last one goes with it, because what was filling that
    // room was the mouths and the mouths have left.
    return {
      world: {
        ...world,
        smoke: { spaceId: target.id, filled: 0 },
        summoned: calledUp(here, at, input.heading),
      },
      report: { kind: 'smoke-loosed', spaceId: target.id },
    }
  },

  // The solicitation covers the nearby rooms. Its visible bodies are the
  // mouse guardian and small replicas, projected by apparitionsOn; the
  // surrounding rooms do not establish additional species or anatomies.
  solicitation: ({ world, ship, at, standingIn }) =>
    looseTheFlock(world, ship, { at, standingIn }) ?? {
      world: { ...world, menagerie: [] },
      report: { kind: 'flock-called-in', rooms: world.menagerie.length },
    },

  // ── The record ─────────────────────────────────────────────────────────

  // The owl retains what was recorded earlier, for later review. The trail
  // is kept either way; what the owl adds is that you can look back at it,
  // and that it holds the rooms open through the hull while it does.
  //
  // It is one bird: attaching it somewhere else moves it rather than making a
  // second. Called back by aiming at the room it is already in, which is the
  // only place it can be recalled from.
  //
  // Where it goes on the way up is the mode's to say, and only the free bird
  // takes the room down the reticle: the shoulder bird is sent to the visitor
  // and stays there, and the third is let go without being aimed at all.
  //
  // Twenty seconds, whichever bird it is, and the last ten of them come back
  // as a film. Calling it in early is still a disappearance: what it managed
  // to record is handed over exactly as it would have been at twenty.
  surveillance: ({ world, ship, target, standingIn, input }) => {
    if (world.owl === target.id) {
      return {
        world: {
          ...world,
          owl: null,
          owlLife: 0,
          owlFilm: lastTenSeconds(world.owlFilm, OWL_SECONDS - world.owlLife),
        },
        report: { kind: 'owl-recalled', rooms: world.trail.length },
      }
    }
    const perch = perchFor(world, ship, {
      targetId: target.id,
      standingIn,
      random: input.random ?? Math.random,
    })
    return {
      world: {
        ...world,
        owl: perch,
        owlLife: OWL_SECONDS,
        // A new bird opens a new film: what the last one brought back has
        // been seen, and two flights are not one recording.
        owlFilm: [{ spaceId: perch, second: 0 }],
      },
      report: { kind: 'owl-attached', rooms: world.trail.length },
    }
  },

  // Ten seconds on, taken once. The vision does not revise itself: that is
  // what makes diverging from it worth anything.
  future: ({ world, ship, target, at, input }) => {
    const seen = tenSecondsOn(ship, world, {
      tierId: target.tierId,
      at,
      heading: input.heading ?? 0,
    })
    if (!seen) return { world, report: { kind: 'no-target' } }
    return {
      world: { ...world, foreseen: seen },
      report: { kind: 'foreseen', spaceId: seen.spaceId },
    }
  },

  prophecy: ({ world, ship, target }) => {
    const verses = [
      { spaceId: target.id, lines: verseFor(ship, identityOf(ship, world, target)) },
      ...world.verses.filter((verse) => verse.spaceId !== target.id),
    ].slice(0, 6)
    return { world: { ...world, verses }, report: { kind: 'written', spaceId: target.id } }
  },

  // Three lines make the poem, and the poem is only as strong as the three
  // read together: rooms that actually adjoin carry it.
  poetry: ({ world, ship, target }) => {
    if (world.poem.length >= 3) {
      return {
        world: { ...world, poem: [target.id] },
        report: { kind: 'line-taken', spaceId: target.id, lines: 1 },
      }
    }
    const poem = [...new Set([...world.poem, target.id])]
    if (poem.length < 3) {
      return {
        world: { ...world, poem },
        report: { kind: 'line-taken', spaceId: target.id, lines: poem.length },
      }
    }
    const strength = poem.reduce(
      (total, room, index) =>
        total + (ship.adjacency.get(room)?.includes(poem[(index + 1) % poem.length]) ? 1 : 0),
      0,
    )
    return { world: { ...world, poem }, report: { kind: 'poem-read', strength } }
  },

  divination: ({ world, ship, target, at, standingIn }) => {
    const reading = dialReading(ship, { ...world, dial: target.id }, { at, standingIn })
    return {
      world: { ...world, dial: target.id },
      report: reading
        ? { kind: 'dial-read', spaceId: target.id, reading: reading.reading }
        : { kind: 'dial-set', spaceId: target.id },
    }
  },

  // Her own blood and nothing else: each droplet goes and finds the nearest
  // room the walk has never set foot in, and expires a few arrivals later.
  'blood-search': ({ world, ship, at, standingIn }) => {
    const found = unwalked(ship, world, { at, standingIn })[0]
    if (!found) return { world, report: { kind: 'droplets-dry' } }
    const droplets = [
      { spaceId: found.space.id, life: 3 },
      ...world.droplets.filter((drop) => drop.spaceId !== found.space.id),
    ].slice(0, 4)
    return {
      world: { ...world, droplets },
      report: { kind: 'droplet-sent', spaceId: found.space.id, left: found.metres },
    }
  },

  // The name goes on the room, and the cat comes with it. The counterattack is
  // unchanged — kill a room wearing the name and `answerForTheCat` answers —
  // but the waiting is no longer invisible: the animal is in the room, and it
  // breaks the room up a piece at a time while it waits. `catStep` does that,
  // on the walk's clock.
  resurrection: ({ world, target, at, input, standingIn: here }) => ({
    world: {
      ...world,
      ninelives: [...new Set([...world.ninelives, target.id])],
      cat: target.id,
      summoned: calledUp(here, at, input.heading),
    },
    report: { kind: 'name-taken', spaceId: target.id },
  }),

  // The victim is chosen openly and the sacrifice is chosen among its own and
  // hidden. Emperor Time is the Gyo that finds it.
  curse: ({ world, ship, target }) => {
    const own = ship.adjacency.get(target.id) ?? []
    const sacrifice = own[target.id.length % Math.max(1, own.length)] ?? target.id
    return {
      world: { ...world, curse: { victim: target.id, sacrifice } },
      report: { kind: 'marked-victim', spaceId: target.id },
    }
  },

  // The bow is drawn, the arrow is loosed, and the two bodies it names exchange
  // places: the one that shot it and the one it fell on. So the visitor goes
  // where the arrow went, which is what the exchange looks like from inside the
  // head that made it. It pierces every defence, so a shut or isolated room is
  // no reason for it to be refused — and it needs no second cast to pair
  // anything, because the first of the two rooms is wherever the archer stands.
  arrow: ({ world, target, standingIn }) => {
    const from = standingIn ?? world.cameFrom
    if (!from || from === target.id) {
      return { world, report: { kind: 'arrow-drawn', spaceId: target.id } }
    }
    return {
      world: { ...world, pairing: null, souls: [...world.souls, [from, target.id]] },
      report: { kind: 'souls-swapped', a: from, b: target.id },
      travelTo: target.id,
    }
  },
} satisfies Partial<Record<HatsuInteractionKind, RoomCast>>
