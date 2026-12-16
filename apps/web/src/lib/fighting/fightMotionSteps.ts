import { FIXED_STEP } from './fightClock'
import type { FightPose } from './fightPose'

export interface MotionTiming {
  frame: number
  seconds: number
  frozen: boolean
}

interface MotionHistory {
  lastFrame: number
  lastSeconds: number
  lastFacing: number
  cachedPose: FightPose
}

/** Render-only frames must not turn a steady walk into a succession of stops. */
export function motionSteps(history: MotionHistory, timing: MotionTiming, facing: number) {
  const count = timing.frame - history.lastFrame
  if (history.lastFrame < 0 || count < 0 || facing !== history.lastFacing) return -1
  if (timing.seconds < history.lastSeconds) return -1
  if (timing.frozen) {
    history.lastFrame = timing.frame
    history.lastSeconds = timing.seconds
    return 0
  }
  // Beyond the live runtime's catch-up window we have no reliable trajectory.
  return count > 3 ? -1 : count
}

export function motionVelocity(displacement: number, steps: number) {
  return displacement / (steps * FIXED_STEP)
}
