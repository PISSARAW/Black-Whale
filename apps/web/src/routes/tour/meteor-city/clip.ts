import * as THREE from 'three'
import type { Rect } from './walking'
export function clip(model: THREE.Group, [left, right, north, south]: Rect) {
  const planes = [
    new THREE.Plane(new THREE.Vector3(1, 0, 0), -left),
    new THREE.Plane(new THREE.Vector3(-1, 0, 0), right),
    new THREE.Plane(new THREE.Vector3(0, 0, 1), -north),
    new THREE.Plane(new THREE.Vector3(0, 0, -1), south),
  ]
  model.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return
    for (const material of Array.isArray(o.material) ? o.material : [o.material]) {
      material.clippingPlanes = planes
      material.clipShadows = true
    }
  })
}
