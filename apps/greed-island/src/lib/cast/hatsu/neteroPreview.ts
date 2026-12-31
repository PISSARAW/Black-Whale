import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import {
  beam,
  orb,
  paint,
  ring,
  windowBetween,
  type CueFrame,
  type EffectBuilder,
} from './effectParts'

const gold = 0xffc548
const light = 0xffe399

function statue(group: T.Group, surface: T.Material, trim: T.Material) {
  const lotus = orb(group, 0.55, surface)
  lotus.position.y = 0.98
  lotus.scale.set(1, 0.25, 0.56)
  for (const side of [-1, 1]) {
    const knee = orb(group, 0.27, surface)
    knee.position.set(side * 0.26, 1.12, 0.12)
    knee.scale.set(1, 0.52, 0.65)
  }
  const torso = orb(group, 0.34, surface)
  torso.position.y = 1.49
  torso.scale.set(0.9, 1.46, 0.55)
  const face = orb(group, 0.155, surface)
  face.position.y = 2.03
  face.scale.set(0.81, 1.15, 0.76)
  const crest = orb(group, 0.105, trim)
  crest.position.y = 2.2
  crest.scale.set(0.65, 1.27, 0.73)
  const halo = ring(group, 0.34, trim)
  halo.position.set(0, 2.06, -0.15)
}

function hand(group: T.Group, surface: T.Material, trim: T.Material) {
  const palm = new T.Group()
  group.add(palm)
  const plate = orb(palm, 0.074, surface)
  plate.scale.set(0.86, 1, 0.4)
  for (let finger = 0; finger < 4; finger++) {
    const digit = orb(palm, 0.033, trim)
    digit.position.set((finger - 1.5) * 0.03, 0.083, 0)
    digit.scale.set(0.39, 1.52 - Math.abs(finger - 1) * 0.2, 0.45)
  }
  const thumb = orb(palm, 0.025, trim)
  thumb.position.set(-0.066, 0.012, 0)
  thumb.scale.set(0.62, 1.4, 0.68)
  thumb.rotation.z = 0.51
  return palm
}

function statueArm(group: T.Group, surface: T.Material, trim: T.Material) {
  const palm = hand(group, surface, trim)
  const upper = beam(group, 0.061, surface)
  const forearm = beam(group, 0.048, surface)
  const elbow = new T.Vector3()
  return (shoulder: T.Vector3, tip: T.Vector3, strike: { thrust: number; downward: boolean }) => {
    const { thrust, downward } = strike
    elbow.copy(shoulder).lerp(tip, 0.48)
    elbow.y += 0.13 * (1 - thrust)
    elbow.z -= 0.23 * (1 - thrust)
    upper(shoulder, elbow)
    forearm(elbow, tip)
    palm.position.copy(tip)
    palm.rotation.x = thrust * (downward ? Math.PI / 2 : 0.36)
    palm.rotation.z = (tip.x - shoulder.x) * -0.48 * (1 - thrust)
  }
}

const rushOrder = [8, 3, 10, 5, 12, 2, 6, 9]

function strikeFor(index: number, action: number, mode: 'first' | 'rush') {
  if (mode === 'first') return index === 8 ? Math.sin(Math.PI * action) ** 2 : 0
  const beat = action * rushOrder.length
  const active = rushOrder[Math.floor(beat)]
  return index === active ? Math.sin(Math.PI * (beat % 1)) ** 2 : 0
}

export function guanyin(mode: 'first' | 'rush'): EffectBuilder {
  return ({ group }) => {
    const apparition = new T.Group()
    apparition.position.set(0, 0.12, -0.55)
    group.add(apparition)
    const surface = paint(gold, 0)
    const trim = paint(light, 0)
    statue(apparition, surface, trim)
    const arms = Array.from({ length: 16 }, () => statueArm(apparition, surface, trim))
    const shoulder = new T.Vector3()
    const tip = new T.Vector3()
    return ({ lift, progress, action }) => {
      const gather = windowBetween(progress, 0.18, 0.32)
      apparition.visible = lift > 0.02 && gather > 0
      surface.opacity = lift * gather * 0.83
      trim.opacity = lift * gather * 0.9
      arms.forEach((draw, index) => {
        const angle = -0.33 + (index / (arms.length - 1)) * (Math.PI + 0.66)
        const thrust = strikeFor(index, action, mode)
        shoulder.set(Math.cos(angle) * 0.24, 1.73 + Math.sin(angle) * 0.12, 0)
        tip.set(
          Math.cos(angle) * (1.05 - thrust * 0.62),
          T.MathUtils.lerp(1.41 + Math.sin(angle) * 0.77, mode === 'first' ? 0.77 : 1.29, thrust),
          0.08 + thrust * 1.7,
        )
        draw(shoulder, tip, { thrust, downward: mode === 'first' })
      })
    }
  }
}

export function neteroPrayer({ progress, lift }: CueFrame): HumanAnimationLayer {
  const join = lift * (1 - windowBetween(progress, 0.37, 0.57))
  return {
    motion({ arms, joints }) {
      const [left, right] = arms
      left.rotation.z = join * 0.56
      right.rotation.z = -join * 0.56
      left.rotation.x = right.rotation.x = -0.38 - join * 0.52
      if (joints?.elbows) joints.elbows[0].rotation.x = joints.elbows[1].rotation.x = -join * 1.37
    },
  }
}
