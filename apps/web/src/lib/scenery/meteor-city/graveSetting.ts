import * as THREE from 'three'
import { buildMourningFlowers } from './cast/ensembleSupporting'

export const grave = new THREE.Vector3(2.56, 0.05, -0.13)

// Shared with the film's three-year promise sequence.
export function positionTree(tree: THREE.Object3D) {
  tree.position.set(3.77, 0.023, -0.9)
  tree.scale.setScalar(1.13)
}

export function burialOfferings() {
  const mound = new THREE.Mesh(
    new THREE.SphereGeometry(1, 25, 12),
    new THREE.MeshStandardMaterial({ color: 0x555044, roughness: 1.0 }),
  )
  mound.position.set(grave.x, 0.048, 0.43)
  mound.scale.set(0.51, 0.104, 0.9)
  mound.name = 'salassa-mound'
  const flowers = [
    [0.13, 0.31],
    [-0.1, 0.45],
    [0.22, 0.58],
  ].map(([dx, dz], index) => {
    const bunch = buildMourningFlowers()
    bunch.rotation.set(1.36, 0.35 * index, -0.23 * index)
    bunch.position.set(grave.x + dx, 0.176, grave.z + dz)
    bunch.scale.setScalar(1.12)
    return bunch
  })
  return { mound, flowers }
}
