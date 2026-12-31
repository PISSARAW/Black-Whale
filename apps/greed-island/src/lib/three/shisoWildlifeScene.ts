import { Group, type Scene } from 'three'
import { shiso, type Point } from '@black-whale/island-kit/geography'
import { pheasantForage, pheasantRoutes } from '../shisoWildlife'
import { distance } from '../terrain'
import { prairiePheasant } from './prairiePheasant'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'

function makePheasant(layer: Group, index: number) {
  const bird = prairiePheasant(index)
  layer.add(bird.root)
  const forage = pheasantForage(pheasantRoutes[index])
  let open = 0
  return (focus: Point, elapsed: number, time: number) => {
    const { point, pose, height } = forage(focus, elapsed)
    const flying = height > 0.025
    const step = pose.stride * 22
    const walking = Math.min(1, pose.speed / 0.76)
    const peck = Math.pow(Math.max(0, Math.sin(time * 2.5 + index)), 5)
    open += (Number(flying) - open) * (1 - Math.exp(-elapsed * 17))
    bird.root.position.copy(worldPoint(point)).y += height
    bird.root.rotation.y = easeHeading(bird.root.rotation.y, pose.yaw, elapsed)
    bird.neck.rotation.x =
      flying || pose.alert ? -0.18 : peck * (1 - walking) * 1.26 + Math.sin(step) * walking * 0.12
    for (const [i, side] of [-1, 1].entries()) {
      bird.legs[i].rotation.x = flying ? 1.04 : Math.sin(step + i * Math.PI) * walking * 0.66
      bird.wings[i].rotation.y = side * (1 - open) * 1.22
      bird.wings[i].rotation.z = side * ((1 - open) * -0.64 + Math.sin(time * 34) * open * 0.93)
    }
  }
}

export function makeShisoWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune de la prairie de Shiso'
  const birds = pheasantRoutes.map((_, index) => makePheasant(layer, index))
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(shiso, focus) < 46
    if (layer.visible) for (const bird of birds) bird(focus, elapsed, time)
  }
}
