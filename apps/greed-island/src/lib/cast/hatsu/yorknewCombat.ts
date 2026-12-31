import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import { humanHandRig } from '@black-whale/scene-kit/tour/humanHandRig'
import { createCreatureModel } from '../../bestiary/models'
import { createCreatureMotion } from '../../bestiary/motion'
import {
  beam,
  orb,
  paint,
  ring,
  solid,
  windowBetween,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

function auraSphere(group: T.Group, colour: number) {
  const globe = new T.Group()
  group.add(globe)
  const aura = orb(globe, 0.235, paint(colour, 0.86))
  const glow = orb(globe, 0.183, paint(0xfaf0ff, 0.82))
  aura.name = 'silva-aura-sphere'
  glow.scale.set(0.94, 1, 0.94)
  for (const axis of [-0.73, 0.58, 1.15]) {
    const arc = ring(globe, 0.238, paint(0xf3cbff, 0.59))
    arc.rotation.set(axis, axis * -0.67, axis)
  }
  return globe
}

export const silvaSpheres: EffectBuilder = ({ group, colour }) => {
  const flash = paint(colour, 0)
  const shock = ring(group, 0.32, flash)
  const blast = orb(group, 0.24, flash)
  const spheres = [auraSphere(group, colour), auraSphere(group, colour)]
  const target = new T.Vector3(0, 0.53, 1.23)
  return ({ left, right, progress, lift }) => {
    const flight = windowBetween(progress, 0.54, 0.72)
    const impact = windowBetween(progress, 0.72, 0.94)
    spheres.forEach((sphere, index) => {
      const hand = index ? right : left
      sphere.visible = lift > 0.16 && flight < 1
      sphere.position.copy(hand).lerp(target, flight)
      sphere.position.x += (index ? 1 : -1) * (0.18 + Math.sin(flight * Math.PI) * 0.43)
      sphere.position.y += (1 - flight) * 0.19
      sphere.position.z += 0.11
      sphere.scale.setScalar(0.39 + 0.83 * windowBetween(progress, 0.16, 0.51))
      sphere.rotation.y = progress * 9 * (index ? 1 : -1)
    })
    flash.opacity = Math.sin(impact * Math.PI) * (1 - impact * 0.64)
    blast.position.copy(target)
    blast.scale.setScalar(0.55 + impact * 2.45)
    shock.position.copy(target)
    shock.rotation.x = -Math.PI / 2
    shock.scale.setScalar(0.74 + impact * 2.61)
  }
}

function dogCompanion(group: T.Group, coat: number, x: number) {
  const dog = createCreatureModel('silverDog')
  dog.name = 'squala-dog'
  const tint = new T.Color(coat)
  dog.traverse((object) => {
    if (!(object instanceof T.Mesh) || !(object.material instanceof T.MeshStandardMaterial)) return
    const color = object.material.color
    if (color.b > color.r && color.g > color.r) color.lerp(tint, 0.72)
  })
  group.add(dog)
  const motion = createCreatureMotion(dog, 'silverDog')
  const dish = solid(group, new T.CylinderGeometry(0.083, 0.065, 0.027, 12), paint(0x958177))
  const food = orb(group, 0.054, paint(0x815440))
  food.scale.y = 0.29
  dish.position.set(x, 0.026, 0.18)
  food.position.copy(dish.position).add(new T.Vector3(0, 0.018, 0))
  return (progress: number, order: number) => {
    motion.locomote(order)
    dog.position.x += x + Math.sign(x) * 0.26 * order
    dog.position.z += 0.63 - 1.03 * order
    dog.rotation.y = Math.PI + Math.sign(x) * 0.44 * order
    dog.scale.multiplyScalar(0.63 + Math.abs(x) * 0.095)
    food.visible = progress < 0.24
  }
}

export const squalaDogs: EffectBuilder = ({ group }) => {
  const dogs = [
    dogCompanion(group, 0xb9a689, -0.72),
    dogCompanion(group, 0x56493f, 0.37),
    dogCompanion(group, 0xe7d2af, 0.86),
  ]
  return ({ progress }) => {
    const order = windowBetween(progress, 0.38, 0.82)
    dogs.forEach((move) => move(progress, order))
  }
}

const punchMoment = 0.49

export function groundPunchMotion({ progress, lift }: CueFrame): HumanAnimationLayer {
  const strike = windowBetween(progress, 0.32, punchMoment)
  const followThrough = strike * (1 - windowBetween(progress, 0.61, 0.88))
  return {
    motion({ arms, joints, torso, figure, legs, knees }) {
      arms[1].rotation.set(
        -0.88 * lift - 0.19 * followThrough,
        0,
        -0.44 * lift + 0.28 * followThrough,
      )
      if (joints) joints.elbows[1].rotation.x = -1.02 * lift * (1 - followThrough)
      torso.rotation.y = -0.16 * lift
      figure.rotation.x = followThrough * 1.17
      legs.forEach((leg, index) => (leg.rotation.x = (-0.35 - index * 0.1) * followThrough))
      knees.forEach((knee) => (knee.rotation.x = 0.65 * followThrough))
    },
  }
}

export const bigBangImpact: EffectBuilder = ({ group, colour }) => {
  const charge = paint(colour, 0)
  const fistAura = orb(group, 0.15, charge)
  const ground = paint(0x3f3130, 0)
  const crater = solid(group, new T.CircleGeometry(0.43, 16), ground)
  crater.rotation.x = -Math.PI / 2
  crater.name = 'big-bang-impact-crater'
  const shockPaint = paint(0xf3d09d, 0)
  const shock = ring(group, 0.38, shockPaint)
  shock.rotation.x = -Math.PI / 2
  const stones = Array.from({ length: 10 }, () =>
    solid(group, new T.IcosahedronGeometry(0.065, 0), paint(0xa78876)),
  )
  const cracks = Array.from({ length: 9 }, () => beam(group, 0.012, ground))
  const origin = new T.Vector3()
  const edge = new T.Vector3()
  const end = new T.Vector3()
  return ({ right, lift, progress }) => {
    const hand = group.parent?.getObjectByName('hand-right')
    if (hand) humanHandRig(hand)?.pose('fist')
    const impact = windowBetween(progress, punchMoment, 0.92)
    const opened = windowBetween(progress, punchMoment, 0.61)
    fistAura.position.copy(right)
    charge.opacity = lift * 0.65 * (1 - windowBetween(progress, punchMoment, 0.56))
    origin.set(0.14, 0.022, 1.36)
    crater.position.copy(origin)
    crater.scale.setScalar(Math.max(0.02, opened))
    ground.opacity = opened * 0.89
    shock.position.copy(origin)
    shock.scale.setScalar(0.32 + impact * 2)
    shockPaint.opacity = Math.sin(impact * Math.PI) * 0.64
    cracks.forEach((draw, index) => {
      const angle = (index / cracks.length) * Math.PI * 2
      edge.set(Math.sin(angle), 0, Math.cos(angle))
      end.copy(origin).addScaledVector(edge, opened * (0.45 + (index % 3) * 0.12))
      draw(end, origin)
    })
    stones.forEach((stone, index) => {
      const angle = index * 2.4
      stone.visible = impact > 0 && impact < 1
      stone.position
        .copy(origin)
        .add(
          new T.Vector3(
            Math.cos(angle) * impact * 0.92,
            Math.sin(impact * Math.PI) * (0.18 + (index % 3) * 0.17),
            Math.sin(angle) * impact * 0.92,
          ),
        )
      stone.rotation.set(angle + impact * 3, angle, impact * 4)
    })
  }
}
