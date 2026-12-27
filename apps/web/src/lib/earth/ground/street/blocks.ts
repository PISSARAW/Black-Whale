import {
  BoxGeometry,
  DataTexture,
  InstancedMesh,
  LinearFilter,
  Matrix4,
  Mesh,
  RedFormat,
  type Object3D,
} from 'three'

// Four samples per metre. Only solid, grounded boxes contribute to the skyline.
// Bake once so reflected silhouettes do not need a second scene render.
const size = 512
function stamp(data: Uint8Array, matrix: Matrix4) {
  const m = matrix.elements
  const w = Math.abs(m[0]) + Math.abs(m[8])
  const d = Math.abs(m[2]) + Math.abs(m[10])
  const h = Math.abs(m[5])
  if (h < 0.65 || w < 0.18 || d < 0.18 || w * d > 1600 || m[13] - h / 2 > 1.3) return
  const top = Math.min(255, Math.round((m[13] + h / 2) * 6))
  const x = size / 2 + m[12] * 4,
    z = size / 2 + m[14] * 4
  const end = Math.min(size, Math.round(x + 2 * w))
  const last = Math.min(size, Math.round(z + 2 * d))
  for (let j = Math.max(0, Math.round(z - 2 * d)); j < last; j++)
    for (let i = Math.max(0, Math.round(x - 2 * w)); i < end; i++) {
      const index = j * size + i
      data[index] = Math.max(data[index]!, top)
    }
}
export function streetBlocks(root: Object3D) {
  const data = new Uint8Array(size * size)
  const matrix = new Matrix4()
  root.updateMatrixWorld(true)
  root.traverseVisible((o) => {
    if (!(o instanceof Mesh) || !(o.geometry instanceof BoxGeometry)) return
    const { width, height, depth } = o.geometry.parameters
    if (o instanceof InstancedMesh) {
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, matrix)
        stamp(data, matrix.premultiply(o.matrixWorld))
      }
    } else stamp(data, matrix.makeScale(width, height, depth).premultiply(o.matrixWorld))
  })
  const map = new DataTexture(data, size, size, RedFormat)
  map.magFilter = map.minFilter = LinearFilter
  map.needsUpdate = true
  return map
}
