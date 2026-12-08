import * as THREE from 'three'
import type { addInvitationActor } from './openingInvitationStreet'

type Actor = ReturnType<typeof addInvitationActor>
export type AfterCast = Record<
  'kuroro' | 'uvo' | 'salassa' | 'paku' | 'sheera' | 'franklin' |
  'nobunaga' | 'phinks' | 'feitan' | 'machi' | 'sharl', Actor
>
const { smoothstep } = THREE.MathUtils

function portrait(camera: THREE.PerspectiveCamera, actor: Actor, { view, lens }: { view: [number, number, number]; lens: number }) {
  const head = actor.cast.rig.head.getWorldPosition(new THREE.Vector3())
  camera.position.copy(head).add(new THREE.Vector3(...view))
  camera.lookAt(head.x, head.y - .16, head.z)
  return lens
}

export function afterScreeningCamera(camera: THREE.PerspectiveCamera, a: AfterCast, t: number) {
  if (t < 1.58) {
    camera.position.set(-5.43, 2.71, 3.48)
    camera.lookAt(-.90, 1.44, -3.27)
    return 32
  }
  if (t < 6.62) {
    const drift = smoothstep(t, 1.58, 6.62)
    const at = a.kuroro.cast.model.root.position
    camera.position.set(-2.51 + .64 * drift, 1.91 + .14 * drift, at.z + 3.24)
    camera.lookAt(-2.45 + .22 * drift, 1.15, at.z + .07)
    return 32
  }
  if (t < 8.29) return portrait(camera, a.kuroro, { view: [.20, .14, 1.60], lens: 53 })
  if (t < 11.02) {
    const creep = smoothstep(t, 8.29, 11.02)
    camera.position.set(-3.23 + .20 * creep, 1.77, 2.16 - .1 * creep)
    camera.lookAt(1.91, 1.10, .09)
    return 36
  }
  if (t < 14.72) {
    camera.position.set(-2.39, 1.74, 3.18)
    camera.lookAt(-1.64, 1.20, .52)
    return 40
  }
  if (t < 17.76) {
    camera.position.set(-1.58, 1.93, 3.35)
    camera.lookAt(.35, 1.12, .43)
    return 33
  }
  if (t < 20.25) {
    return portrait(camera, a.uvo, { view: [-1.17, .02, 1.50], lens: 47 })
  }
  if (t < 22.54) {
    const slide = smoothstep(t, 20.25, 22.54)
    camera.position.set(-.63 + .27 * slide, 1.51 - .05 * slide, 2.53)
    camera.lookAt(.32, 1.13, .80)
    return 43
  }
  if (t < 25.98) {
    camera.position.set(.03, 1.56, 2.73)
    camera.lookAt(.87, 1.12, .51)
    return 38
  }
  if (t < 29.16) return portrait(camera, a.uvo, { view: [-.88, .04, 1.58], lens: 53 })
  if (t < 31.79) return portrait(camera, a.kuroro, { view: [.55, .08, 1.53], lens: 49 })
  if (t < 34.67) return portrait(camera, a.uvo, { view: [-1.0, .05, 1.43], lens: 51 })
  if (t < 37.29) {
    camera.position.set(2.92, 1.70, 2.90)
    camera.lookAt(2.57, 1.24, -.35)
    return 43
  }
  if (t < 38.70) return portrait(camera, a.phinks, { view: [.38, .04, 1.75], lens: 49 })
  if (t < 40.36) return portrait(camera, a.sharl, { view: [1.32, .03, 1.53], lens: 48 })
  if (t < 42.20) return portrait(camera, a.franklin, { view: [1.71, .12, 1.97], lens: 53 })
  if (t < 43.78) return portrait(camera, a.machi, { view: [-1.12, .17, 3.25], lens: 67 })
  if (t < 45.38) return portrait(camera, a.uvo, { view: [-.77, .05, 1.58], lens: 49 })
  if (t < 46.74) {
    const settle = smoothstep(t, 45.38, 46.74)
    camera.position.set(1.30 - .10 * settle, 1.33, 1.40 - .13 * settle)
    camera.lookAt(1.15, 1.17, .29)
    return 49
  }
  const rise = smoothstep(t, 46.74, 50)
  const angle = .047 - .45 * rise
  const radius = .98 + 4.25 * rise
  const centre = 1.15 - .92 * rise
  camera.position.set(centre + Math.sin(angle) * radius, 1.33 + .91 * rise, .29 + Math.cos(angle) * radius)
  camera.lookAt(centre, 1.17 - .17 * rise, .29 - .05 * rise)
  return 49 - 17 * rise
}
