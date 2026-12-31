import { Group, type Scene } from 'three'
import type { Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { goatPatrol, goatRoutes, swallowBends, swallowFlight } from '../rubicutaWildlife'
import { distance } from '../terrain'
import { easeHeading } from './streetPerson'
import { terraceGoat, terraceSwallow } from './terraceAnimals'
import { groundHeight, worldPoint } from './terrainSurface'

type Frame = { focus: Point; elapsed: number; time: number }

function slope(point: Point, yaw: number) {
  const x = Math.sin(yaw) * 0.46
  const z = Math.cos(yaw) * 0.46
  const rise = groundHeight(offset(point, x, z)) - groundHeight(offset(point, -x, -z))
  return Math.max(-0.49, Math.min(0.49, Math.atan2(rise, 0.92)))
}

function makeGoats(layer: Group) {
  return goatRoutes.map((route, index) => {
    const { root, head, legs } = terraceGoat(index)
    const walk = goatPatrol(route)
    layer.add(root)
    return ({ focus, elapsed }: Frame) => {
      const { point, pose } = walk(focus, elapsed)
      const phase = pose.stride * 11
      const moving = Math.min(1, pose.speed / 0.88)
      const trot = Math.max(0, (pose.speed - 0.88) / 1.57)
      root.position.copy(worldPoint(point)).y +=
        Math.abs(Math.sin(phase)) * moving * (0.025 + trot * 0.095)
      root.rotation.y = easeHeading(root.rotation.y, pose.yaw, elapsed)
      root.rotation.x = -slope(point, root.rotation.y)
      head.rotation.x = moving < 0.1 && pose.alert ? -0.22 : 0.05
      for (const [i, leg] of legs.entries())
        leg.rotation.x =
          Math.sin(phase + (i === 0 || i === 3 ? 0 : Math.PI)) * moving * (0.29 + trot * 0.33)
    }
  })
}

function makeSwallows(layer: Group) {
  return swallowBends.map((center, index) => {
    const { root, wings } = terraceSwallow()
    const fly = swallowFlight(center, index)
    layer.add(root)
    return ({ time, focus, elapsed }: Frame) => {
      const { point, yaw, bank, height, flap } = fly(focus, elapsed)
      root.position.copy(worldPoint(point)).y += height
      root.rotation.y = easeHeading(root.rotation.y, yaw, elapsed)
      root.rotation.z += (bank - root.rotation.z) * (1 - Math.exp(-elapsed * 5))
      for (const [i, side] of [-1, 1].entries())
        wings[i].rotation.z = side * (0.14 + Math.sin(time * 32 + index) * 0.92 * flap)
    }
  })
}

export function makeRubicutaWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune des terrasses de Rubicuta'
  const animals = [...makeGoats(layer), ...makeSwallows(layer)]
  scene.add(layer)
  const center = { x: 144, y: 430 }
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(focus, center) < 44
    if (!layer.visible) return
    for (const update of animals) update({ time, focus, elapsed })
  }
}
