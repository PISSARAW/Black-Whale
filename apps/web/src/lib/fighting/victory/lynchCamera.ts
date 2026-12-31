import { Quaternion, Vector3 } from 'three'
import type { VictoryContext } from './types'
import type { LynchPose } from './lynchPose'
import { victoryShot } from './camera'
import { ease } from '@black-whale/clash/victory/resources'
import { LYNCH_TIMING as T } from './lynchTiming'

function matchedShot(context: VictoryContext, time: number, step: number) {
  const height = Math.max(context.hero.height, context.victim.height)
  const travel = ease(time)
  const framing = step === 0 ? [0.65, 3.1, 1.12] : [0.73, 2.45, 0.86]
  const target = new Vector3(
    context.centre + 0.06 - travel * 0.15,
    height * framing[0] - travel * 0.18,
    0,
  )
  victoryShot(context, {
    target,
    offset: new Vector3(-0.88 + travel * 0.7 + step * 0.32, 0.17 - travel * 0.26, 3.6),
    width: framing[1] + travel * 0.28,
    height: height * framing[2] + travel * 0.16,
  })
  return target
}

function portrait(context: VictoryContext) {
  const head = context.hero.head.getWorldPosition(new Vector3())
  const q = context.hero.head.getWorldQuaternion(new Quaternion())
  victoryShot(context, {
    target: head.clone().add(new Vector3(0, -0.13, 0)),
    offset: new Vector3(0.52, -0.05, 2.3).applyQuaternion(q),
    width: 1.24,
    height: 1.03,
  })
  return head
}

function present(context: VictoryContext, lynch: LynchPose) {
  const { age, hero, victim } = context
  const head = hero.head.getWorldPosition(new Vector3())
  const focus = Math.abs(lynch.beat.delta) < 33 ? 0.16 : 0.49
  const target = lynch.pose.contact.clone().lerp(head, focus)
  const framing =
    age >= T.down
      ? { offset: new Vector3(-0.6, 0.62, 3.2), width: 2.75, scale: 0.93 }
      : { offset: new Vector3(0.49, 0.08, 2.55), width: 1.94, scale: 0.75 }
  victoryShot(context, {
    target,
    ...framing,
    height: Math.max(hero.height, victim.height) * framing.scale,
  })
  return target
}

export function lynchCamera(context: VictoryContext, lynch: LynchPose) {
  const { scene } = lynch
  if (context.comfort.camera === 0) {
    const height = Math.max(context.hero.height, context.victim.height)
    const target = new Vector3(context.centre + 0.04, height * 0.52, 0)
    victoryShot(context, {
      target,
      offset: new Vector3(0.25, 0.14, 5),
      width: 4.2,
      height: height + 0.9,
    })
    return target
  }
  if (scene.kind !== 'present') return matchedShot(context, scene.time, scene.step)
  if (context.age >= T.laugh) return portrait(context)
  return present(context, lynch)
}
