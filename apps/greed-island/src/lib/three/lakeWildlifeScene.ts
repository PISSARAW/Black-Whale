import { Group, type Scene } from 'three'
import { lakeOverlook, type Point } from '@black-whale/island-kit/geography'
import { duckFormation, lakeDuckFlock } from '../lakeWildlife'
import { distance } from '../terrain'
import { lakeDuck, lakeDuckWake } from './lakeDuck'
import { easeHeading } from './streetPerson'
import { lakeLevel, worldPoint } from './terrainSurface'

type Frame = ReturnType<ReturnType<typeof lakeDuckFlock>> & { time: number; elapsed: number }

function makeDuck(layer: Group, index: number) {
  const duck = lakeDuck(index)
  const wake = lakeDuckWake()
  layer.add(duck.root, wake.root)
  return (point: Point, { pose, wake: ripples, time, elapsed }: Frame) => {
    const stroke = time * (pose.alert ? 12 : 5) + index * 1.8
    const dip = Math.max(0, Math.sin(time * 1.2 + index * 2.25)) ** 9
    duck.root.position.copy(worldPoint(point, lakeLevel - 0.033 + Math.sin(stroke) * 0.017))
    duck.root.rotation.y = easeHeading(duck.root.rotation.y, pose.yaw, elapsed)
    duck.root.rotation.z = Math.sin(stroke) * (0.047 + ripples * 0.055)
    duck.head.rotation.x = pose.alert ? -0.13 : dip * 1.62
    wake.root.position.copy(worldPoint(point, lakeLevel + 0.013))
    wake.root.rotation.y = duck.root.rotation.y
    wake.root.scale.setScalar(index === 2 ? 0.73 : 1)
    wake.foam.opacity = ripples * 0.5
  }
}

export function makeLakeWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Faune du petit lac'
  const ducks = Array.from({ length: 3 }, (_, index) => makeDuck(layer, index))
  const updateFlock = lakeDuckFlock()
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(lakeOverlook, focus) < 48
    if (!layer.visible) return
    const flock = updateFlock(focus, elapsed)
    for (const [i, point] of duckFormation(flock.point).entries())
      ducks[i](point, { ...flock, time, elapsed })
  }
}
