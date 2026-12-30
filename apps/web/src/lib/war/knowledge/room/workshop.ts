import * as T from 'three'
import { contact } from './paint'
export type Point = [number, number, number]
type Coat = T.Material | string
export const brass = '#c79651',
  oak = '#80513a',
  trim = '#462922',
  ink = '#193033',
  cream = '#dfc494'
export class Workshop {
  root = new T.Group()
  private finishes = new Map<string, T.Material>()
  private cube = new T.BoxGeometry()
  private rod = new T.CylinderGeometry(0.5, 0.5, 1, 20)
  private orb = new T.SphereGeometry(0.5, 12, 8)
  private plane = new T.PlaneGeometry()
  private shade = new T.MeshBasicMaterial({
    map: contact(),
    transparent: true,
    opacity: 0.59,
    depthWrite: false,
  })
  private material(finish: Coat) {
    if (typeof finish !== 'string') return finish
    const known = this.finishes.get(finish)
    if (known) return known
    const mat = new T.MeshStandardMaterial({
      color: finish,
      roughness: finish === brass ? 0.4 : 0.79,
      metalness: finish === brass ? 0.32 : 0.03,
    })
    this.finishes.set(finish, mat)
    return mat
  }
  private shape(geometry: T.BufferGeometry, finish: Coat, item: { at: Point; size: Point }) {
    const mesh = new T.Mesh(geometry, this.material(finish))
    mesh.position.set(...item.at)
    mesh.scale.set(...item.size)
    mesh.receiveShadow = true
    mesh.castShadow = geometry !== this.plane
    this.root.add(mesh)
    return mesh
  }
  box(at: Point, size: Point, finish: Coat) {
    return this.shape(this.cube, finish, { at, size })
  }
  rodAt(at: Point, size: Point, finish: Coat) {
    return this.shape(this.rod, finish, { at, size })
  }
  ball(at: Point, size: Point, finish: Coat) {
    return this.shape(this.orb, finish, { at, size })
  }
  patch(at: Point, size: [number, number], finish: T.Material) {
    const m = this.shape(this.plane, finish, { at, size: [...size, 1] })
    m.rotation.x = -Math.PI * 0.5
    return m
  }
  shadow(x: number, z: number, size: [number, number]) {
    this.patch([x, 0.024, z], size, this.shade)
  }
  // Collapse repeated architectural mouldings, furniture and foliage once per set.
  batch() {
    const batches = new Map<string, T.Mesh[]>()
    for (const mesh of this.root.children) {
      if (!(mesh instanceof T.Mesh) || mesh.material.transparent) continue
      const key = mesh.geometry.uuid + mesh.material.uuid
      const list = batches.get(key) ?? []
      list.push(mesh)
      batches.set(key, list)
    }
    for (const list of batches.values()) {
      if (list.length < 3) continue
      const first = list[0]
      const batch = new T.InstancedMesh(first.geometry, first.material, list.length)
      list.forEach((mesh, i) => {
        mesh.updateMatrix()
        batch.setMatrixAt(i, mesh.matrix)
        mesh.removeFromParent()
      })
      batch.castShadow = first.castShadow
      batch.receiveShadow = true
      this.root.add(batch)
    }
  }
}
export function dispose(root: T.Object3D) {
  root.removeFromParent()
  const materials = new Set<T.Material>(),
    geos = new Set<T.BufferGeometry>()
  root.traverse((node) => {
    if (!(node instanceof T.Mesh)) return
    geos.add(node.geometry)
    materials.add(node.material)
    if (node instanceof T.InstancedMesh) node.dispose()
  })
  for (const g of geos) g.dispose()
  for (const mat of materials) {
    if ('map' in mat && mat.map instanceof T.Texture) mat.map.dispose()
    mat.dispose()
  }
}
