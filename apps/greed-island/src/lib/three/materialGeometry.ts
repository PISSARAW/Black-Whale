import * as THREE from 'three'
import { cardGold, part } from './cardMesh'

export const ivory = 0xffecc8
export const iron = 0xa2bbc6
export const walnut = 0x784c35

export type XYZ = [number, number, number]

export function cuboid(
  root: THREE.Object3D,
  { at, size, color }: { at: XYZ; size: XYZ; color: number },
) {
  return part(root, new THREE.BoxGeometry(...size), { color, at })
}
export function oval(
  root: THREE.Object3D,
  { at, size, color }: { at: XYZ; size: XYZ; color: number },
) {
  const mesh = part(root, new THREE.SphereGeometry(1, 16, 10), { color, at })
  mesh.scale.set(...size)
  return mesh
}
export function rod(
  root: THREE.Object3D,
  { ends, radius, color }: { ends: [XYZ, XYZ]; radius: number; color: number },
) {
  const a = new THREE.Vector3(...ends[0])
  const b = new THREE.Vector3(...ends[1])
  const at = a.clone().lerp(b, 0.5).toArray()
  const mesh = part(root, new THREE.CylinderGeometry(radius, radius, a.distanceTo(b), 10), {
    color,
    at,
  })
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.sub(a).normalize())
  return mesh
}
export function loop(
  root: THREE.Object3D,
  { at, radius, color }: { at: XYZ; radius: number; color: number },
) {
  return part(root, new THREE.TorusGeometry(radius, radius * 0.075, 7, 28), { color, at })
}
export function faceted(
  root: THREE.Object3D,
  { at, size, color = cardGold }: { at: XYZ; size: number; color?: number },
) {
  return part(root, new THREE.OctahedronGeometry(size), { color, at })
}
