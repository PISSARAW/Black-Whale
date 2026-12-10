import * as T from 'three'
import { createCreatureModel } from '../../bestiary/models'
import { createCreatureMotion } from '../../bestiary/motion'
import type { CreatureId } from '../../bestiary/creatures'
import { createVisitHatsuModel } from '../../../../../web/src/lib/fighting/visitHatsuModel'
import { applyOvaCreatureWardrobe } from '../ovaCreatureWardrobe'
import { flyingPieces } from './propEffects'
import { beam, orb, paint, ring, windowBetween, type EffectBuilder } from './effectParts'

const summoning = {
  whiteGorilla: ['gesture', undefined, 0.76],
  blackGorilla: ['gesture', undefined, 0.76],
  razorDevils: ['gesture', 'fuse-devils', 0.68],
  exorcismBeast: ['gesture', 'exorcise', 0.69],
  silverDog: ['pack', undefined, 0.58],
} as const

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

export function summon(kind: keyof typeof summoning): EffectBuilder {
  return ({ group, colour, version }) => {
    const model = createCreatureModel(kind satisfies CreatureId)
    if (version === 1)
      applyOvaCreatureWardrobe(model, kind === 'blackGorilla' ? 'whiteGorilla' : kind)
    group.add(model)
    const [motion, action, size] = summoning[kind]
    const react = createCreatureMotion(model, kind).react({ motion, action })
    const halo = ring(group, 0.32, paint(colour, 0.5))
    const target = kind === 'blackGorilla' ? orb(group, 0.09, paint(colour, 0.65)) : null
    return (frame) => {
      react(frame.progress)
      model.visible = frame.lift > 0.16
      const side = kind === 'whiteGorilla' ? 0.77 - (frame.action > 0.27 ? 0.79 : 0) : -0.5
      model.position.x += kind === 'blackGorilla' && frame.action > 0.27 ? 0.83 : side
      model.position.z += 0.21
      model.scale.multiplyScalar(size * (0.25 + frame.lift * 0.75))
      halo.visible = model.visible
      halo.rotation.x = -Math.PI / 2
      halo.position.set(model.position.x, 0.085, model.position.z)
      halo.scale.setScalar(0.58 + frame.lift * 0.55)
      if (target) {
        target.visible = model.visible
        target.position.set(frame.action > 0.27 ? -0.5 : 0.83, 0.57, 0.22)
      }
    }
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

export const guanyin: EffectBuilder = ({ group, colour }) => {
  const apparition = new T.Group()
  group.add(apparition)
  const material = paint(colour, 0)
  const crown = ring(apparition, 0.35, material)
  crown.position.y = 1.62
  const head = orb(apparition, 0.14, material)
  head.position.y = 1.57
  const torso = orb(apparition, 0.27, material)
  torso.position.y = 1.22
  torso.scale.set(1, 1.2, 0.42)
  const arms = Array.from({ length: 10 }, () => ({
    reach: beam(apparition, 0.05, material),
    palm: orb(apparition, 0.074, material),
  }))
  const shoulder = new T.Vector3()
  return ({ lift, progress, action }) => {
    apparition.position.set(0, 0.18, -0.38)
    material.opacity = lift * 0.74
    arms.forEach(({ reach, palm }, index) => {
      const angle = (index / 9) * Math.PI
      const strike = Math.max(0, Math.sin(progress * 28 + index * 1.7)) * Math.sin(action * Math.PI)
      shoulder.set(Math.cos(angle) * 0.16, 1.21, 0)
      palm.position.set(
        Math.cos(angle) * (0.52 + strike * 0.19),
        1.19 + Math.sin(angle) * 0.57,
        strike * 0.77,
      )
      palm.scale.set(0.96, 1.18, 0.68)
      reach(shoulder, palm.position)
    })
  }
}

export const dragon: EffectBuilder = ({ group, colour }) => {
  const material = paint(colour, 0)
  const stream = Array.from({ length: 18 }, () => orb(group, 0.1, material))
  const head = createCreatureModel('dragon')
  group.add(head)
  return ({ right, lift, action, progress }) => {
    material.opacity = lift * 0.84
    stream.forEach((segment, index) => {
      const t = (index + 1) / stream.length
      segment.position.copy(right)
      segment.position.x += Math.sin(t * 5 + progress * 6) * (0.23 + action * 0.4) * t
      segment.position.y += t * 0.59 + Math.sin(t * 4 + progress * 5) * 0.15
      segment.position.z += t * (0.39 + action * 0.64)
      segment.scale.setScalar(t * 0.9 + 0.2)
    })
    head.visible = lift > 0.22
    head.position.copy(stream.at(-1)!.position)
    head.position.y -= 0.1
    head.scale.setScalar(0.24 * lift)
    head.rotation.y = Math.sin(progress * 7) * 0.45
  }
}

export const ghostwriter: EffectBuilder = (stage) => {
  const native = createVisitHatsuModel(T, { model: 'ghostwriter', figureOwned: true })
  native.fit({ height: 0.66 })
  stage.group.add(native.root)
  const paper = ring(stage.group, 0.21, paint(stage.colour, 0.46))
  return ({ right, head, lift, action }) => {
    native.root.visible = lift > 0.2
    native.root.position.copy(head).lerp(right, 0.35)
    native.root.position.x += 0.43
    native.root.position.z += 0.21
    native.root.rotation.y = -0.38 + action * 0.48
    paper.visible = action > 0.33 && action < 0.92
    paper.position.copy(right)
    paper.scale.setScalar(0.6 + windowBetween(action, 0.33, 0.78))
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
