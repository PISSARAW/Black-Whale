import { buildShip } from './blueprint'
import { apparitionsOn, type Apparition } from './apparitions'
import { castInTour, type TourWorld } from './hatsu'

export const ship = buildShip()

export const furnished = [...ship.spaces.values()].find((space) =>
  ship.structures.some((structure) => structure.spaceId === space.id),
)!

export const elsewhere = [...ship.spaces.values()].find(
  (space) => space.tierId !== furnished.tierId,
)!

export const of = (world: TourWorld, kind: Apparition['kind']) =>
  apparitionsOn(ship, world).filter((seen) => seen.kind === kind)

export const cast = (world: TourWorld, kind: Parameters<typeof castInTour>[1], targetId: string) =>
  castInTour(world, kind, { ship, targetId, standingIn: furnished.id, at: [0, 0] })
