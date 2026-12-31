import * as THREE from 'three'
import type { CastModel } from '../../../src/lib/scenery/meteor-city/cast/castModel'
import type { prepareSalassaIntervention } from './openingSalassaIntervenes'

const { smoothstep } = THREE.MathUtils
export const churchCut = 2.92
const gateCut = 5.85
const welcomeCut = 7.72
const handCut = 14.15
const uvoReveal = 15.12
const threatCut = 16.36
export const friendsArrival = 17.83
const friendsClose = 18.53
export const hallCut = 7.24

interface CourtCast {
  kuroro: { cast: CastModel }
  uvo: { cast: CastModel }
}

export function courtyardCamera(camera: THREE.PerspectiveCamera, court: CourtCast, t: number) {
  if (t < gateCut) {
    const glide = smoothstep(t, churchCut, gateCut)
    camera.position.set(-2.51 + 0.61 * glide, 7.2 - 0.18 * glide, 26.6 - 0.56 * glide)
    camera.lookAt(0, 3.78, -13.1)
    return 35
  }
  if (t < welcomeCut) {
    const glide = smoothstep(t, gateCut, welcomeCut)
    camera.position.set(-0.71 + 0.13 * glide, 4.7 - 0.47 * glide, 12.35 - 0.41 * glide)
    camera.lookAt(0, 2.65 - 0.22 * glide, 1.86)
    return 31
  }
  if (t < 10.52) {
    const lean = smoothstep(t, welcomeCut, 10.52)
    camera.position.set(-3.64 + 0.11 * lean, 2.05 - 0.17 * lean, 3.87 - 0.17 * lean)
    camera.lookAt(-1.31 + 0.1 * lean, 1.03 - 0.04 * lean, 0.74)
    return 34
  }
  if (t < 13.54) {
    const glide = smoothstep(t, 10.52, 13.54)
    camera.position.set(-2.19 + 0.15 * glide, 2.03 + 0.08 * glide, 1.87 - 0.16 * glide)
    camera.lookAt(-0.77 + 0.05 * glide, 0.87 + 0.018 * glide, 0.2)
    return 39
  }
  if (t < handCut) {
    camera.position.set(-1.09, 1.54, 2.04)
    camera.lookAt(-0.59, 1.16, -0.51)
    return 36
  }
  if (t < uvoReveal) {
    const shoulder = court.kuroro.cast.rig.arms[1].getWorldPosition(new THREE.Vector3())
    camera.position.copy(shoulder).add(new THREE.Vector3(0.59, 0.075, 0.71))
    camera.lookAt(shoulder.x - 0.074, shoulder.y + 0.081, shoulder.z)
    return 66
  }
  if (t < threatCut) {
    camera.position.set(-2.01, 1.37, 1.49)
    camera.lookAt(-0.6, 1.14, -0.37)
    return 36
  }
  if (t < friendsArrival) {
    const head = court.uvo.cast.rig.head.getWorldPosition(new THREE.Vector3())
    const creep = smoothstep(t, threatCut, friendsArrival)
    camera.position
      .copy(head)
      .add(new THREE.Vector3(-0.72 + 0.08 * creep, -0.044, 1.25 - 0.13 * creep))
    camera.lookAt(head.x, head.y + 0.018, head.z)
    return 57
  }
  if (t < friendsClose) {
    camera.position.set(1.36, 5.82, -4.97)
    camera.lookAt(-0.54, 0.51, -0.32)
    return 35
  }
  const drift = smoothstep(t, friendsClose, 20)
  camera.position.set(-0.2 - 0.13 * drift, 1.27 + 0.03 * drift, 0.83 - 0.04 * drift)
  camera.lookAt(0.73, 1.13, -1.22)
  return 45
}

export function cookieCallCamera(
  camera: THREE.PerspectiveCamera,
  cast: Record<'lisores' | 'phinks', { cast: CastModel }>,
  t: number,
) {
  if (t < 9.94) {
    const head = cast.lisores.cast.rig.head.getWorldPosition(new THREE.Vector3())
    camera.position.copy(head).add(new THREE.Vector3(1.13, 0.035, 0.91))
    camera.lookAt(head.x + 0.03, head.y - 0.031, head.z)
    return 57
  }
  if (t < 10.5) {
    const head = cast.phinks.cast.rig.head.getWorldPosition(new THREE.Vector3())
    camera.position.copy(head).add(new THREE.Vector3(-0.31, 0.015, 1.04))
    camera.lookAt(head.x + 0.19, head.y - 0.082, head.z)
    return 41
  }
  if (t < 11.55) {
    const lift = smoothstep(t, 10.5, 11.55)
    camera.position.set(2.15 + 0.26 * lift, 1.45 + 0.17 * lift, 1.98 - 0.21 * lift)
    camera.lookAt(0.94, 1.11 + 0.18 * lift, -0.21)
    return 35
  }
  const pull = smoothstep(t, 11.55, 13.55)
  camera.position.set(1.21 - 0.25 * pull, 2.45 + 0.28 * pull, -2.54 - 0.34 * pull)
  camera.lookAt(0.82, 0.91, 1.56)
  return 29
}

export function outsideCamera(
  camera: THREE.PerspectiveCamera,
  t: number,
  yard: ReturnType<typeof prepareSalassaIntervention>,
) {
  if (t < 0.24) return yard.camera(camera, 300)
  const { paku, kuroro } = yard.actors
  if (t < 1.9) {
    camera.position.set(-0.49, 1.43, 1.58)
    camera.lookAt(-1.28, 1.18, 0.04)
    return 43
  }
  if (t >= 2.56 && t < 6.26) {
    const head = paku.cast.rig.head.getWorldPosition(new THREE.Vector3())
    const drift = smoothstep(t, 2.56, 6.26)
    camera.position
      .copy(head)
      .add(new THREE.Vector3(0.88 - 0.052 * drift, 0.035, 0.7 - 0.055 * drift))
    camera.lookAt(head.x + 0.035, head.y - 0.027, head.z)
    return 58
  }
  const head = kuroro.cast.rig.head.getWorldPosition(new THREE.Vector3())
  camera.position.copy(head).add(new THREE.Vector3(-0.44, 0.01, 0.84))
  camera.lookAt(head.x, head.y - 0.039, head.z)
  return 60
}
