import type { Ship } from '../blueprint'
import type { Space, Vec2 } from '@black-whale/scene-kit/tour/types'
import { type TourCastInput, type TourCastResult, type TourWorld } from '../cast/types'

/** Everything one cast against a room works with, gathered once by `runCast`. */
export type RoomCastContext = {
  world: TourWorld
  ship: Ship
  /** The room aimed at, already resolved and known to exist. */
  target: Space
  input: TourCastInput
  at: Vec2
  standingIn: string | null
}

export type RoomCast = (ctx: RoomCastContext) => TourCastResult

// Chapter 364 stops before impact. Keep the visual cue without dispelling other Nen.
export function aimPalm({ world, target }: RoomCastContext): TourCastResult {
  return { world, report: { kind: 'stripped', spaceId: target.id, count: 0 } }
}
