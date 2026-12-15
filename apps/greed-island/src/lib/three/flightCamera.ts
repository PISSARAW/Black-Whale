import * as THREE from 'three'
import { distance, type Point } from '../terrain'
import { type CardCue } from '../cards/effects/stage'
import { worldPoint } from './landscape'
export function flightCamera(
  cue: CardCue | undefined,
  now: number,
  {
    position,
    surveying,
    camera,
    cameraOffset,
  }: { position: Point; surveying: boolean; camera: THREE.Camera; cameraOffset: THREE.Vector3 },
) {
  if (
    surveying ||
    !(cue?.kind === 'flight' || cue?.spell?.castersFly) ||
    cue.from.sector ||
    now - cue.at >= 520 ||
    distance(cue.from.point, position) <= 8
  )
    return
  const start = worldPoint(cue.from.point)
  const rise = Math.max(0, now - cue.at) / 440
  camera.position.copy(start).add(cameraOffset.set(-4.3, 2.8 + rise * 2.4, 5.4))
  camera.lookAt(start.x, start.y + 1.1 + rise * 5, start.z)
}
