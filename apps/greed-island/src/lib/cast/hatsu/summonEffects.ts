import * as T from 'three'
import { createVisitHatsuModel } from '../../../../../web/src/lib/fighting/visitHatsuModel'
import { flyingPieces } from './propEffects'
import { paint, ring, type EffectBuilder } from './effectParts'

export const cookie: EffectBuilder = ({ group, colour }) => {
  const native = createVisitHatsuModel(T, {
    model: 'cookie-chan',
    anchor: 'floor',
    joints: ['cookie-upper-body', 'massage-hand--1', 'massage-hand-1'],
    figureOwned: true,
  })
  native.fit({ height: 0.96 })
  group.add(native.root)
  const upper = native.joints.get('cookie-upper-body')
  const hands = ['massage-hand--1', 'massage-hand-1'].map((name) => native.joints.get(name))
  const pulse = ring(group, 0.25, paint(colour, 0.52))
  return ({ lift, progress, action }) => {
    native.root.visible = lift > 0.14
    native.root.position.set(-0.49 + action * 0.12, 0, 0.18)
    native.root.rotation.y = 0.54
    if (upper) upper.rotation.x = action * 0.29
    hands.forEach((hand, index) => {
      if (hand) hand.rotation.x = Math.sin(progress * 28 + index * Math.PI) * action * 0.27
    })
    pulse.visible = native.root.visible
    pulse.position.set(-0.35, 0.22, 0.55)
    pulse.rotation.x = -Math.PI / 2
    pulse.scale.setScalar(0.55 + ((progress * 2.2) % 1) * 0.92)
  }
}

export const vacuum: EffectBuilder = (stage) => {
  const prop = createVisitHatsuModel(T, { model: 'blinky', joints: ['tongue'], figureOwned: true })
  prop.fit({ height: 0.54 })
  stage.group.add(prop.root)
  const suction = flyingPieces('vacuum')(stage)
  return (frame) => {
    prop.root.visible = frame.lift > 0.16
    prop.root.position.copy(frame.right)
    prop.root.position.add(new T.Vector3(0, -0.28, 0.16))
    prop.root.rotation.y = -0.36 + frame.action * 0.53
    const tongue = prop.joints.get('tongue')
    if (tongue) tongue.rotation.x = Math.sin(frame.progress * 28) * 0.2
    suction({ ...frame, left: prop.root.position })
  }
}

export const emittedFist: EffectBuilder = ({ group, colour, character }) => {
  const native = createVisitHatsuModel(T, { model: 'emitted-fist', figureOwned: true })
  native.fit({ width: 0.27, height: 0.3 })
  group.add(native.root)
  const portal = ring(group, 0.19, paint(colour, 0.72))
  return ({ right, action }) => {
    portal.position.copy(right)
    portal.position.z += character === 'leorio-paradinight' ? 0.7 : 0.46
    portal.position.y -= character === 'leorio-paradinight' ? 0.3 : 0.08
    portal.visible = action > 0.08 && action < 0.92
    portal.scale.setScalar(0.65 + Math.sin(action * Math.PI) * 0.53)
    native.root.visible = portal.visible
    native.root.position.copy(portal.position)
    native.root.position.z += action * 0.61
    native.root.rotation.x = character === 'leorio-paradinight' ? -0.6 : 0.25
  }
}
