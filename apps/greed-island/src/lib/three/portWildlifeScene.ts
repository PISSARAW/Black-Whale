import { Group, type Scene } from 'three'
import { port, type Point } from '@black-whale/island-kit/geography'
import { cormorantSites, portCormorant } from '../portWildlife'
import { distance } from '../terrain'
import { cormorantWake, harborCormorant } from './harborCormorant'
import { easeHeading } from './streetPerson'
import { oceanLevel, worldPoint } from './terrainSurface'

function makeCormorant(layer: Group, index: number, move: ReturnType<typeof portCormorant>) {
  const bird = harborCormorant(index)
  const wake = cormorantWake()
  layer.add(bird.root, wake)
  let opened = 0
  return (focus: Point, elapsed: number, time: number) => {
    const { point, level, yaw, wing, flying, swimming } = move(focus, elapsed)
    opened += (wing - opened) * (1 - Math.exp(-elapsed * 17))
    bird.root.position.copy(worldPoint(point, level))
    bird.root.rotation.y = easeHeading(bird.root.rotation.y, yaw, elapsed)
    bird.neck.rotation.x = flying
      ? 0.89
      : swimming
        ? 0.28
        : 0.08 + Math.sin(time * 1.4 + index) * 0.06
    for (const [i, side] of [-1, 1].entries()) {
      bird.wings[i].rotation.y = side * (1 - opened) * 1.24
      bird.wings[i].rotation.z =
        side * ((opened - 1) * 0.96 + (flying ? Math.sin(time * 23 + index) * 0.91 : 0.15) * opened)
      bird.legs[i].rotation.x = swimming || flying ? 1.2 : 0
    }
    wake.visible = swimming
    if (swimming) {
      wake.position.copy(worldPoint(point, oceanLevel + 0.016))
      wake.rotation.z = yaw
      wake.scale.set(1.12 + Math.sin(time * 5 + index) * 0.15, 1.65, 1)
    }
  }
}

export function makePortWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune de la jetée du port de sortie'
  const birds = cormorantSites().map((site, index) =>
    makeCormorant(layer, index, portCormorant(site, oceanLevel)),
  )
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(port, focus) < 44
    if (layer.visible) for (const bird of birds) bird(focus, elapsed, time)
  }
}
