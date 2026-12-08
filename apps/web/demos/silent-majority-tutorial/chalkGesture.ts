import { MathUtils, Vector3 } from 'three'

const LINE_START_X = -7.55
const LINE_Z = 1.08
export const STROKE_START_X = -3.79
const STROKE_END_X = -3.48
const STROKE_START = 6.55
const STROKE_DURATION = 1.29

// One horizontal position drives both the wrist and the end of the line.
export function chalkEnd(seconds: number) {
  const elapsed = (seconds - STROKE_START) / STROKE_DURATION
  const progress = MathUtils.smoothstep(elapsed, 0, 1)
  return STROKE_START_X + (STROKE_END_X - STROKE_START_X) * progress
}

export function chalkWrist(seconds: number) {
  const lift = 0.20 * MathUtils.smoothstep((seconds - 7.84) / 0.43, 0, 1)
  const gripWeight = 1 - MathUtils.smoothstep((seconds - 8.10) / 0.52, 0, 1)
  const target = new Vector3(chalkEnd(seconds), 0.092 + lift, LINE_Z)
  return { target, gripWeight }
}

export function chalkLine(seconds: number) {
  const end = chalkEnd(seconds)
  const length = end - LINE_START_X
  const centerX = (LINE_START_X + end) / 2
  return { length, centerX, z: LINE_Z }
}
