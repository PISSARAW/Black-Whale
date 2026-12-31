import { addPoses, type BodyPlan } from './fightPose'
import { fightPhysicalProfile } from './fightPhysicalProfile'
import type { ArcadeFighter, FightImpact } from './types'

export interface GuardContact {
  sequence: number
  duration: number
  force: number
  low: boolean
}

export function guardContact(hit: FightImpact, fighter: ArcadeFighter): GuardContact | undefined {
  if (!hit.blocked || hit.parried || hit.invulnerable || hit.avoided || fighter.blockStun <= 0)
    return
  const power = { light: 0.48, heavy: 1, special: 0.85, ranged: 0.58 }
  return {
    sequence: hit.sequence,
    duration: fighter.blockStun,
    force: power[hit.kind] * fightPhysicalProfile(fighter).resistance,
    low: hit.zone === 'feet',
  }
}

/** Forearms absorb first. The knees take over after hitstop as block stun counts down. */
export function compressGuard(
  plan: BodyPlan | null,
  fighter: ArcadeFighter,
  hit?: GuardContact,
): BodyPlan | null {
  if (!plan || !hit || fighter.blockStun <= 0 || fighter.pose !== 'guard' || !plan.plant)
    return plan
  const age = Math.max(0, hit.duration - fighter.blockStun)
  const t = age / hit.duration
  const brace = hit.force * (1 - t) ** 2
  const sink = hit.force * Math.sin(Math.PI * t) * (hit.low ? 1.35 : 0.8)
  const arms = brace * (hit.low ? 0.5 : 1)
  return {
    ...plan,
    key: 'guard-contact:' + hit.sequence,
    reactionFrame: age,
    pose: addPoses(plan.pose, {
      leadElbow: [-0.28 * arms, 0, 0],
      rearElbow: [-0.2 * arms, 0, 0],
      leadClavicle: [0, 0, -0.032 * arms],
      rearClavicle: [0, 0, -0.021 * arms],
      chest: [-0.12 * brace, 0.05 * arms, 0],
      head: [0.075 * brace, 0, 0],
      leadHip: [-0.09 * sink, 0, 0],
      leadKnee: [0.18 * sink, 0, 0],
      rearHip: [-0.15 * sink, 0, 0],
      rearKnee: [0.3 * sink, 0, 0],
    }),
  }
}
