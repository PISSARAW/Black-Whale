import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import { createVisitHatsuModel } from '@black-whale/clash/visitHatsuModel'
import {
  block,
  orb,
  paint,
  solid,
  windowBetween,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

function makeHandset(parent: T.Group) {
  const phone = new T.Group()
  phone.name = 'black-voice-phone'
  parent.add(phone)
  const shell = paint(0xb73845)
  const body = solid(phone, new T.CapsuleGeometry(0.053, 0.091, 4, 12), shell)
  body.scale.z = 0.4
  for (const side of [-1, 1]) {
    const ear = solid(phone, new T.ConeGeometry(0.023, 0.053, 4), shell)
    ear.position.set(side * 0.04, 0.098, 0)
    ear.rotation.z = side * -0.31
  }
  block(phone, [0.072, 0.058, 0.008], paint(0x263344)).position.set(0, 0.027, 0.021)
  const lit = block(phone, [0.062, 0.047, 0.004], paint(0xa6e6c1))
  lit.name = 'black-voice-screen'
  lit.position.set(0, 0.027, 0.027)
  for (let row = 0; row < 3; row += 1)
    for (let col = -1; col <= 1; col += 1) {
      const key = orb(phone, 0.007, paint(0xf1d8d1))
      key.position.set(col * 0.024, -0.025 - row * 0.018, 0.021)
    }
  return { phone, lit }
}

function makeTarget(parent: T.Group) {
  const target = new T.Group()
  target.name = 'black-voice-target'
  target.position.set(0.79, 0, 0.21)
  parent.add(target)
  const cloth = paint(0x536069)
  const skin = paint(0xa5a29b)
  const head = orb(target, 0.106, skin)
  head.position.y = 1.21
  head.scale.y = 1.2
  const torso = orb(target, 0.18, cloth)
  torso.position.y = 0.91
  torso.scale.set(1, 1.47, 0.65)
  const arms = [-1, 1].map((side) => {
    const joint = new T.Group()
    joint.position.set(side * 0.16, 1.03, 0)
    target.add(joint)
    solid(joint, new T.CapsuleGeometry(0.047, 0.23, 3, 8), cloth).position.y = -0.14
    orb(joint, 0.049, skin).position.y = -0.29
    solid(target, new T.CapsuleGeometry(0.065, 0.47, 3, 8), cloth).position.set(
      side * 0.09,
      0.43,
      0,
    )
    block(target, [0.142, 0.088, 0.214], cloth).position.set(side * 0.09, 0.12, 0.042)
    return joint
  })
  return { target, arms }
}

export const blackVoice: EffectBuilder = ({ group }) => {
  const { phone, lit } = makeHandset(group)
  const { target, arms } = makeTarget(group)
  const pin = createVisitHatsuModel(T, { model: 'black-voice-antenna', figureOwned: true })
  pin.fit({ height: 0.22 })
  pin.root.name = 'black-voice-physical-antenna'
  group.add(pin.root)
  const anchor = new T.Vector3()
  const yAxis = new T.Vector3(0, 1, 0)
  const handOffset = new T.Vector3(0, 0.035, 0.085)
  return ({ left, right, progress, lift }) => {
    const planted = progress >= 0.5
    const order = windowBetween(progress, 0.61, 0.83)
    phone.visible = lift > 0.16
    phone.position.copy(left).add(handOffset)
    phone.rotation.set(-0.2, -0.14, 0.09 - order * 0.28)
    lit.visible = planted
    target.visible = progress > 0.14
    target.rotation.y = -0.3 + order * 0.79
    arms[0].rotation.x = -order * 1.22
    anchor.set(-0.02, 1.13, -0.07).applyAxisAngle(yAxis, target.rotation.y).add(target.position)
    pin.root.visible = progress > 0.25
    pin.root.position.copy(right).lerp(anchor, windowBetween(progress, 0.37, 0.5))
    pin.root.rotation.set(0, 0, planted ? -0.29 : -0.63)
  }
}

export function blackVoiceMotion({ progress, lift }: CueFrame): HumanAnimationLayer {
  return {
    motion(rig) {
      const implant = windowBetween(progress, 0.32, 0.5) * (1 - windowBetween(progress, 0.5, 0.62))
      const [left, right] = rig.arms
      left.rotation.x -= lift * 0.73
      left.rotation.z += lift * 0.26
      right.rotation.x -= implant * 1.16
      right.rotation.z -= implant * 0.41
      const elbows = rig.joints?.elbows
      if (elbows) {
        elbows[0].rotation.x -= lift * 0.93
        elbows[1].rotation.x += implant * 0.78
      }
    },
  }
}
