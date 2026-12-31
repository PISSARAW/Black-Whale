import { Group, type Scene } from 'three'
import { harePatrol, hareRoutes, owlPerches, owlWatch } from '../doriasWildlife'
import { doriasWoodsCrossing, type Point } from '@black-whale/island-kit/geography'
import { distance } from '../terrain'
import { easeHeading } from './streetPerson'
import { groundHeight, worldPoint } from './terrainSurface'
import { fieldHare, owlBranch, woodlandOwl } from './woodlandAnimals'

type Frame = { focus: Point; elapsed: number; time: number }

function makeHares(layer: Group) {
  return hareRoutes.map((route, index) => {
    const hare = fieldHare(index ? '#aa8c68' : '#88724f')
    const walk = harePatrol(route)
    layer.add(hare.root)
    return ({ focus, elapsed }: Frame) => {
      const { point, pose } = walk(focus, elapsed)
      const phase = pose.stride * 11.6
      const moving = Math.min(1, pose.speed / 0.7)
      const sprint = Math.max(0, (pose.speed - 0.85) / 2.3)
      hare.root.position.copy(worldPoint(point))
      hare.root.rotation.y = easeHeading(hare.root.rotation.y, pose.yaw, elapsed)
      hare.body.position.y = Math.abs(Math.sin(phase)) * moving * (0.12 + sprint * 0.15)
      hare.body.rotation.x = Math.cos(phase) * moving * (0.09 + sprint * 0.11)
      for (const [i, ear] of hare.ears.entries()) {
        ear.rotation.x = 0.18 + sprint * 0.72 + Math.sin(phase + i) * moving * 0.1
      }
      for (const [i, foot] of hare.feet.entries())
        foot.rotation.x = Math.sin(phase + i * Math.PI) * moving * 0.55
    }
  })
}

function makeOwl(layer: Group) {
  const model = woodlandOwl()
  layer.add(model.root)
  for (const { tree, point, height } of owlPerches) {
    const foot = groundHeight(point)
    layer.add(
      owlBranch(worldPoint(tree, foot + height - 0.28), worldPoint(point, foot + height - 0.035)),
    )
  }
  const watch = owlWatch()
  let open = 0
  return ({ focus, elapsed, time }: Frame) => {
    const { point, yaw, height, flying } = watch(focus, elapsed)
    open += (Number(flying) - open) * (1 - Math.exp(-elapsed * 10))
    model.root.position.copy(worldPoint(point)).y += height
    model.root.rotation.y = easeHeading(model.root.rotation.y, yaw, elapsed)
    model.head.rotation.x = flying ? 0.04 : 0.14
    for (const [i, side] of [-1, 1].entries()) {
      model.wings[i].rotation.y = side * (1 - open) * 1.18
      model.wings[i].rotation.z = side * (-0.3 * (1 - open) + Math.sin(time * 16) * open * 0.68)
    }
  }
}

export function makeDoriasWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune du bois des tourelles'
  const updateAnimals = [...makeHares(layer), makeOwl(layer)]
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(focus, doriasWoodsCrossing) < 44
    if (!layer.visible) return
    for (const update of updateAnimals) update({ time, focus, elapsed })
  }
}
