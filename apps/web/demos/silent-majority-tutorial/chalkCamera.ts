import { MathUtils } from 'three'
import { STROKE_START_X } from './chalkGesture'

type Point = [x: number, y: number, z: number]

export function chalkCamera(seconds: number, chalkX: number) {
  // Keep the hand in view until Kurapika starts to stand.
  const rise = MathUtils.smoothstep(seconds, 8.05, 9.65)
  const follow = chalkX - STROKE_START_X

  // The camera lifts while its point of attention moves from the chalk to his face.
  const eye: Point = [
    MathUtils.lerp(-5.49 + follow * 0.45, -5.47, rise),
    MathUtils.lerp(0.61, 1.58, rise),
    MathUtils.lerp(1.70, 1.92, rise),
  ]
  const aim: Point = [
    MathUtils.lerp(chalkX - 0.24, -3.68, rise),
    MathUtils.lerp(0.43, 1.33, rise),
    MathUtils.lerp(0.75, 0.47, rise),
  ]

  return { eye, aim, fov: MathUtils.lerp(45, 39, rise) }
}
