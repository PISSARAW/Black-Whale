import { keepHumanJoint } from '@black-whale/scene-kit/tour/humanJointLimits'
import { Matrix4, Quaternion, Vector3 } from 'three'
import type { VictoryContext, GunPose } from './types'
import { reachVictoryHand, turnVictoryHero, victimTorso } from './pose'
import { positionFranklinFingers } from './fingers'
import { ease } from '@black-whale/clash/victory/resources'
import { franklinAccent, FRANKLIN_FALL, FRANKLIN_PORTRAIT } from './franklinTiming'
import { nativeVictoryFall } from './nativeFall'

function barrageRecoil(context: VictoryContext) {
  const { hero, victim, age } = context
  const impact = franklinAccent(age)
  const delta = age - impact
  const anticipation = ease((delta + 11) / 11)
  const final = impact > 340 ? 1.45 : 1
  const landed = Number(age >= impact)
  const shock = landed * (1 - ease(Math.max(0, delta - 2) / 16)) * final
  const received = ease((age - 174) / 168)
  hero.root.rotation.z = anticipation * (1 - ease(Math.max(0, delta + 5) / 12)) * 0.085
  victim.root.position.x += received * 0.24 + shock * 0.11
  victim.root.rotation.z = -received * 0.12 - shock * 0.19
  victim.head.rotation.x = shock * 0.19
  hero.root.updateWorldMatrix(true, true)
  victim.root.updateWorldMatrix(true, true)
}

export function franklinVictoryPose(context: VictoryContext) {
  const { hero, victim, age } = context
  turnVictoryHero(context, 370)
  if (age >= 152 && age < FRANKLIN_FALL) barrageRecoil(context)
  const target = victimTorso(context)
  const settle = ease((age - 370) / 50),
    raise = ease((age - 72) / 65)
  const hands: import('three').Object3D[] = [],
    muzzles: Vector3[] = [],
    directions: Vector3[] = []
  for (const side of ['left', 'right'] as const) {
    const shoulder = hero.root.getObjectByName(`shoulder-${side}`)!.getWorldPosition(new Vector3())
    const forward = new Vector3(0, 0, 1).applyQuaternion(hero.root.quaternion)
    const reach = (0.28 + raise * 0.24) * (1 - settle) + settle * 0.15
    const handTarget = shoulder.clone().addScaledVector(forward, reach)
    handTarget.y -= (0.34 - raise * 0.2) * (1 - settle) + settle * 0.6
    reachVictoryHand(context, {
      side,
      target: handTarget,
      pole: shoulder.clone().add(new Vector3(-0.05, -0.4, side === 'left' ? 0.45 : -0.45)),
    })
    const hand = hero.root.getObjectByName(`hand-${side}`)!
    const direction = target.clone().sub(hand.getWorldPosition(new Vector3())).normalize()
    const row = new Vector3(0, 1, 0).cross(direction).normalize(),
      y = direction.clone().negate(),
      z = row.clone().cross(y).normalize()
    const world = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(row, y, z))
    hand.quaternion.copy(hand.parent!.getWorldQuaternion(new Quaternion()).invert().multiply(world))
    keepHumanJoint(hand, 'wrist')
    hand.updateWorldMatrix(true, true)
    hands.push(hand)
    const fingers = positionFranklinFingers({
      hand,
      side,
      target,
      opening: ease(age / 65) * (1 - settle),
      save: context.save,
    })
    muzzles.push(...fingers.muzzles)
    directions.push(...fingers.directions)
  }
  if (age >= FRANKLIN_FALL) victim.root.position.x += 0.35
  const fall =
    age >= FRANKLIN_FALL
      ? nativeVictoryFall(context, { start: FRANKLIN_FALL, velocityY: 49, velocityX: 12 })
      : undefined
  if (age >= FRANKLIN_PORTRAIT) victim.root.visible = false
  hero.root.updateWorldMatrix(true, true)
  victim.root.updateWorldMatrix(true, true)
  return {
    hero: hero.root,
    victim: victim.root,
    hands,
    muzzles,
    directions,
    target,
    fall,
  } satisfies GunPose & { fall: typeof fall }
}
