import * as THREE from 'three'
import type { addInvitationActor } from './openingInvitationStreet'

type Actor = ReturnType<typeof addInvitationActor>
export type TroupeActor = 'kuroro' | 'uvo' | 'franklin' | 'nobunaga' | 'paku' | 'salassa' |
  'sheera' | 'machi' | 'phinks' | 'feitan' | 'sharl'
export type Troupe = Record<TroupeActor, Actor>
const { smoothstep } = THREE.MathUtils

export function portrait(camera: THREE.PerspectiveCamera, actor: Actor, view: {
  x: number; z: number; lens?: number; height?: number
}) {
  const centre = actor.cast.rig.head.getWorldPosition(new THREE.Vector3())
  camera.position.copy(centre).add(new THREE.Vector3(view.x, view.height ?? .20, view.z))
  camera.lookAt(centre.x, centre.y - .16, centre.z)
  return view.lens ?? 49
}

export function beginningsCamera(camera: THREE.PerspectiveCamera, stage: Troupe, t: number) {
  if (t < 2.45) {
    const glide = smoothstep(t, 0, 2.45)
    camera.position.set(.13 + .43 * glide, 3.28 - .43 * glide, 3.16 - .91 * glide)
    camera.lookAt(-.39, 3.15, -12.4)
    return 32
  }
  if (t < 5.02) return portrait(camera, stage.uvo, { x: .41, z: 1.91, height: -.22, lens: 52 })
  if (t < 6.85) return portrait(camera, stage.kuroro, { x: -.26, z: 1.72, height: -.12, lens: 51 })
  if (t < 8) {
    camera.position.set(-5.82, 2.47, -11.63)
    camera.lookAt(.88, 2.58, 2.43)
    return 27
  }
  if (t < 25.69) {
    // Follow the work around the table while the children play off one another.
    const drift = smoothstep(t, 8, 25.69)
    camera.position.set(-2.57 + 3.06 * drift, 1.48 + .19 * drift, 2.92 + .55 * drift)
    camera.lookAt(-.58 + 1.00 * drift, 1.02, -.68)
    return 32
  }
  if (t < 36.22) {
    const drift = smoothstep(t, 25.69, 36.22)
    camera.position.set(-1.83 + .71 * drift, 1.34 + .17 * drift, -2.96 + .46 * drift)
    camera.lookAt(.27, 1.06, -.06)
    return 30
  }
  if (t < 46.99) {
    const drift = smoothstep(t, 36.22, 46.99)
    camera.position.set(.66 - .29 * drift, 1.45 + .07 * drift, -3.27 - .33 * drift)
    camera.lookAt(.46 - .24 * drift, 1.04, .02)
    return 31
  }
  const drift = smoothstep(t, 46.99, 50)
  camera.position.set(1.13 - .44 * drift, 2.1 + .21 * drift, 3.24 + .38 * drift)
  camera.lookAt(.02, 1.15, -.26)
  return 29
}
