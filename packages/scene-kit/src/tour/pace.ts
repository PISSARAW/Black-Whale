import type { Vec2 } from './types'

/** One beat, resolved to the two points it runs between. */
export interface Pace {
  from: Vec2
  to: Vec2
  /** Metres per second. */
  speed: number
  /** How long the body stands at each end, in seconds. */
  rest: number
  /** Where in the cycle this body is when the clock reads zero, in seconds. */
  offset: number
}
