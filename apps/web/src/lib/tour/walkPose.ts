import type { Vec2 } from './types'

/** Unthrottled input for modes that simulate another body against the visitor. */
export interface WalkPose {
  position: Vec2
  heading: number
  running?: boolean
  spaceId: string | null
  tierId: string
}
