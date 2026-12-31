import { Group, type Scene } from 'three'
import type { Point } from '@black-whale/island-kit/geography'
import { crabPatrol, gullPatrol, shoalPatrol, shorePoint, swimmingPoint } from '../soufrabiWildlife'
import { distance } from '../terrain'
import { coastalFish, harbourGull, shoreCrab } from './coastalAnimals'
import { easeHeading } from './streetPerson'
import { groundHeight, oceanLevel, worldPoint } from './terrainSurface'

type Frame = { time: number; elapsed: number; focus: Point }

function makeCrabs(scene: Group) {
  return [
    [356.7, 1.8],
    [364.0, -1.6],
    [372.15, 1.45],
  ].flatMap(([y, length]) => {
    const walk = crabPatrol(y, length)
    if (!walk) return []
    const { root, legs, claws } = shoreCrab()
    scene.add(root)
    return ({ focus, elapsed }: Frame) => {
      const { point, pose } = walk(focus, elapsed)
      root.position.copy(worldPoint(point)).y += 0.045
      const sideways = pose.speed > 0.05 ? Math.PI / 2 : 0
      root.rotation.y = easeHeading(root.rotation.y, pose.yaw + sideways, elapsed)
      for (const [index, leg] of legs.entries())
        leg.rotation.z = Math.sin(pose.stride * 22 + index * 1.12) * Math.min(0.55, pose.speed)
      for (const claw of claws) claw.rotation.x = pose.alert && pose.speed < 0.05 ? -0.65 : -0.1
    }
  })
}

function makeGulls(scene: Group) {
  return [359.2, 374.1].map((row, index) => {
    const perch = shorePoint(row, 2.85)
    const fly = gullPatrol(perch, index ? 1 : -1)
    const { root, wings, legs } = harbourGull()
    root.scale.setScalar(1.16)
    scene.add(root)
    return ({ time, focus, elapsed }: Frame) => {
      const { point, height, yaw, wing } = fly(focus, elapsed)
      const floor = Math.max(oceanLevel, groundHeight(point))
      root.position.copy(worldPoint(point, floor + height))
      root.rotation.y = easeHeading(root.rotation.y, yaw, elapsed)
      root.rotation.x = wing * -0.13
      for (const leg of legs) leg.rotation.x = Math.min(1, height / 0.8) * 1.2
      for (const [i, side] of [-1, 1].entries()) {
        wings[i].rotation.z = side * (-1.35 * (1 - wing) + Math.sin(time * 17 + index) * wing * 0.6)
        wings[i].rotation.y = side * (1 - wing) * 0.64
      }
    }
  })
}

function makeShoals(scene: Group) {
  return [357.7, 367.5].map((row, group) => {
    const swim = shoalPatrol(row)
    const school = Array.from({ length: 5 }, (_, i) => coastalFish(i))
    scene.add(...school.map(({ root }) => root))
    return ({ focus, elapsed, time }: Frame) => {
      const { point, pose } = swim(focus, elapsed)
      for (const [i, fish] of school.entries()) {
        const phase = time * (pose.alert ? 6.1 : 3.2) + i * 1.13 + group
        const rise = Math.max(0, Math.sin(phase)) ** 5
        const spot = swimmingPoint(point, pose.yaw, {
          forward: -i * 0.34,
          sideways: ((i % 3) - 1) * 0.36,
        })
        fish.root.position.copy(
          worldPoint(spot, oceanLevel + rise * (pose.alert ? 0.18 : 0.12) - 0.06),
        )
        fish.root.rotation.y = easeHeading(fish.root.rotation.y, pose.yaw, elapsed)
        fish.tail.rotation.y = Math.sin(phase * 2.1) * 0.5
        fish.surface.visible = rise < 0.45
        fish.surface.position.y = oceanLevel + 0.01 - fish.root.position.y
      }
    }
  })
}

export function makeSoufrabiWildlife(scene: Scene) {
  const root = new Group()
  root.name = 'Faune du littoral de Soufrabi'
  scene.add(root)
  const animate = [...makeCrabs(root), ...makeGulls(root), ...makeShoals(root)]
  const center = { x: 274, y: 367 }
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    root.visible = distance(focus, center) < 52
    if (!root.visible) return
    for (const update of animate) update({ time, elapsed, focus })
  }
}
