import * as THREE from 'three'
import type { Mouth, Performer } from '../cast'
import { arc } from '../passage'

export const v = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z)
export const head = (who: Performer) => who.head.localToWorld(v(0, -.052, .052))

export function frame(camera: THREE.PerspectiveCamera, lens: {
  at: THREE.Vector3; aim: THREE.Vector3; fov: number
}) {
  camera.up.set(0, 1, 0)
  camera.position.copy(lens.at)
  camera.lookAt(lens.aim)
  camera.fov = lens.fov
  camera.updateProjectionMatrix()
}

export function speech(t: number, intervals: readonly (readonly [number, number])[]): Mouth {
  const opening = intervals.reduce((best, [start, end]) => Math.max(best,
    arc(t, [start, start + .081, end - .085, end])), 0)
  const lips = .22 + .42 * Math.sin(t * 34.3)**2 + .25 * Math.sin(t * 19.6 + .67)**2
  return [opening * lips, 1 + .19 * opening * Math.sin(t * 24.1)]
}
