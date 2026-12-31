import { Group, type Scene } from 'three'
import type { Point } from '@black-whale/island-kit/geography'
import { pigeonFlock, pigeonSites } from '../limeiroWildlife'
import { distance } from '../terrain'
import { easeHeading } from './streetPerson'
import { worldPoint } from './terrainSurface'
import { townPigeon } from './townPigeon'

type PigeonPose = ReturnType<ReturnType<typeof pigeonFlock>>[number]

function placePigeon(layer: Group, index: number) {
  const bird = townPigeon(index)
  layer.add(bird.root)
  let opened = 0
  return (pose: PigeonPose, elapsed: number, time: number) => {
    const step = pose.stride * 28
    const walking = Math.min(1, pose.speed / 0.52)
    const peck = Math.max(0, Math.sin(time * 3.15 + index * 1.85)) ** 6
    opened += (Number(pose.flying) - opened) * (1 - Math.exp(-elapsed * 19))
    bird.root.position.copy(worldPoint(pose.point)).y += pose.height
    bird.root.rotation.y = easeHeading(bird.root.rotation.y, pose.yaw, elapsed)
    bird.head.rotation.x = pose.alert
      ? -0.14
      : peck * (1 - walking) * 1.64 + Math.sin(step) * walking * 0.17
    for (const [i, side] of [-1, 1].entries()) {
      bird.legs[i].rotation.x = opened * 0.94 + Math.sin(step + i * Math.PI) * walking * 0.56
      bird.wings[i].rotation.y = side * (1 - opened) * 1.25
      bird.wings[i].rotation.z =
        side * ((opened - 1) * 0.89 + Math.sin(time * 37 + index * 1.1) * opened * 1.03)
    }
  }
}

export function makeLimeiroWildlife(scene: Scene) {
  const layer = new Group()
  layer.name = 'Pigeons de la ville basse de Limeiro'
  const flock = pigeonFlock()
  const pigeons = Array.from({ length: 3 }, (_, index) => placePigeon(layer, index))
  scene.add(layer)
  let previous: number | undefined
  return (time: number, focus: Point) => {
    const elapsed = Math.min(0.05, time - (previous ?? time))
    previous = time
    layer.visible = distance(pigeonSites[0], focus) < 43
    if (!layer.visible) return
    for (const [i, pose] of flock(focus, elapsed).entries()) pigeons[i](pose, elapsed, time)
  }
}
