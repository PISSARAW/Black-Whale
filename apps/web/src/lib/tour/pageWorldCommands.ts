import type { HatsuInteractionKind } from '$lib/nen/hatsuRegistry'
import type { Ship } from './blueprint'
import {
  EMPTY_WORLD,
  looseTheFlock,
  nextDoubleMode,
  nextEyeMode,
  nextOwlMode,
  openTheBook,
  twoPages,
  type TourReport,
  type TourWorld,
} from './hatsu'
import { accrueEmperorTime, dolphinKeepsEmperorTime } from './emperor'
import { bodyAfterAuraEnds } from './cast/pain'
import { bookWithPages, pinOpenPage } from './hatsuBook'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export function activateTourWorld(options: {
  world: TourWorld
  kind: HatsuInteractionKind | null
  ship: Ship
  position: Vec2
  spaceId: string | null
  bookPair?: readonly [HatsuInteractionKind, HatsuInteractionKind] | null
}): TourWorld | null {
  if (options.world.holding === options.kind) return null
  const world = { ...options.world, holding: options.kind }
  if (options.kind === 'guardian') {
    world.double = options.spaceId
    world.doubleMode = options.world.doubleMode ?? 'follow'
  }
  if (options.kind === 'solicitation') {
    const loose = looseTheFlock(world, options.ship, {
      at: options.position,
      standingIn: options.spaceId,
    })
    if (loose) world.menagerie = loose.world.menagerie
  }
  world.book = activateBook(world.book, options.kind, options.bookPair)
  return world
}

function activateBook(
  book: TourWorld['book'],
  kind: HatsuInteractionKind | null,
  pair?: readonly [HatsuInteractionKind, HatsuInteractionKind] | null,
): TourWorld['book'] {
  if (kind === 'theft' && pair && !book.pages.length) {
    const [open] = pair
    return { ...book, pages: [open], open }
  }
  if (kind === 'bookmark' && !twoPages(book)) {
    return book.pages.length ? pinOpenPage(book) : startingBook(pair)
  }
  return book
}

export function cycleTourMode(options: {
  world: TourWorld
  requested: HatsuInteractionKind
  active: HatsuInteractionKind | null
}): { world: TourWorld; report: TourReport } | null {
  if (options.active !== options.requested) return null
  if (options.requested === 'guardian') {
    const mode = nextDoubleMode(options.world.doubleMode)
    return {
      world: { ...options.world, doubleMode: mode },
      report: { kind: 'double-mode-changed', mode },
    }
  }
  if (options.requested === 'surveillance') {
    const mode = nextOwlMode(options.world.owlMode)
    return {
      world: { ...options.world, owlMode: mode },
      report: { kind: 'owl-mode-changed', mode },
    }
  }
  if (options.requested === 'scout') {
    const mode = nextEyeMode(options.world.eyeMode)
    return {
      world: { ...options.world, eyeMode: mode },
      report: { kind: 'eye-mode-changed', mode },
    }
  }
  return null
}

const startingBook = (pair?: readonly [HatsuInteractionKind, HatsuInteractionKind] | null) =>
  pair ? bookWithPages(pair) : openTheBook()

export function endTourAura(world: TourWorld, now?: number): TourWorld {
  const accounted = now === undefined ? world : accrueEmperorTime(world, now)
  return {
    ...EMPTY_WORLD,
    body: bodyAfterAuraEnds(world.body),
    emperorLifeHours: accounted.emperorLifeHours,
    ...(dolphinKeepsEmperorTime(accounted)
      ? { scarlet: accounted.scarlet, book: accounted.book }
      : {}),
  }
}

export function releaseTourWorld(
  world: TourWorld,
  bookPair?: readonly [HatsuInteractionKind, HatsuInteractionKind] | null,
  now?: number,
): { world: TourWorld; rebound: boolean } {
  return {
    rebound: Boolean(world.snakes && !world.snakes.fed),
    world: {
      ...endTourAura(world, now),
      holding: world.holding,
      book: dolphinKeepsEmperorTime(world)
        ? world.book
        : world.holding === 'bookmark'
          ? startingBook(bookPair)
          : EMPTY_WORLD.book,
    },
  }
}
