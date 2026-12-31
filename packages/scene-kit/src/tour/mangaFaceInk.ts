import type { BufferGeometry, Group, Mesh } from 'three'
import type { HumanHeadBuild } from './humanHead'

/** Lay flat cheek and chin strokes against the skull while building their shared buffer. */
export function projectFaceInk({ THREE }: HumanHeadBuild, head: Group, strokes: BufferGeometry) {
  const skin = head.getObjectByName('manga-face')!.children[1] as Mesh
  const surface = new THREE.Mesh(skin.geometry, skin.material)
  const ray = new THREE.Raycaster()
  ray.ray.direction.set(0, 0, -1)
  const points = strokes.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    ray.ray.origin.set(points.getX(i), points.getY(i), 1)
    const hit = ray.intersectObject(surface, false)[0]
    if (hit) points.setZ(i, hit.point.z + 0.002)
  }
  strokes.computeVertexNormals()
  return strokes
}
