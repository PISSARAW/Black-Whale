import type * as THREE from 'three'
import { cameraClearance } from './cameraClearance'
import type { Vec2, WallSegment } from '@black-whale/scene-kit/tour/types'

const SPRINT_FOV = 4
const FOV_EASE = 0.25

interface FovFrame {
  base: number
  sprint: number
  enabled: boolean
  delta: number
}

export class TourCameraFov {
  private lift = 0

  constructor(private readonly camera: THREE.PerspectiveCamera) {}

  /** Smoothstep keeps the lens steady at both ends of the sprint range. */
  update({ base, sprint, enabled, delta }: FovFrame): void {
    const target = sprint * sprint * (3 - 2 * sprint) * SPRINT_FOV
    const blend = -Math.expm1(-Math.max(0, delta) / FOV_EASE)
    this.lift = enabled ? this.lift + (target - this.lift) * blend : 0
    if (enabled && Math.abs(target - this.lift) < 1e-4) this.lift = target
    if (this.camera.fov === base + this.lift) return
    this.camera.fov = base + this.lift
    this.camera.updateProjectionMatrix()
  }
}

interface CameraPlacement {
  camera: THREE.PerspectiveCamera
  at: Vec2
  eye: number
  yaw: number
  pitch: number
  roll: number
  pullback: number
  impulse?: Vec2
}

export type ThirdPersonFrame = CameraPlacement & { thirdPerson: ThirdPersonCamera; ground: number }

export interface ThirdPersonCamera {
  target: Vec2
  distance: number
  shoulder: number
  walls?: readonly WallSegment[]
  lockOn?: boolean
  compose?: (frame: ThirdPersonFrame) => void
}

/** Keeps authored and combat eye offsets inside the same camera placement seam. */
export function placeTourCamera(options: CameraPlacement): void {
  const { camera, at, eye, yaw, pitch, roll, pullback, impulse = [0, 0] } = options
  camera.position.set(at[0] + Math.sin(yaw) * pullback, eye, at[1] + Math.cos(yaw) * pullback)
  camera.rotation.set(0, 0, 0)
  camera.rotateY(yaw + impulse[0])
  camera.rotateX(pitch + impulse[1])
  camera.rotateZ(roll)
}

/** Places a shoulder camera behind the walked body while keeping the reticle on its target. */
export function placeThirdPersonCamera(options: ThirdPersonFrame): void {
  const { camera, at, eye, yaw, pitch, roll, impulse = [0, 0], thirdPerson, ground } = options
  if (thirdPerson.compose && thirdPerson.lockOn) return thirdPerson.compose(options)
  const distance = thirdPerson.distance * Math.max(1, 1.15 / camera.aspect)
  const offset: Vec2 = [
    Math.sin(yaw) * distance + Math.cos(yaw) * thirdPerson.shoulder,
    Math.cos(yaw) * distance - Math.sin(yaw) * thirdPerson.shoulder,
  ]
  const scale = cameraClearance(at, offset, thirdPerson.walls ?? [])
  camera.position.set(at[0] + offset[0] * scale, eye + 0.18, at[1] + offset[1] * scale)
  camera.up.set(0, 1, 0)
  if (thirdPerson.lockOn === false) camera.rotation.set(0, yaw, 0)
  else camera.lookAt(thirdPerson.target[0], ground + 1.05, thirdPerson.target[1])
  camera.rotateX((thirdPerson.lockOn === false ? pitch : 0) + impulse[1])
  camera.rotateY(impulse[0])
  camera.rotateZ(roll)
}

/** Heading used by the walk and by Arena attacks while a target is locked. */
export function thirdPersonHeading(at: Vec2, target: Vec2): number {
  return Math.atan2(at[0] - target[0], at[1] - target[1])
}
