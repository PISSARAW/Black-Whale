import { buildShip } from './blueprint'
import { castInTour, type TourWorld } from './hatsu'

export const ship = buildShip()

/** A room with something standing in it, and a room on another deck. */
export const furnished = [...ship.spaces.values()].find((space) =>
  ship.structures.some((structure) => structure.spaceId === space.id),
)!

export const elsewhere = [...ship.spaces.values()].find(
  (space) => space.tierId !== furnished.tierId,
)!

export const cast = (
  world: TourWorld,
  kind: Parameters<typeof castInTour>[1],
  targetId: string | null,
) =>
  castInTour(world, kind, {
    ship,
    targetId,
    standingIn: null,
    at: [0, 0],
    random: () => 0,
  })

// ── The solids ────────────────────────────────────────────────────────────

/** A room with several solids in it, so the two-target techniques have a pair. */
export const busiest = [...ship.spaces.values()]
  .map((space) => ({
    space,
    solids: ship.structures.filter((structure) => structure.spaceId === space.id),
  }))
  .sort((a, b) => b.solids.length - a.solids.length)[0]

export const solidA = busiest.solids[0]

export const solidB = busiest.solids[1]

export const hit = (
  world: TourWorld,
  kind: Parameters<typeof castInTour>[1],
  {
    solidId,
    extra = {},
  }: { solidId: string | null; extra?: Partial<Parameters<typeof castInTour>[2]> },
) =>
  castInTour(world, kind, {
    ship,
    targetId: busiest.space.id,
    targetSolidId: solidId,
    standingIn: busiest.space.id,
    at: [0, 0],
    heading: 0,
    ...extra,
  })

// ── The doors ─────────────────────────────────────────────────────────────

/** A room with a doorway to shut, and the room on the other side of it. */
export const joined = [...ship.plans.values()]
  .flatMap((plan) => plan.doorways)
  .find((door) => ship.spaces.get(door.a)?.tierId === busiest.space.tierId)!

export const roomA = ship.spaces.get(joined.a)!

export const roomB = ship.spaces.get(joined.b)!

export const door = (
  world: TourWorld,
  kind: Parameters<typeof castInTour>[1],
  { targetId, standingIn = null }: { targetId: string | null; standingIn?: string | null },
) =>
  castInTour(world, kind, {
    ship,
    targetId,
    standingIn,
    at: [0, 0],
    rules:
      kind === 'heart-vow'
        ? [`do not enter ${targetId ?? 'self'}`, `do not lay a hand on ${targetId ?? 'self'}`]
        : undefined,
  })

// ── The body ──────────────────────────────────────────────────────────────

export const on = (
  world: TourWorld,
  kind: Parameters<typeof castInTour>[1],
  extra: Partial<Parameters<typeof castInTour>[2]> = {},
) =>
  castInTour(world, kind, {
    ship,
    targetId: busiest.space.id,
    standingIn: busiest.space.id,
    at: centreOf(busiest.space),
    ...extra,
  })

export function centreOf(space: {
  footprint: readonly (readonly [number, number])[]
}): [number, number] {
  const sum = space.footprint.reduce<[number, number]>((t, p) => [t[0] + p[0], t[1] + p[1]], [0, 0])
  return [sum[0] / space.footprint.length, sum[1] / space.footprint.length]
}
