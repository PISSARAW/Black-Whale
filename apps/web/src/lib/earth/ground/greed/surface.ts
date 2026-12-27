import { Group, Mesh, InstancedMesh, Matrix4, Vector3, Box3 } from 'three'

// Rasterise the top faces once in the atlas model's own coordinates. This
// also handles the merged façades and individual instances of street furniture.
const density = 10
type Grid = { data: Float32Array; width: number; depth: number }
function triangle(grid: Grid, [a, b, c]: Vector3[]) {
  const dx = b.x - a.x,
    dz = b.z - a.z,
    ex = c.x - a.x,
    ez = c.z - a.z
  const area = dx * ez - dz * ex
  if (Math.abs(area) < 1e-8) return
  const x0 = Math.ceil(Math.min(a.x, b.x, c.x)),
    x1 = Math.floor(Math.max(a.x, b.x, c.x))
  const z0 = Math.ceil(Math.min(a.z, b.z, c.z)),
    z1 = Math.floor(Math.max(a.z, b.z, c.z))
  for (let z = z0; z <= z1; z++)
    for (let x = x0; x <= x1; x++) {
      const u = ((x - a.x) * ez - (z - a.z) * ex) / area
      const v = ((z - a.z) * dx - (x - a.x) * dz) / area
      if (Math.min(u, v, 1 - u - v) < -1e-6) continue
      const i = z * grid.width + x
      grid.data[i] = Math.max(grid.data[i], a.y + u * (b.y - a.y) + v * (c.y - a.y))
    }
}
function stamp(grid: Grid, mesh: Mesh, matrix: Matrix4) {
  const { index, attributes } = mesh.geometry
  const pos = attributes.position
  const size = index?.count ?? pos.count
  const points = [new Vector3(), new Vector3(), new Vector3()]
  for (let i = 0; i < size; i += 3) {
    for (let j = 0; j < 3; j++)
      points[j].fromBufferAttribute(pos, index ? index.getX(i + j) : i + j).applyMatrix4(matrix)
    triangle(grid, points)
  }
}
export function surface(root: Group) {
  root.updateMatrixWorld(true)
  const { min, max } = new Box3().setFromObject(root)
  const width = Math.ceil((max.x - min.x) * density) + 3,
    depth = Math.ceil((max.z - min.z) * density) + 3
  const grid = { width, depth, data: new Float32Array(width * depth).fill(-Infinity) }
  const project = new Matrix4()
    .makeScale(density, 1, density)
    .setPosition(1 - min.x * density, 0, 1 - min.z * density)
  root.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return
    const matrix = project.clone().multiply(mesh.matrixWorld)
    if (mesh instanceof InstancedMesh) {
      const local = new Matrix4()
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, local)
        stamp(grid, mesh, local.premultiply(matrix))
      }
    } else stamp(grid, mesh, matrix)
  })
  return (x: number, z: number) => {
    const i = Math.round((x - min.x) * density) + 1,
      j = Math.round((z - min.z) * density) + 1
    return i >= 0 && i < width && j >= 0 && j < depth ? grid.data[j * width + i] : -Infinity
  }
}
