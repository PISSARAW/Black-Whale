import type { HatsuInteractionKind, HatsuProfile } from '$lib/nen/hatsuRegistry'
import type { Space } from '@black-whale/scene-kit/tour/types'
import { type TourBook, type TourCastResult, type TourWorld } from '../cast/types'
import { isTheVisitors } from '../emperor'

// ── The book ──────────────────────────────────────────────────────────────
//
// Nothing new in the ship: what these six need is for the walk to be able to
// hold two techniques at once. What they take, they take off the ship — from
// whatever technique is currently holding a room, which is the only other Nen
// user the reconstruction has.

/**
 * The technique holding a room, if any.
 *
 * This is what Skill Hunter reads. It is deliberately the same list the panel
 * shows: a hold you can see listed is a hold you can steal, and one that is
 * not is not there to be taken.
 */
export function techniqueHolding(world: TourWorld, spaceId: string): HatsuInteractionKind | null {
  return roomHold() ?? observer() ?? pact() ?? prediction()
  function roomHold(): HatsuInteractionKind | null {
    if (world.isolated?.spaceId === spaceId) return 'room-isolation'
    if (world.shut.includes(spaceId)) return 'chain-bind'
    if (world.devouring.includes(spaceId)) return 'devour'
    if (world.guarded.includes(spaceId)) return 'legal-defense'
    if (world.cards[spaceId]) return 'tribunal'
    if (world.doors.includes(spaceId)) return 'door-network'
    return null
  }
  function observer(): HatsuInteractionKind | null {
    if (world.emptied.includes(spaceId)) return 'vacuum'
    if (world.eye === spaceId) return 'scout'
    if (world.watched.some((doll) => doll.spaceId === spaceId)) return 'paper-spy'
    if (world.double === spaceId) return 'guardian'
    if (world.owl === spaceId) return 'surveillance'
    return null
  }
  function pact(): HatsuInteractionKind | null {
    if (world.worm?.a === spaceId || world.worm?.b === spaceId) return 'portal'
    if (world.trap === spaceId) return 'desire-trap'
    if (world.ninelives.includes(spaceId)) return 'resurrection'
    if (world.curse?.victim === spaceId) return 'curse'
    if (world.dial === spaceId) return 'divination'
    return null
  }
  function prediction(): HatsuInteractionKind | null {
    if (world.poem.includes(spaceId)) return 'poetry'
    if (world.droplets.some((drop) => drop.spaceId === spaceId)) return 'blood-search'
    if (world.verses.some((verse) => verse.spaceId === spaceId)) return 'prophecy'
    if (world.souls.some(([a, b]) => a === spaceId || b === spaceId)) return 'arrow'
    if (world.foreseen?.spaceId === spaceId) return 'future'
    if (world.dowsing === spaceId) return 'dowsing'
    return null
  }
}

/**
 * Takes one hold off a room.
 *
 * A stolen ability cannot be used by its owner while it is held, so what the
 * book takes it also lets go of: the room comes back, and the technique is in
 * the book instead of on the ship.
 */
export function releaseHold(world: TourWorld, spaceId: string): TourWorld {
  return {
    ...world,
    isolated: world.isolated?.spaceId === spaceId ? null : world.isolated,
    shut: world.shut.filter((id) => id !== spaceId),
    devouring: world.devouring.filter((id) => id !== spaceId),
    guarded: world.guarded.filter((id) => id !== spaceId),
    cards: Object.fromEntries(Object.entries(world.cards).filter(([id]) => id !== spaceId)),
    doors: world.doors.filter((id) => id !== spaceId),
    emptied: world.emptied.filter((id) => id !== spaceId),
    ...releaseObservers(),
    ...releasePredictions(),
  }
  function releaseObservers() {
    return {
      eye: world.eye === spaceId ? null : world.eye,
      watched: world.watched.filter((doll) => doll.spaceId !== spaceId),
      double: world.double === spaceId ? null : world.double,
      owl: world.owl === spaceId ? null : world.owl,
      worm: world.worm?.a === spaceId || world.worm?.b === spaceId ? null : world.worm,
      trap: world.trap === spaceId ? null : world.trap,
      ninelives: world.ninelives.filter((id) => id !== spaceId),
    }
  }
  function releasePredictions() {
    return {
      curse: world.curse?.victim === spaceId ? null : world.curse,
      dial: world.dial === spaceId ? null : world.dial,
      poem: world.poem.filter((id) => id !== spaceId),
      droplets: world.droplets.filter((drop) => drop.spaceId !== spaceId),
      verses: world.verses.filter((verse) => verse.spaceId !== spaceId),
      souls: world.souls.filter(([a, b]) => a !== spaceId && b !== spaceId),
      foreseen: world.foreseen?.spaceId === spaceId ? null : world.foreseen,
      dowsing: world.dowsing === spaceId ? null : world.dowsing,
    }
  }
}
/**
 * One cast on the techniques rather than on the ship.
 */
export function castOnTechniques(
  world: TourWorld,
  kind: HatsuInteractionKind,
  target: Space,
): TourCastResult {
  const book = world.book
  const held = techniqueHolding(world, target.id)
  const withBook = (patch: Partial<TourBook>): TourWorld => ({
    ...world,
    book: { ...book, ...patch },
  })

  switch (kind) {
    case 'theft':
      return takePage()
    case 'bookmark':
      return bookmark()
    case 'capture':
      return capture()
    case 'inherit':
      return inherit()
    case 'chain-rule':
      return drain()
    case 'ability-loan':
      return lend()

    default:
      return { world, report: { kind: 'inert' } }
  }

  // What is taken is let go of: the owner cannot use it while the book has it.
  function takePage(): TourCastResult {
    if (!held) return { world, report: { kind: 'nothing-to-steal', spaceId: target.id } }
    const pages = [...new Set([...book.pages, held])]
    return {
      world: { ...releaseHold(world, target.id), book: { ...book, pages, open: held } },
      report: { kind: 'taken-into-the-book', spaceId: target.id, technique: held },
    }
  }

  // The bookmark is what makes two at once possible at all.
  function bookmark(): TourCastResult {
    if (book.pages.length < 2) return { world, report: { kind: 'needs-two-pages' } }
    const other = book.pages.find((page) => page !== book.open) ?? null
    return {
      world: withBook({ bookmark: other }),
      report: { kind: 'bookmarked', technique: other! },
    }
  }

  // Culdcept acquires without taking — and the arrow it cannot pierce is the
  // arrow that has already been through the room.
  function capture(): TourCastResult {
    if (world.souls.some(([a, b]) => a === target.id || b === target.id)) {
      return { world, report: { kind: 'acquisition-failed', spaceId: target.id } }
    }
    if (!held) return { world, report: { kind: 'nothing-to-steal', spaceId: target.id } }
    return {
      world: withBook({ cards: [...book.cards, held] }),
      report: { kind: 'carded', spaceId: target.id, technique: held },
    }
  }

  // Only the dead pass anything on. A room that has been killed — emptied, or
  // chained shut — is the walk's only corpse, and what it hands over is
  // whatever killed it.
  function inherit(): TourCastResult {
    const killed = world.emptied.includes(target.id)
      ? ('vacuum' as HatsuInteractionKind)
      : world.shut.includes(target.id)
        ? ('chain-bind' as HatsuInteractionKind)
        : null
    if (!killed) return { world, report: { kind: 'not-eligible', spaceId: target.id } }
    const pages = [...new Set([...book.pages, killed])]
    return {
      world: {
        ...withBook({ pages, open: book.open ?? killed }),
        // The star is what the baton leaves behind: the room it was taken
        // from wears it, so the inheritance is somewhere other than the book.
        stars: [...new Set([...world.stars, target.id])],
      },
      report: { kind: 'inherited', spaceId: target.id, technique: killed },
    }
  }

  // The chain drains as it takes: nothing reaches that room again until the
  // book gives it back.
  function drain(): TourCastResult {
    if (!held) return { world, report: { kind: 'nothing-to-steal', spaceId: target.id } }
    const pages = [...new Set([...book.pages, held])]
    return {
      world: {
        ...releaseHold(world, target.id),
        book: { ...book, pages, open: held, zetsu: [...new Set([...book.zetsu, target.id])] },
      },
      report: { kind: 'drained', spaceId: target.id, technique: held },
    }
  }

  // The dolphin only exists during Emperor Time, and what it does is explain
  // a captured ability and open it to someone who could not otherwise use it.
  function lend(): TourCastResult {
    if (!isTheVisitors(world.scarlet)) return { world, report: { kind: 'needs-emperor-time' } }
    const lent = book.open ?? book.pages[0]
    if (!lent) return { world, report: { kind: 'nothing-to-lend' } }
    return { world: withBook({ loan: lent }), report: { kind: 'lent', technique: lent } }
  }
}

export const BOOK_HATSU_KINDS = new Set<HatsuInteractionKind>([
  'theft',
  'bookmark',
  'capture',
  'inherit',
  'chain-rule',
  'ability-loan',
])

/** Whether a technique reads the book rather than the ship. */
export const worksOnTechniques = (profile: HatsuProfile | null) =>
  Boolean(profile) && BOOK_HATSU_KINDS.has(profile!.kind)
