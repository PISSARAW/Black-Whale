import { offset, type Mark } from './blocking'
import { clamp, smooth } from './model'
import type { AnimatedHuman } from '@black-whale/scene-kit/tour/humanAnimation'

const phase = (t: number, a: number, b: number) => smooth(clamp((t - a) / (b - a), 0, 1))
// Each route stays within its own strip reserved by marks(). Face the
// direction of travel before moving, then turn back to the conversation.
export function patrol(mark: Mark, seconds: number, seed: number) {
  const { at, yaw, stride } = mark
  const t = (seconds + (seed % 11) * 0.27) % 14
  const turn = phase(t, 3, 3.98) - phase(t, 6.6, 7.65)
  const out = phase(t, 4, 4 + stride * 1.65),
    back = phase(t, 7.68, 7.68 + stride * 1.65)
  const walking = stride > 0 && (out + back) % 1 > 0
  return {
    pos: offset(at, yaw, -stride * (out - back)),
    yaw: yaw + (stride ? turn * Math.PI : 0),
    walked: stride * (out + back),
    walking,
  }
}
export function easeStride(rig: AnimatedHuman, weight: number) {
  for (const limb of [...rig.legs, ...rig.knees, ...rig.arms]) {
    limb.rotation.x *= weight
  }
  for (const foot of rig.joints?.feet ?? []) foot.rotation.x *= weight
}
