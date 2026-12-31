import { Group, type Scene } from 'three'
import { bunzen, type Point } from '@black-whale/island-kit/geography'
import { foxPatrol, foxRoutes } from '../bunzenWildlife'
import { distance } from '../terrain'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'
import { vergeFox } from './vergeFox'

function placeFox(layer: Group, index: number) {
  const fox = vergeFox(index)
  layer.add(fox.root)
  const patrol = foxPatrol(foxRoutes[index])
  return (focus: Point, elapsed: number, time: number) => {
    const { point, pose } = patrol(focus, elapsed)
    const step = pose.stride * 14
    const walking = Math.min(1, pose.speed / 0.92)
    const trot = Math.max(0, (pose.speed - 0.92) / 1.88)
    const sniff = Math.pow(Math.max(0, Math.sin(time * 2.2 + index)), 3)
    fox.root.position.copy(worldPoint(point)).y +=
      Math.abs(Math.sin(step)) * walking * (0.023 + trot * 0.045)
    fox.root.rotation.y = easeHeading(fox.root.rotation.y, pose.yaw, elapsed)
    fox.neck.rotation.x = pose.alert ? -0.19 : sniff * (0.22 + 0.2 * (1 - walking))
    fox.tail.rotation.x = -0.21 + trot * 0.26
    fox.tail.rotation.y = Math.sin(step * 0.52 + time * 1.2) * (0.1 + 0.13 * walking)
    for (const [i, ear] of fox.ears.entries())
      ear.rotation.x = pose.alert ? -0.12 : Math.sin(time * 5 + i) * 0.12
    for (const [i, leg] of fox.legs.entries()) {
      leg.rotation.x =
        Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI)) * walking * (0.33 + trot * 0.27)
    }
  }
}

export function makeBunzenWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune de la lisière de Bunzen'
  const foxes = foxRoutes.map((_, index) => placeFox(layer, index))
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(bunzen, focus) < 48
    if (layer.visible) for (const fox of foxes) fox(focus, elapsed, time)
  }
}
