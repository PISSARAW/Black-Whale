import { MathUtils } from 'three'

export const CUT = 12.62
export const PAPER = 17.45
export const PUNCH = 23.08
export const CATCH = 26.9
export const SEAT = 28.72

export const ease = MathUtils.smoothstep

/** Ease in, hold, and ease out, whether the frame is played or sought. */
export function held(time: number, marks: readonly [number, number, number, number]) {
  const [from, reached, release, until] = marks
  return ease(time, from, reached) - ease(time, release, until)
}
