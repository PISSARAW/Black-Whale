import type { Vec2 } from '@black-whale/scene-kit/tour/types'

/** Unthrottled input for modes that simulate another body against the visitor. */
export interface WalkPose {
  position: Vec2
  heading: number
  running?: boolean
  spaceId: string | null
  tierId: string
}

/** Advance the walker and any corresponding simulation by the same frame interval. */
export function walkFrameDelta(previous: number, now: number): number {
  return Math.min(Math.max(0, now - previous), 100) / 1000
}
