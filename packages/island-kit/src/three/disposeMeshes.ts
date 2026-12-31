import * as THREE from 'three'

export function disposeMeshes(root: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const skeletons = new Set<THREE.Skeleton>()
  root.traverse((object) => {
    if (!(
      object instanceof THREE.Mesh ||
      object instanceof THREE.Line ||
      object instanceof THREE.Points
    ))
      return
    if (!object.geometry.userData.sharedHuman) geometries.add(object.geometry)
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material)
    }
    if (object instanceof THREE.InstancedMesh) object.dispose()
    if (object instanceof THREE.SkinnedMesh) skeletons.add(object.skeleton)
  })
  for (const geometry of geometries) geometry.dispose()
  for (const material of materials) {
    if (material instanceof THREE.MeshBasicMaterial) material.map?.dispose()
    material.dispose()
  }
  for (const skeleton of skeletons) skeleton.dispose()
}
