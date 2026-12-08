import * as THREE from 'three'
import { box } from './openingSet'

const { smoothstep } = THREE.MathUtils

export const walkIn = 9.24
export const yellowWide = 14.89
export const yellowClose = 16.30

export function prepareProjectionPassage(room: THREE.Scene) {
  const passage = new THREE.Group()
  passage.name = 'projection-side-passage'
  passage.add(
    box([13.5, 2.40, 0.13], [0, 4.224, 14.32], 0x9a775e),
    box([13.5, 2.40, 0.13], [0, 4.224, 12.39], 0x85694d),
    box([13.5, 0.10, 1.94], [0, 5.44, 13.36], 0x614d43),
    box([13.5, 0.08, 1.95], [0, 2.98, 13.36], 0x806650),
    box([0.58, 0.045, 0.50], [-0.08, 4.00, 13.87], 0x583f30),
    box([0.50, 0.15, 0.34], [-0.08, 4.10, 13.88], 0x404449),
    box([0.24, 0.06, 0.012], [-0.11, 4.11, 13.704], 0x17181a),
  )
  for (const x of [-5.7, -4.05, -2.40, -0.75, 0.90, 2.55, 4.20, 5.85]) {
    for (const z of [12.49, 14.21]) {
      passage.add(box([0.16, 2.40, 0.12], [x, 4.22, z], 0x563e31))
      passage.add(box([1.54, 0.045, 0.085], [x + 0.83, 4.04, z], 0x5c4232))
    }
    const lamp = new THREE.PointLight(0xffd49f, 6.4, 3.2, 1.45)
    lamp.position.set(x, 5.22, 13.31)
    passage.add(lamp, box([0.22, 0.048, 0.38], [x, 5.34, 13.31], 0xa78662))
  }
  room.add(passage)
  return passage
}

export function projectFromGallery(camera: THREE.PerspectiveCamera, t: number) {
  const glide = smoothstep(t, yellowWide, yellowClose)
  camera.position.set(-1.48 + 0.06 * glide, 7.22 - 0.06 * glide, 15.65 - 0.16 * glide)
  camera.lookAt(-0.72, 4.02, -11.94)
  return 40
}
