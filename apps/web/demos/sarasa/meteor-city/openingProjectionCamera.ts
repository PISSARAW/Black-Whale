import * as THREE from 'three'
import { hallCut } from './openingScreeningCamera'

const { smoothstep } = THREE.MathUtils

export function hallCamera(camera: THREE.PerspectiveCamera, t: number) {
  if (t < 11.61) {
    const glide = smoothstep(t, hallCut, 11.61)
    camera.position.set(-5.05 + 1.27 * glide, 2.46 - 0.6 * glide, -8.88 + 3.06 * glide)
    camera.lookAt(-0.28 - 3.12 * glide, 2.18 - 0.72 * glide, 1.98 - 4.17 * glide)
    return 40
  }
  if (t < 13.42) {
    const push = smoothstep(t, 11.61, 13.42)
    camera.position.set(0.58 - 0.12 * push, 4.55 - 0.06 * push, 10.77 + 0.22 * push)
    camera.lookAt(0.58, 4.38, 13.53)
    return 31
  }
  if (t < 16.31) {
    const throughLight = smoothstep(t, 13.42, 16.31)
    camera.position.set(
      -1.86 + 1.5 * throughLight,
      5.19 - 0.96 * throughLight,
      13.88 - 6.71 * throughLight,
    )
    camera.lookAt(
      -0.32 + 0.37 * throughLight,
      3.97 - 0.12 * throughLight,
      -6.07 - 6.52 * throughLight,
    )
    return 35
  }
  if (t < 17.34) {
    camera.position.set(0, 4.2, -6.9)
    camera.lookAt(0, 4.2, -13.59)
    return 32
  }
  if (t < 18.42) {
    camera.position.set(-1.09, 1.59, -8.13)
    camera.lookAt(-1.37, 1.19, -4.57)
    return 42
  }
  if (t < 19.06) {
    camera.position.set(0.01, 4.82, -12.98)
    camera.lookAt(0.01, 4.82, -13.59)
    return 29
  }
  const creep = smoothstep(t, 19.06, 20)
  camera.position.set(0.18 + 0.33 * creep, 2.62 - 0.59 * creep, 1.0 - 4.05 * creep)
  camera.lookAt(0.03, 3.6 + 0.03 * creep, -12.98)
  return 36
}
