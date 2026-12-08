import * as THREE from 'three'
import type { addInvitationActor } from './openingInvitationStreet'

type Actor = ReturnType<typeof addInvitationActor>
export type AfterCast = Record<
  | 'kuroro'
  | 'uvo'
  | 'salassa'
  | 'paku'
  | 'sheera'
  | 'franklin'
  | 'nobunaga'
  | 'phinks'
  | 'feitan'
  | 'machi'
  | 'sharl',
  Actor
>
const { smoothstep } = THREE.MathUtils

function portrait(
  camera: THREE.PerspectiveCamera,
  actor: Actor,
  { view, lens }: { view: [number, number, number]; lens: number },
) {
  const head = actor.cast.rig.head.getWorldPosition(new THREE.Vector3())
  camera.position.copy(head).add(new THREE.Vector3(...view))
  camera.lookAt(head.x, head.y - 0.16, head.z)
  return lens
}

export function afterScreeningCamera(camera: THREE.PerspectiveCamera, a: AfterCast, t: number) {
  if (t < 1.58) {
    camera.position.set(-5.43, 2.71, 3.48)
    camera.lookAt(-0.9, 1.44, -3.27)
    return 32
  }
  if (t < 6.62) {
    const drift = smoothstep(t, 1.58, 6.62)
    const at = a.kuroro.cast.model.root.position
    camera.position.set(-2.51 + 0.64 * drift, 1.91 + 0.14 * drift, at.z + 3.24)
    camera.lookAt(-2.45 + 0.22 * drift, 1.15, at.z + 0.07)
    return 32
  }
  if (t < 8.29) return portrait(camera, a.kuroro, { view: [0.2, 0.14, 1.6], lens: 53 })
  if (t < 11.02) {
    const creep = smoothstep(t, 8.29, 11.02)
    camera.position.set(-3.23 + 0.2 * creep, 1.77, 2.16 - 0.1 * creep)
    camera.lookAt(1.91, 1.1, 0.09)
    return 36
  }
  if (t < 14.72) {
    camera.position.set(-2.39, 1.74, 3.18)
    camera.lookAt(-1.64, 1.2, 0.52)
    return 40
  }
  if (t < 17.76) {
    camera.position.set(-1.58, 1.93, 3.35)
    camera.lookAt(0.35, 1.12, 0.43)
    return 33
  }
  if (t < 20.25) {
    return portrait(camera, a.uvo, { view: [-1.17, 0.02, 1.5], lens: 47 })
  }
  if (t < 22.54) {
    const slide = smoothstep(t, 20.25, 22.54)
    camera.position.set(-0.63 + 0.27 * slide, 1.51 - 0.05 * slide, 2.53)
    camera.lookAt(0.32, 1.13, 0.8)
    return 43
  }
  if (t < 25.98) {
    camera.position.set(0.03, 1.56, 2.73)
    camera.lookAt(0.87, 1.12, 0.51)
    return 38
  }
  if (t < 29.16) return portrait(camera, a.uvo, { view: [-0.88, 0.04, 1.58], lens: 53 })
  if (t < 31.79) return portrait(camera, a.kuroro, { view: [0.55, 0.08, 1.53], lens: 49 })
  if (t < 34.67) return portrait(camera, a.uvo, { view: [-1.0, 0.05, 1.43], lens: 51 })
  if (t < 37.29) {
    camera.position.set(2.92, 1.7, 2.9)
    camera.lookAt(2.57, 1.24, -0.35)
    return 43
  }
  if (t < 38.7) return portrait(camera, a.phinks, { view: [0.38, 0.04, 1.75], lens: 49 })
  if (t < 40.36) return portrait(camera, a.sharl, { view: [1.32, 0.03, 1.53], lens: 48 })
  if (t < 42.2) return portrait(camera, a.franklin, { view: [1.71, 0.12, 1.97], lens: 53 })
  if (t < 43.78) return portrait(camera, a.machi, { view: [-1.12, 0.17, 3.25], lens: 67 })
  if (t < 45.38) return portrait(camera, a.uvo, { view: [-0.77, 0.05, 1.58], lens: 49 })
  if (t < 46.74) {
    const settle = smoothstep(t, 45.38, 46.74)
    camera.position.set(1.3 - 0.1 * settle, 1.33, 1.4 - 0.13 * settle)
    camera.lookAt(1.15, 1.17, 0.29)
    return 49
  }
  const rise = smoothstep(t, 46.74, 50)
  const angle = 0.047 - 0.45 * rise
  const radius = 0.98 + 4.25 * rise
  const centre = 1.15 - 0.92 * rise
  camera.position.set(
    centre + Math.sin(angle) * radius,
    1.33 + 0.91 * rise,
    0.29 + Math.cos(angle) * radius,
  )
  camera.lookAt(centre, 1.17 - 0.17 * rise, 0.29 - 0.05 * rise)
  return 49 - 17 * rise
}
