import { Group, type Scene } from 'three'
import { rockyArea, type Point } from '@black-whale/island-kit/geography'
import { lizardRoam, lizardRoutes } from '../rockLizards'
import { distance } from '../terrain'
import { rockLizard } from './rockLizard'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'

function placeLizard(layer: Group, index: number, route: Point[]) {
  const lizard = rockLizard(index)
  const roam = lizardRoam(route)
  layer.add(lizard.root)
  return (focus: Point, elapsed: number, time: number) => {
    const { point, pose } = roam(focus, elapsed)
    const step = pose.stride * 21
    const gait = Math.min(1, pose.speed / 0.62)
    lizard.root.position.copy(worldPoint(point)).y += Math.abs(Math.sin(step)) * gait * 0.027
    lizard.root.rotation.y = easeHeading(lizard.root.rotation.y, pose.yaw, elapsed)
    lizard.head.rotation.x = pose.alert && !gait ? -0.21 : Math.sin(time * 3 + index) * 0.085
    lizard.tail.rotation.y = Math.sin(step * 0.68) * gait * 0.46
    lizard.tip.rotation.y = Math.sin(step * 0.68 - 0.87) * gait * 0.46
    for (const [i, leg] of lizard.legs.entries()) {
      const swing = Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI)) * gait
      leg.rotation.y = swing * 0.77
      leg.position.y = 0.075 + Math.max(0, swing) * 0.032
    }
  }
}

export function makeRockLizards(scene: Scene) {
  const layer = new Group()
  layer.name = 'Lézards de la traversée rocheuse'
  const animals = lizardRoutes.map((route, index) => placeLizard(layer, index, route))
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(rockyArea, focus) < 42
    if (layer.visible) for (const animal of animals) animal(focus, elapsed, time)
  }
}
