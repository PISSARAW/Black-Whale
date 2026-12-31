import { fightCatalogueExpression } from './fightCatalogueExpression'
import type { HumanMotion } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanBlink } from '@black-whale/scene-kit/tour/humanFaceMotion'
import { HUMAN_JOINT_LIMITS, limitEuler } from '@black-whale/scene-kit/tour/humanJointLimits'
import type { ArcadeFighter } from './types'
import {
  FACE_CONTROLS,
  REST_FACE,
  fightExpressionTarget,
  type FightFacePose,
} from './fightExpressions'
import { drawFightFace, fightFaceRig, type FightFaceRig } from './fightExpressionRig'

interface ExpressionContext {
  fighter: ArcadeFighter
  seconds: number
  progress: number
  /** Visible exertion of an authored support action, without fabricating an attack. */
  activity?: number
}

/** Presentation only: reads the same attack/reaction clocks as the existing body motion. */
export function expressiveFightMotion(
  context: ExpressionContext,
  motion: HumanMotion,
): HumanMotion {
  return (human) => {
    motion(human)
    const rig = fightFaceRig(human.figure)
    if (!rig) return
    if (!rig.active) {
      drawFightFace(rig, REST_FACE)
      rig.pose = null
      return
    }
    const target = fightExpressionTarget(context.fighter, context.progress, context.activity)
    const authored = fightCatalogueExpression({
      figure: human.figure,
      fighter: context.fighter,
      seconds: context.seconds,
      base: target.pose,
      mode: target.mode,
    })
    const pose = blendFace(rig, { target: authored, seconds: context.seconds })
    rig.mode = target.mode
    const blink =
      ['concentration', 'vigilance', 'fatigue', 'determination', 'confidence'].includes(
        target.mode,
      ) &&
      !context.fighter.parallelEyesClosed &&
      !['hisoka', 'illumi', 'bonolenov'].includes(context.fighter.id)
        ? humanBlink(context.seconds, context.fighter.id)
        : 0
    drawFightFace(
      rig,
      context.fighter.melodyPerformance
        ? { ...pose, eye: 0.12 }
        : { ...pose, eye: pose.eye * (1 - blink * 0.94) },
    )
    if (context.fighter.melodyPerformance) return
    human.head.rotation.x += pose.headPitch
    human.head.rotation.y += pose.headYaw
    human.head.rotation.z += pose.headRoll * context.fighter.facing
    limitEuler(human.head.rotation, HUMAN_JOINT_LIMITS.head, 1)
    const breath = (1 + Math.sin(context.seconds * Math.PI * 2 * 0.8)) * 0.0012
    for (const arm of human.arms) arm.position.y += pose.shoulder + breath
  }
}

function blendFace(rig: FightFaceRig, input: { target: FightFacePose; seconds: number }) {
  const { target, seconds } = input
  const dt = seconds - rig.seconds
  if (!rig.pose || dt < 0 || dt > 0.5) rig.pose = { ...target }
  const pose = rig.pose
  const takingHit = target.pain > pose.pain
  const time = takingHit ? 0.018 : 0.1
  const alpha = Math.max(takingHit ? 0.8 : 0, 1 - Math.exp(-Math.max(0, dt) / time))
  // A hit reads on its first drawn frame even after another pose at the same timestamp.
  pose.pain = Math.max(pose.pain, target.pain * 0.8)
  for (const control of FACE_CONTROLS) pose[control] += (target[control] - pose[control]) * alpha
  if (target.pain > 0) {
    pose.smile = 0
    pose.effort = 0
  }
  rig.seconds = seconds
  return pose
}
