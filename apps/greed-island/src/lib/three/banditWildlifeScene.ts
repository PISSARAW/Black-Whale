import { Group, type Scene } from 'three'
import { hedgehogForage, hedgehogRoutes } from '../banditWildlife'
import { commonHouse } from '@black-whale/island-kit/civicInteriors'
import type { Point } from '@black-whale/island-kit/geography'
import { distance } from '../terrain'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'
import { woodlandHedgehog } from './woodlandHedgehog'

function makeHedgehog(layer: Group, index: number, route: Point[]) {
  const animal = woodlandHedgehog(index)
  const forage = hedgehogForage(route)
  layer.add(animal.root)
  return (focus: Point, elapsed: number, time: number) => {
    const { point, pose, curled } = forage(focus, elapsed)
    const step = pose.stride * 22
    const walking = Math.min(1, pose.speed / 0.59)
    animal.root.position.copy(worldPoint(point))
    animal.root.rotation.y = easeHeading(animal.root.rotation.y, pose.yaw, elapsed)
    animal.coat.position.y = 0.153 + Math.abs(Math.sin(step)) * walking * 0.019 + curled * 0.016
    animal.coat.scale.set(1 + curled * 0.16, 1 + curled * 0.34, 1 - curled * 0.13)
    animal.head.scale.setScalar(1 - curled * 0.76)
    animal.head.position.set(0, 0.109 - curled * 0.035, 0.1 - curled * 0.135)
    animal.head.rotation.x = curled * 1.65 + Math.sin(time * 6 + index) * 0.11 * (1 - curled)
    for (const [i, foot] of animal.feet.entries()) {
      const swing = Math.sin(step + (i === 0 || i === 3 ? 0 : Math.PI)) * walking
      foot.visible = curled < 0.72
      foot.rotation.x = swing * 0.48
      foot.position.y = 0.033 + Math.max(0, swing) * 0.041 + curled * 0.025
    }
  }
}

export function makeBanditWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune du village des faux bandits'
  const animals = hedgehogRoutes.map((route, index) => makeHedgehog(layer, index, route))
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(commonHouse.center, focus) < 38
    if (layer.visible) for (const animal of animals) animal(focus, elapsed, time)
  }
}
