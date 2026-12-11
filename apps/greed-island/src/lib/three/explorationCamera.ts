import type * as THREE from 'three'
import type { CardCue } from '../cards/effects/stage'
import { distance, type Point } from '../terrain'
import { cameraClearance } from './cameraClearance'
import { worldPoint } from './landscape'

export function aimThirdPersonCamera(
  camera: THREE.PerspectiveCamera,
  { anchor, pivot, offset }: { anchor: THREE.Vector3; pivot: THREE.Vector3; offset: THREE.Vector3 },
  {
    target,
    yaw,
    pitch,
    shoulder,
    ease,
  }: { target: THREE.Vector3; yaw: number; pitch: number; shoulder: number; ease: number },
) {
  const forwardX = Math.sin(yaw)
  const forwardZ = Math.cos(yaw)
  const horizontal = Math.cos(pitch)
  const radius = camera.aspect < 0.9 ? 8.5 : 7.8
  const lift = Math.max(0, -pitch * 3.75)
  anchor.lerp(target, ease)
  pivot.set(
    anchor.x + forwardX * 0.85 + forwardZ * shoulder,
    anchor.y + 1.65 + lift + shoulder * 0.15,
    anchor.z + forwardZ * 0.85 - forwardX * shoulder,
  )
  offset
    .set(
      -forwardX * horizontal + forwardZ * shoulder * 0.14,
      Math.sin(pitch) + shoulder * 0.045,
      -forwardZ * horizontal - forwardX * shoulder * 0.14,
    )
    .normalize()
  const clearance = cameraClearance(pivot, offset, radius)
  camera.position.copy(pivot).addScaledVector(offset, clearance)
  camera.lookAt(pivot)
}

export function aimFlightCamera(
  camera: THREE.PerspectiveCamera,
  offset: THREE.Vector3,
  { cue, now, position }: { cue: CardCue | undefined; now: number; position: Point },
) {
  if (
    !(cue?.kind === 'flight' || cue?.spell?.castersFly) ||
    cue.from.sector ||
    now - cue.at >= 520 ||
    distance(cue.from.point, position) <= 8
  )
    return
  const start = worldPoint(cue.from.point)
  const rise = Math.max(0, now - cue.at) / 440
  camera.position.copy(start).add(offset.set(-4.3, 2.8 + rise * 2.4, 5.4))
  camera.lookAt(start.x, start.y + 1.1 + rise * 5, start.z)
}
