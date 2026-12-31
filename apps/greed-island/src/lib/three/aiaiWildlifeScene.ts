import { Group, type Scene } from 'three'
import { butterflyClearings, butterflyFlight, squirrelHomes, squirrelPatrol } from '../aiaiWildlife'
import type { Point } from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from '../terrain'
import { edgeSquirrel, vergeButterfly } from './aiaiAnimals'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'

type Frame = { focus: Point; elapsed: number; time: number }

function makeSquirrels(layer: Group) {
  return squirrelHomes.map((home, index) => {
    const { root, tail, paws } = edgeSquirrel(index === 1)
    const walk = squirrelPatrol(home)
    layer.add(root)
    return ({ focus, elapsed, time }: Frame) => {
      const { point, height, pose, yaw } = walk(focus, elapsed)
      const climb = Math.min(1, height / 0.32)
      const moving = Math.min(1, pose.speed / 1.15)
      const phase = pose.stride * 14 + (climb > 0 && height < 1.93 ? time * 10 : 0)
      root.position.copy(worldPoint(point)).y += height + moving * Math.abs(Math.sin(phase)) * 0.075
      root.rotation.y = easeHeading(root.rotation.y, yaw, elapsed)
      root.rotation.x = -climb * 1.35 + moving * Math.cos(phase) * 0.12
      tail.rotation.x = climb * 0.7
      tail.rotation.z = Math.sin(time * 4 + index) * (pose.alert ? 0.22 : 0.11)
      for (const [i, paw] of paws.entries())
        paw.rotation.x = Math.sin(phase + i * Math.PI) * (moving + climb) * 0.28
    }
  })
}

function makeButterflies(layer: Group) {
  const placements = [
    [0, 0],
    [0.42, 0.44],
    [-0.43, -0.4],
  ] as const
  return butterflyClearings.flatMap((center, group) =>
    placements.map(([x, z], index) => {
      const { root, wings } = vergeButterfly(index + group)
      const fly = butterflyFlight(offset(center, x, z), index)
      layer.add(root)
      return ({ focus, elapsed, time }: Frame) => {
        const { point, yaw, height, phase } = fly(focus, elapsed)
        root.position.copy(worldPoint(point)).y += height
        root.rotation.y = easeHeading(root.rotation.y, yaw, elapsed)
        root.rotation.x = Math.sin(phase) * 0.16
        for (const [i, side] of [-1, 1].entries())
          wings[i].rotation.z = side * (0.25 + 0.93 * Math.sin(time * 42 + phase))
      }
    }),
  )
}

export function makeAiaiWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune de la lisière d’Aiai'
  const animals = [...makeSquirrels(layer), ...makeButterflies(layer)]
  scene.add(layer)
  const center = { x: 85.6, y: 509.5 }
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(focus, center) < 43
    if (!layer.visible) return
    for (const update of animals) update({ time, focus, elapsed })
  }
}
