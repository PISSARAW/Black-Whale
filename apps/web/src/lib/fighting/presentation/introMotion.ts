import {
  fightBodyMotion,
  bodyPlan,
  type BodyMotionOptions,
} from '@black-whale/clash/fightBodyMotion'
import type { BodyPlan } from '@black-whale/clash/fightPose'
import { usesRightHandPose } from '@black-whale/clash/fightHandConvention'
import { introShot, type IntroFrame } from './introPlayback'
import type { FightSide } from '@black-whale/clash/types'
import { introPerformance } from './introPerformances'
import { sampleIntroPose } from './introPerformanceSample'
import { throwBodyPlan } from '../throwCinematicMotion'
import type { ThrowCinematicFrame } from '@black-whale/clash/throwCinematic'

interface IntroMotionOptions extends BodyMotionOptions {
  introFrame: IntroFrame | null
  side: FightSide
  throwFrame?: ThrowCinematicFrame | null
}

/** Dedicated entrance choreography; no action or simulation state is manufactured. */
export function introBodyPlan(options: IntroMotionOptions): BodyPlan | undefined {
  const frame = options.introFrame
  if (!frame || frame.waiting || frame.mode !== 'full') return undefined
  const shot = introShot(frame)
  if (shot.side !== options.side) return undefined
  const fighter = options.fighter
  const performance = introPerformance(fighter.id)
  const standing = bodyPlan(fighter, { ...options, seconds: frame.elapsed })
  if (!performance || !standing) return undefined
  return {
    plant: true,
    blend: 0,
    key: `intro:${fighter.id}`,
    pose: sampleIntroPose(
      performance,
      {
        standing: standing.pose,
        mirrorHands: fighter.facing === -1 && usesRightHandPose(fighter, 'intro'),
      },
      shot.progress,
    ),
  }
}

export function introBodyMotion(options: IntroMotionOptions) {
  return fightBodyMotion({ ...options, plan: introBodyPlan(options) ?? throwBodyPlan(options) })
}
