import { Quaternion, Vector3 } from 'three'
import type { VictoryContext } from './types'
import type { BashoPose } from './bashoPose'
import { victoryShot } from './camera'
import { victoryContactShot } from './victoryImpactFilm'
import { BASHO_TIMING as T } from './bashoTrack'
import { ease } from '@black-whale/clash/victory/resources'

function portrait(context: VictoryContext) {
  const head = context.hero.head.getWorldPosition(new Vector3())
  const target = head.clone().add(new Vector3(-0.02, -0.19, 0))
  victoryShot(context, {
    target,
    offset: new Vector3(-0.54, 0.04, 2.45).applyQuaternion(
      context.hero.head.getWorldQuaternion(new Quaternion()),
    ),
    width: 1.17,
    height: context.hero.height * 0.58,
  })
  return head
}

function paperShot(context: VictoryContext, pose: BashoPose) {
  const writing = context.age < T.written
  const drift = ease((context.age - T.writing) / 360)
  const target = pose.page.clone()
  victoryShot(context, {
    target,
    offset: new Vector3(-0.12 + drift * 0.24, 0.08, writing ? 1.38 : 1.75).applyQuaternion(
      pose.pageQ,
    ),
    width: writing ? 0.55 : 0.77,
    height: writing ? 0.62 : 0.74,
  })
  return target
}

function fullShot(context: VictoryContext, height: number) {
  const target = new Vector3(context.centre + 0.34, height * 0.59, 0)
  victoryShot(context, {
    target,
    offset: new Vector3(0.12, 0.19, 6),
    width: 4.8,
    height: height + 1.2,
  })
  return target
}

function actionShot(context: VictoryContext, pose: BashoPose, height: number) {
  const { age, hero, victim } = context
  if (age >= T.impact - 19 && age < T.fire + 24) {
    victoryContactShot(context, {
      contact: pose.contact,
      delta: pose.beat.delta,
      angle: -0.4,
      width: 1.64,
      height: height * 0.68,
      depth: 2.2,
    })
    return pose.contact
  }
  const fire = age >= T.fire
  const framing = fire
    ? { centre: 0.68, y: 0.67, extra: 1.12, width: 3.15, x: 0.35 }
    : { centre: 0.5, y: 0.59, extra: 0.71, width: 3.55, x: -0.52 }
  const evade = ease((age - T.dodge + 24) / 22) * (1 - ease((age - 802) / 28))
  const target = hero.root.position.clone().lerp(victim.root.position, framing.centre)
  target.y = height * framing.y
  victoryShot(context, {
    target,
    offset: new Vector3(framing.x - evade * 1.15, 0.16, 3.8),
    width: framing.width,
    height: height + framing.extra,
  })
  return target
}

export function bashoCamera(context: VictoryContext, pose: BashoPose) {
  const { age, hero, victim } = context
  const height = Math.max(hero.height, victim.height)
  if (context.comfort.camera === 0) return fullShot(context, height)
  if ((age >= 48 && age < T.writing) || age >= T.paperGone) return portrait(context)
  if ((age >= T.writing && age < T.written + 20) || age >= T.release)
    return paperShot(context, pose)
  return actionShot(context, pose, height)
}
