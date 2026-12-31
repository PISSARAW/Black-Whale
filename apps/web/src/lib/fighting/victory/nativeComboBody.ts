import { humanAnimationRig } from '@black-whale/scene-kit/tour/humanAnimation'
import { bodyPlan } from '@black-whale/clash/fightBodyMotion'
import {
  applyFightPose,
  borrowFightRig,
  captureFootPlant,
  plantFeet,
  resetFightRig,
} from '@black-whale/clash/fightRig'
import { fightGroundContact } from '@black-whale/clash/fightGroundContact'
import { poseProgress } from '@black-whale/clash/sceneMotion'
import type { ArcadeFighter } from '@black-whale/clash/types'
import type { VictoryActor, VictoryContext } from './types'
import { nativeComboPose, nativePoseEntry } from './poseContinuity'
import { groundVictoryActor } from './actors'

/** The exact body plan, frame data, root travel, hitstop and reaction used in live combat. */
export function drawNativeVictoryBody(
  context: VictoryContext,
  actor: VictoryActor,
  fighter: ArcadeFighter,
) {
  const clock = { token: context.frame.token, age: context.age }
  const enter = nativePoseEntry(actor.root, { ...clock, phase: 'combo' })
  const human = humanAnimationRig(actor.root.children[0])
  if (!human) throw new Error('Native combos require the native fighting anatomy')
  context.save(human.figure)
  const borrowed = borrowFightRig(human)
  context.defer(borrowed.restore)
  const { rig } = borrowed
  context.save(rig.chest)
  const joints = [
    human.figure,
    human.head,
    ...human.arms,
    ...human.legs,
    ...human.knees,
    ...rig.elbows,
  ]
  ;[...joints, ...rig.wrists, ...rig.ankles].forEach(context.save)
  joints.forEach((node) => node.rotation.set(0, 0, 0))
  human.figure.position.set(0, 0, 0)
  resetFightRig(rig)
  const seconds = context.age / 60
  const plan = bodyPlan(fighter, {
    seconds,
    progress: poseProgress(fighter, { seconds, started: 0 }),
  })
  if (!plan) throw new Error('Native combo has no native body plan')
  const anchor = captureFootPlant(rig)
  const drawn = nativeComboPose(actor.root, plan, clock)
  applyFightPose(rig, drawn, { facing: fighter.facing, planted: plan.plant })
  if (plan.plant) plantFeet(rig, { anchor, root: plan.pose.root, facing: fighter.facing })
  enter()
  if (plan.plant) groundVictoryActor(actor)
  fightGroundContact(fighter)(human)
  return plan
}
