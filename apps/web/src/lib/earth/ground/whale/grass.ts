import { BufferGeometry, Float32BufferAttribute } from 'three'
import { hash } from '../../nature/field'

// A rooted tuft is one instance. Narrow folded blades share the same batch
// and can bend at the tips without sliding over the walkable surface.
export function grass() {
  const vertices: number[] = [],
    colors: number[] = [],
    triangles: number[] = []
  for (let i = 0; i < 16; i++) {
    const a = i * 2.39996,
      x = Math.cos(a),
      z = Math.sin(a)
    const r = Math.sqrt(hash(i, 7)) * 0.84
    const h = 0.55 + hash(i, 8) * 0.45
    const k = vertices.length / 3
    for (const t of [0, 0.54, 1]) {
      const offset = r + 0.38 * t * t
      const w = 0.063 * (1 - t * t)
      const light = 0.35 + 0.75 * t
      for (const side of [-1, 1]) {
        vertices.push(x * offset + z * w * side, h * t, z * offset - x * w * side)
        colors.push(light, light, 0.8 * light)
      }
    }
    triangles.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  return geo
}
