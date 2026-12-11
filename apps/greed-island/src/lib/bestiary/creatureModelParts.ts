import * as THREE from 'three'
import { cardGold, part } from '../three/cardMesh'
import { ivory, oval, type XYZ } from '../three/materialGeometry'

export const charcoal = 0x242734
export const parchment = 0xefdbaf
export const teal = 0x5cae99

export function egg(
  root: THREE.Object3D,
  { at, size, color, name = '' }: { at: XYZ; size: XYZ; color: number; name?: string },
) {
  const mesh = oval(root, { at, size, color })
  mesh.name = name
  return mesh
}

export function spike(
  root: THREE.Object3D,
  { at, radius, height, color }: { at: XYZ; radius: number; height: number; color: number },
) {
  return part(root, new THREE.ConeGeometry(radius, height, 7), { at, color })
}

export function joint(root: THREE.Object3D, name: string, at: XYZ = [0, 0, 0]) {
  const group = new THREE.Group()
  group.name = name
  group.position.set(...at)
  root.add(group)
  return group
}

export const sides = [-1, 1] as const

export function sideName(side: (typeof sides)[number]) {
  return side < 0 ? 'left' : 'right'
}

// Anchor meshes authored in the parent coordinate system without changing their rest pose.
export function anchor(group: THREE.Group, at: XYZ) {
  group.position.set(...at)
  for (const child of group.children) child.position.sub(group.position)
}

export function eye(
  root: THREE.Object3D,
  { at, size, iris = cardGold }: { at: XYZ; size: number; iris?: number },
) {
  const socket = joint(root, 'eye', at)
  egg(socket, {
    at: [0, 0, 0],
    size: [size, size * 0.77, size * 0.39],
    color: ivory,
  })
  egg(socket, {
    at: [0, 0, size * 0.37],
    size: [size * 0.53, size * 0.57, size * 0.16],
    color: iris,
  })
  egg(socket, {
    at: [0, 0, size * 0.51],
    size: [size * 0.22, size * 0.34, size * 0.12],
    color: charcoal,
  })
}
