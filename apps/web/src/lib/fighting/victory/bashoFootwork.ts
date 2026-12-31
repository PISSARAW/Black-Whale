import { Vector3 } from 'three'
import { levelFightFoot } from '@black-whale/clash/fightFootContact'
import { reachFightFoot } from '@black-whale/clash/fightFootReach'
import { ease } from '@black-whale/clash/victory/resources'
import type { VictoryActor } from './types'
import { BASHO_TIMING as T } from './bashoTrack'

const UP = new Vector3(0, 1, 0)
const FEET = ['left', 'right'] as const
const STEPS = [
  [
    [14, 53],
    [80, 111],
    [574, 609],
    [637, 674],
    [688, 718],
    [749, 778],
    [901, 928],
    [970, 1002],
    [1044, 1072],
  ],
  [
    [53, 80],
    [111, 142],
    [608, 640],
    [670, 692],
    [715, 751],
    [802, 825],
    [931, 961],
    [1000, 1030],
    [1070, 1095],
  ],
] as const

export function bashoPlacement(age: number, travel: number) {
  const away = ease((age - 17) / 117)
  const back = ease((age - 573) / 106)
  const advance = ease((age - T.approach) / 143)
  const retreat = ease((age - 902) / 87)
  return {
    x: travel * advance - 0.42 * retreat,
    yaw: 1.15 + 2.61 * away - 2.19 * back - 1.31 * ease((age - 973) / 120),
  }
}

function shoeTarget(
  time: number,
  steps: readonly (readonly [number, number])[],
  route: { neutral: Vector3; origin: Vector3; travel: number },
) {
  const poseAt = (frame: number) => {
    const placement = bashoPlacement(frame, route.travel)
    return route.neutral
      .clone()
      .applyAxisAngle(UP, placement.yaw)
      .add(route.origin)
      .add(new Vector3(placement.x, 0, 0))
  }
  let planted = poseAt(0)
  for (const [lift, plant] of steps) {
    if (time < lift) break
    const next = poseAt(plant)
    if (time < plant) {
      const t = (time - lift) / (plant - lift)
      const height = lift < 160 ? 0.055 : 0.075
      return planted.lerp(next, ease(t)).add(new Vector3(0, Math.sin(Math.PI * t) * height, 0))
    }
    planted = next
  }
  return planted
}

export function bashoFootPlacement(hero: VictoryActor, age: number, travel: number) {
  const origin = hero.root.position.clone()
  return FEET.map((side, index) => {
    const root = hero.root.getObjectByName(`hip-${side}`)!
    const hinge = hero.root.getObjectByName(`knee-${side}`)!
    const end = hinge.children[1]
    const ankle = hero.root.worldToLocal(end.getWorldPosition(new Vector3()))
    // The leg solver targets the ankle above the actual shoe sole.
    const target = shoeTarget(age, STEPS[index], { origin, neutral: ankle, travel })
    return { root, hinge, end, target }
  })
}

export function plantBashoFeet(feet: ReturnType<typeof bashoFootPlacement>) {
  for (const { root, hinge, end, target } of feet) {
    reachFightFoot({ root, hinge, end }, target, { preferredKnee: hinge.rotation.x })
    levelFightFoot(end)
  }
}

export function holdDodgeSupport(
  hero: VictoryActor,
  feet: ReturnType<typeof bashoFootPlacement>,
  support: number,
) {
  if (support === 0) return
  const rear = feet[1]
  const drift = rear.target.clone().sub(rear.end.getWorldPosition(new Vector3()))
  hero.root.position.addScaledVector(drift, support)
  hero.root.updateWorldMatrix(true, true)
  plantBashoFeet(feet)
}
