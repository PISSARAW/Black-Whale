import * as T from 'three'
import type { HumanAnimationLayer } from '@black-whale/scene-kit/tour/humanAnimation'
import { block, orb, paint, windowBetween, type CueFrame, type EffectBuilder } from './effectParts'

export const galleryFake: EffectBuilder = ({ group }) => {
  const original = new T.Group()
  original.name = 'gallery-fake-original'
  block(original, [0.24, 0.085, 0.32], paint(0x6a453b))
  block(original, [0.223, 0.057, 0.289], paint(0xe4cba3)).position.y = 0.025
  block(original, [0.24, 0.022, 0.32], paint(0x6a453b)).position.y = 0.059
  block(original, [0.126, 0.004, 0.09], paint(0xbb9a64)).position.set(0, 0.074, -0.034)
  const copy = original.clone(true)
  copy.name = 'gallery-fake-copy'
  original.position.set(-0.2, 0.87, 0.46)
  original.rotation.x = 0.24
  group.add(original, copy)
  const place = new T.Vector3(0, 0.053, 0.085)
  return ({ left, right, progress, lift }) => {
    if (lift > 0.4) original.position.copy(left).add(place)
    copy.visible = progress >= 0.43
    copy.position.copy(right).add(place)
  }
}

const punchStarts = [0.31, 0.4, 0.49, 0.58, 0.67] as const

export function boxingMotion({ progress, lift }: CueFrame): HumanAnimationLayer {
  return {
    motion(rig) {
      const [left, right] = rig.arms
      const jab = punchStarts.findIndex((start) => progress >= start && progress < start + 0.088)
      const hand = jab % 2 === 0 ? 1 : 0
      const reach = jab < 0 ? 0 : Math.sin(Math.PI * ((progress - punchStarts[jab]) / 0.088))
      left.rotation.x -= lift * 0.46
      right.rotation.x -= lift * 0.46
      rig.arms[hand].rotation.x -= reach * 0.75
      const elbow = rig.joints?.elbows[hand]
      if (elbow) elbow.rotation.x -= lift * 0.55 - reach * 0.79
    },
  }
}

export const projectedPunches: EffectBuilder = ({ group, colour }) => {
  const bursts = punchStarts.map((start, index) => ({
    start,
    index,
    detail: orb(group, 0.06, paint(0xeaf8ff, 0.91)),
    haze: orb(group, 0.084, paint(colour, 0.48)),
    origin: new T.Vector3(),
    fired: false,
  }))
  return ({ left, right, progress }) => {
    bursts.forEach((burst) => {
      const { start, index, detail, haze, origin } = burst
      const launch = start + 0.038
      if (!burst.fired && progress >= launch) {
        origin.copy(index % 2 === 0 ? right : left)
        burst.fired = true
      }
      const age = windowBetween(progress, launch, launch + 0.22)
      detail.visible = haze.visible = burst.fired && age < 1
      detail.position.copy(origin)
      detail.position.z += 0.08 + age * 1.22
      haze.position.copy(detail.position)
      haze.scale.z = 1.05 + age * 0.65
    })
  }
}
