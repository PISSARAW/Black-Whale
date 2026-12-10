import * as THREE from 'three'

export type AtlasVolume = readonly [
  minX: number,
  minY: number,
  minZ: number,
  maxX: number,
  maxY: number,
  maxZ: number,
]

// Keep the pieces inside one view of a diorama, dropping its pedestal and adjacent views.
// Building batches in Aiai, Soufrabi and Limeiro also need to be cropped per instance.
export function atlasSection(source: THREE.Group, volume: AtlasVolume) {
  const limits = new THREE.Box3(
    new THREE.Vector3(volume[0], volume[1], volume[2]),
    new THREE.Vector3(volume[3], volume[4], volume[5]),
  )
  const section = new THREE.Group()
  section.name = source.name
  const transform = new THREE.Matrix4()
  const bounds = new THREE.Box3()
  const color = new THREE.Color()

  for (const child of [...source.children]) {
    if (child instanceof THREE.InstancedMesh) {
      child.updateMatrix()
      child.geometry.computeBoundingBox()
      const batch = new THREE.InstancedMesh(child.geometry, child.material, child.count)
      let count = 0
      for (let index = 0; index < child.count; index++) {
        child.getMatrixAt(index, transform)
        transform.premultiply(child.matrix)
        bounds.copy(child.geometry.boundingBox!).applyMatrix4(transform)
        if (!limits.containsBox(bounds)) continue
        batch.setMatrixAt(count, transform)
        if (child.instanceColor) {
          child.getColorAt(index, color)
          batch.setColorAt(count, color)
        }
        count++
      }
      batch.count = count
      if (count) section.add(batch)
    } else if (
      (child instanceof THREE.Mesh || child instanceof THREE.Group) &&
      limits.containsBox(bounds.setFromObject(child))
    ) {
      section.add(child)
    }
  }
  return section
}

export function fitAtlasPiece(
  source: THREE.Object3D,
  size: [number, number, number],
  floor?: number,
) {
  const bounds = new THREE.Box3().setFromObject(source)
  if (bounds.isEmpty()) throw new Error(`Empty atlas geometry: ${source.name}`)
  const span = bounds.getSize(new THREE.Vector3())
  const center = bounds.getCenter(new THREE.Vector3())
  const group = new THREE.Group()
  group.name = source.name
  source.position.x -= center.x
  source.position.y -= floor ?? bounds.min.y
  source.position.z -= center.z
  group.scale.set(
    size[0] / Math.max(0.001, span.x),
    size[1] / Math.max(0.001, span.y),
    size[2] / Math.max(0.001, span.z),
  )
  group.add(source)
  return group
}

export function markAtlasModel(model: THREE.Object3D, ...entries: string[]) {
  model.userData.atlasEntries = entries
  return model
}
