import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export function batchOuterCity(root: THREE.Group) {
  const groups = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>()
  for (const mesh of root.children) {
    if (!(mesh instanceof THREE.Mesh) || Array.isArray(mesh.material)) continue
    const tile = Math.floor(mesh.position.x / 48) + ':' + Math.floor(mesh.position.z / 60)
    const format = Object.keys(mesh.geometry.attributes).sort().join(',')
    const key = [
      tile,
      mesh.material.id,
      mesh.castShadow,
      mesh.receiveShadow,
      Boolean(mesh.geometry.index),
      format,
    ].join(':')
    const group = groups.get(key) ?? []
    group.push(mesh)
    groups.set(key, group)
  }
  for (const meshes of groups.values()) combineOuterMeshes(root, meshes)
}

function combineOuterMeshes(
  root: THREE.Group,
  meshes: THREE.Mesh<THREE.BufferGeometry, THREE.Material>[],
) {
  if (meshes.length < 2) return
  for (const mesh of meshes) {
    mesh.updateMatrix()
    mesh.geometry.applyMatrix4(mesh.matrix)
  }
  const geometry = mergeGeometries(meshes.map((mesh) => mesh.geometry))
  if (!geometry) {
    for (const mesh of meshes) mesh.geometry.applyMatrix4(mesh.matrix.clone().invert())
    return
  }
  const first = meshes[0]
  const mesh = new THREE.Mesh(geometry, first.material)
  mesh.castShadow = first.castShadow
  mesh.receiveShadow = first.receiveShadow
  root.add(mesh)
  for (const original of meshes) {
    original.removeFromParent()
    original.geometry.dispose()
  }
}
