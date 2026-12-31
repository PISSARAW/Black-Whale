import * as THREE from 'three'
import { box } from '@black-whale/island-kit/three/props'
import type { Node } from '../../sectorAtlas'

export type Ground = { x: number; z: number }
type Dimensions = [width: number, height: number, depth: number]
type Barrier = Ground & { width: number; depth: number }
type Prop = {
  color: string
  size: Dimensions
  at: [x: number, y: number, z: number]
  blocks?: boolean
}
export type Space = ReturnType<typeof sectorSpace>

export const sectorRadius = 28
export const nodePoint = (node: Node): Ground => ({
  x: (node[1] - 50) * 0.52,
  z: (node[2] - 50) * 0.52,
})

export function sectorSpace() {
  const root = new THREE.Group()
  const barriers: Barrier[] = []
  const materials = new Map<string, THREE.MeshStandardMaterial>()

  function surface(color: string) {
    const cached = materials.get(color)
    if (cached) return cached
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.88, flatShading: true })
    materials.set(color, material)
    return material
  }

  function prop({ color, size, at, blocks }: Prop) {
    const mesh = box(size, surface(color), at)
    mesh.castShadow = false
    root.add(mesh)
    if (blocks) barriers.push({ x: at[0], z: at[2], width: size[0], depth: size[2] })
    return mesh
  }

  function free(point: Ground) {
    if (Math.max(Math.abs(point.x), Math.abs(point.z)) > sectorRadius - 0.5) return false
    return !barriers.some(
      ({ x, z, width, depth }) =>
        Math.abs(point.x - x) < width / 2 + 0.26 && Math.abs(point.z - z) < depth / 2 + 0.26,
    )
  }

  function approach(target: Ground) {
    for (const gap of [2.9, 3.8, 5.2, 6.8, 8.5]) {
      for (const angle of [0, Math.PI / 3, -Math.PI / 3, Math.PI / 2, -Math.PI / 2, Math.PI]) {
        const point = { x: target.x + Math.sin(angle) * gap, z: target.z + Math.cos(angle) * gap }
        if (free(point)) return point
      }
    }
    return { x: 0, z: 0 }
  }

  return { root, barriers, prop, surface, free, approach }
}

export function paintSurface(space: Space, polygon: THREE.Shape, tint: string) {
  const mesh = new THREE.Mesh(new THREE.ShapeGeometry(polygon, 13), space.surface(tint))
  mesh.rotation.x = Math.PI / 2
  mesh.material.side = THREE.DoubleSide
  space.root.add(mesh)
  return mesh
}
