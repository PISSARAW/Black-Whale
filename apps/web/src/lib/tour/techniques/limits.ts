import { type TourBody, type TourReport, type TourWorld } from '../cast/types'

// ── The body ──────────────────────────────────────────────────────────────
//
// The third noun, and the only one on this side of the eye. Nothing here is
// aimed: the target is whoever is walking.

/** Where the visitor's eyes are, in metres off the floor of the deck. */
export function eyesOf(body: TourBody, standing = 1.7): number {
  if (body.eyes !== null) return body.eyes
  if (body.riding) return standing + 0.9
  return standing
}

/** How far the aura carries down the reticle. */
export const reachOf = (body: TourBody): number => 90 * (1 + body.enhance * 0.4)

export const FLOCK_ROOMS = 10
export const FLOCK_PER_ROOM = 4
export const FLOCK_BIRDS = 12

/** The five things Kurton can carry, taken from the room he was boarded in. */
export const CAPACITY = 5

/**
 * How long a Gallery Fake copy lasts, in hours.
 *
 * A day, which is the one limit the technique states — and the walk had none of
 * it: a copy made in the first minute of a visit was still standing in the
 * banquet hall an hour later, which turns a technique whose whole character is
 * that it is temporary into a way of furnishing the ship. Counted in seconds of
 * the walk, because the second of the walk is worth an hour (`emperor.ts`), and
 * a second exchange rate for the same clock would be two different days.
 */
export const FAKE_HOURS = 24

/**
 * One hour of the walk on everything Kortopi's left hand made.
 *
 * On the page's beat rather than on a cast, like the gas and the fish: a copy
 * that only aged while you pressed a key would be a copy that never expired.
 * What is left behind is nothing — the copy is gone from `copies` and from the
 * solids alike, because a fake that leaves a hold behind is a fake that left
 * something real.
 */
export function ageTheCopies(
  world: TourWorld,
): { world: TourWorld; report: TourReport | null } | null {
  const ageing = world.copies.filter((copy) => world.solids[copy.id]?.life !== undefined)
  if (!ageing.length) return null

  const solids = { ...world.solids }
  const expired: string[] = []
  for (const copy of ageing) {
    const left = (solids[copy.id]!.life ?? 0) - 1
    if (left > 0) {
      solids[copy.id] = { ...solids[copy.id], life: left }
      continue
    }
    expired.push(copy.id)
    delete solids[copy.id]
  }
  if (!expired.length) return { world: { ...world, solids }, report: null }

  return {
    world: {
      ...world,
      solids,
      copies: world.copies.filter((copy) => !expired.includes(copy.id)),
    },
    report: { kind: 'copies-faded', solids: expired.length },
  }
}

/**
 * How far the sun reaches per punishment packed away.
 *
 * Zazan's burst was answered by the damage taken first, so the walk keeps that
 * relation rather than a figure of its own: four metres is a stride or two, and
 * an armour that took one blow clears the furniture beside the visitor rather
 * than the deck.
 */
export const SUN_FLARE_METRES_PER_HIT = 4

/**
 * Whether the visitor goes through walls rather than around them.
 *
 * Two techniques ask for it and mean different things by it — Luini steps
 * through, Hanzo's double was never solid in the first place — but the walk
 * has one answer to give.
 */
export const walksThroughWalls = (world: TourWorld): boolean =>
  world.phasing || Boolean(world.body.projected)
