import type { PerspectiveCamera } from 'three'
import { ease } from './tour-v4-rig'
import { relayCamera } from './tour-v7-relay'

export function relayCloseup(camera: PerspectiveCamera, phase: number) {
  const time = phase * (68 / 24)
  if (time < 1.124 || time >= 1.999) {
    relayCamera(camera, phase)
    return
  }
  const follow = ease(time, 1.53, 1.99)
  camera.clearViewOffset()
  camera.position.set(-0.67 + 0.24 * follow, 1.43, 2.07)
  camera.lookAt(-0.21 + 0.17 * follow, 1.18 - 0.06 * follow, 0.97)
  camera.fov = 28
  camera.updateProjectionMatrix()
}
