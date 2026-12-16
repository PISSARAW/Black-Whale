import { addPoses, scalePose, type FightPose } from '../fightPose'
import type { ThrowPerformance } from './types'
import { throwSmooth } from './sample'

/** Use the actual descent, including short trips and long, high throws. */
export function throwLanding(performance: ThrowPerformance) {
  const peak = performance.beats.reduce((a, b) => (a.path[1] > b.path[1] ? a : b))
  if (peak.path[1] <= 0) return
  const floor = performance.beats.find((b) => b.at > peak.at && b.path[1] === 0)
  if (!floor) return
  const descent = floor.at - peak.at
  return {
    at: floor.at,
    duration: Math.min(0.14, descent),
    force: Math.min(1, peak.path[1] / (descent * 40)),
  }
}

export function landingSupport(performance: ThrowPerformance | undefined, t: number) {
  const landing = performance && throwLanding(performance)
  const end = landing?.at ?? 0.8
  return throwSmooth(1 + (t - end) / (landing?.duration ?? 0.14))
}

/** The trunk absorbs the fall first, with the limbs settling a few frames later. */
export function absorbThrowLanding(performance: ThrowPerformance, t: number, pose: FightPose) {
  const landing = throwLanding(performance)
  if (!landing || t <= landing.at || t >= 1) return pose
  const u = (t - landing.at) / (1 - landing.at)
  const pulse = (delay: number) =>
    Math.sin(Math.PI * throwSmooth((u - delay) / 0.74)) ** 2 * landing.force
  return addPoses(
    pose,
    scalePose({ chest: [0.13, 0, 0], head: [0.09, 0, 0] }, pulse(0)),
    scalePose(
      {
        leadKnee: [0.19, 0, 0],
        rearKnee: [0.11, 0, 0],
        leadElbow: [-0.1, 0, 0],
        rearElbow: [-0.08, 0, 0],
      },
      pulse(0.16),
    ),
  )
}
