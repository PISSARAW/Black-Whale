import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { CombatState } from './types'

/** What a fighter needs to know about the world for one frame of the clock. */
export interface TickContext {
  dt: number
  state: CombatState
}

export const MOVE_SPEED = 3.6
export const MIN_SEPARATION = 1

/** Clash frame data is authored at 60 fps; Arena counts seconds. */
export const FRAME = 1 / 60
/** One Clash lane unit in Arena metres: the scale Arena already uses for reach. */
export const LANE_METRE = 0.2

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}
