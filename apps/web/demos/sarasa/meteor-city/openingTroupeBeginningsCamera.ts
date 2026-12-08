import * as THREE from 'three'
import type { addInvitationActor } from './openingInvitationStreet'

type Actor = ReturnType<typeof addInvitationActor>
export type TroupeActor =
  | 'kuroro'
  | 'uvo'
  | 'franklin'
  | 'nobunaga'
  | 'paku'
  | 'salassa'
  | 'sheera'
  | 'machi'
  | 'phinks'
  | 'feitan'
  | 'sharl'
export type Troupe = Record<TroupeActor, Actor>
const { smoothstep } = THREE.MathUtils

export function portrait(
  camera: THREE.PerspectiveCamera,
  actor: Actor,
  view: {
    x: number
    z: number
    lens?: number
    height?: number
  },
) {
  const centre = actor.cast.rig.head.getWorldPosition(new THREE.Vector3())
  camera.position.copy(centre).add(new THREE.Vector3(view.x, view.height ?? 0.2, view.z))
  camera.lookAt(centre.x, centre.y - 0.16, centre.z)
  return view.lens ?? 49
}

export function beginningsCamera(camera: THREE.PerspectiveCamera, stage: Troupe, t: number) {
  if (t < 2.45) {
    const glide = smoothstep(t, 0, 2.45)
    camera.position.set(0.13 + 0.43 * glide, 3.28 - 0.43 * glide, 3.16 - 0.91 * glide)
    camera.lookAt(-0.39, 3.15, -12.4)
    return 32
  }
  if (t < 5.02) return portrait(camera, stage.uvo, { x: 0.41, z: 1.91, height: -0.22, lens: 52 })
  if (t < 6.85)
    return portrait(camera, stage.kuroro, { x: -0.26, z: 1.72, height: -0.12, lens: 51 })
  if (t < 8) {
    camera.position.set(-5.82, 2.47, -11.63)
    camera.lookAt(0.88, 2.58, 2.43)
    return 27
  }
  if (t < 25.69) {
    // Follow the work around the table while the children play off one another.
    const drift = smoothstep(t, 8, 25.69)
    camera.position.set(-2.57 + 3.06 * drift, 1.48 + 0.19 * drift, 2.92 + 0.55 * drift)
    camera.lookAt(-0.58 + 1.0 * drift, 1.02, -0.68)
    return 32
  }
  if (t < 36.22) {
    const drift = smoothstep(t, 25.69, 36.22)
    camera.position.set(-1.83 + 0.71 * drift, 1.34 + 0.17 * drift, -2.96 + 0.46 * drift)
    camera.lookAt(0.27, 1.06, -0.06)
    return 30
  }
  if (t < 46.99) {
    const drift = smoothstep(t, 36.22, 46.99)
    camera.position.set(0.66 - 0.29 * drift, 1.45 + 0.07 * drift, -3.27 - 0.33 * drift)
    camera.lookAt(0.46 - 0.24 * drift, 1.04, 0.02)
    return 31
  }
  const drift = smoothstep(t, 46.99, 50)
  camera.position.set(1.13 - 0.44 * drift, 2.1 + 0.21 * drift, 3.24 + 0.38 * drift)
  camera.lookAt(0.02, 1.15, -0.26)
  return 29
}
