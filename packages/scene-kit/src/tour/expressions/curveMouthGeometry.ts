import type { BufferGeometry, Mesh } from 'three'
import type { HumanFigureBuild } from '../humanFigure'

const CACHE = new WeakMap<BufferGeometry, BufferGeometry>()

/** A curved lip keeps its authored tube topology instead of being treated as a flat polygon. */
export function prepareCurveExpressionMouth(options: {
  THREE: HumanFigureBuild['THREE']
  mouth: Mesh
  project: (point: import('three').Vector3) => number
}) {
  const { THREE, mouth, project } = options
  const source = mouth.geometry
  let geometry = CACHE.get(source)
  if (!geometry) {
    geometry = source.clone()
    geometry.userData.sharedHuman = true
    geometry.morphTargetsRelative = true
    const position = geometry.getAttribute('position')
    const point = new THREE.Vector3()
    // Preserve the tube radius around the projected centreline.
    const depth = Array.from({ length: position.count }, (_, i) => position.getZ(i))
    for (let i = 0; i < position.count; i++) {
      point.fromBufferAttribute(position, i).z = 0
      position.setZ(i, project(point) + depth[i])
    }
    geometry.computeVertexNormals()
    geometry.computeBoundingBox()
    const halfWidth = Math.max(0.001, geometry.boundingBox!.max.x)
    geometry.morphAttributes.position = [0, 1, 2].map((kind) => {
      const delta = new Float32Array(position.count * 3)
      const curve = [-0.003, 0.013, -0.008][kind]
      for (let i = 0; i < position.count; i++) {
        const edge = position.getX(i) / halfWidth
        delta[i * 3] = edge * (kind === 1 ? 0.003 : 0.001)
        delta[i * 3 + 1] = (1 - Math.min(1, edge * edge)) * curve
        point.set(position.getX(i) + delta[i * 3], position.getY(i) + delta[i * 3 + 1], 0)
        delta[i * 3 + 2] = project(point) + depth[i] - position.getZ(i)
      }
      const target = new THREE.Float32BufferAttribute(delta, 3)
      target.name = ['jawOpen', 'pain', 'smile'][kind]
      return target
    })
    geometry.computeBoundingSphere()
    CACHE.set(source, geometry)
  }
  mouth.geometry = geometry
  mouth.updateMorphTargets()
}
