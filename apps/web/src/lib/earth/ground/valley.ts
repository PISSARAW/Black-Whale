import { BufferGeometry, Color, Float32BufferAttribute, Mesh, MeshLambertMaterial } from 'three'
import { noise } from '../nature/field'
import { smooth } from '../urban/approach'

// Keep the walkable set and its collision surface intact. Sample the river
// in world space so the two ends of the radial tessellation always agree.
export function elevation(x: number, z: number, seed: number) {
  const r = Math.hypot(x, z)
  const ramp = smooth(65, 118, r)
  const river = Math.abs(x - 105 - 24 * Math.sin(z / 48 + seed) - 9 * Math.sin(z / 17))
  const valley = smooth(4, 38, river)
  const ridge = 1 - Math.abs(2 * noise(x / 51 + seed, z / 51) - 1)
  const rock = noise(x / 18, z / 18 + seed)
  const h = ramp * valley * (8 + ridge ** 2 * 37 + rock * 9) * (1 + smooth(120, 250, r))
  return { y: h - 0.8, water: river < 4, rock }
}
export function valley(seed: number) {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const color = new Color(),
    peaks = new Color(0xabb7a1),
    snow = new Color(0xe4ebe9)
  const segments = 224
  for (let j = 0; j <= 76; j++) {
    const r = 56 + j * 1.6 + j * j * 0.024
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const x = r * Math.cos(a),
        z = r * Math.sin(a)
      const { y, water, rock } = elevation(x, z, seed)
      positions.push(x, y, z)
      if (water) color.set(0x338499)
      else
        color
          .set(0x305d46)
          .lerp(peaks, smooth(4, 68, y) * 0.84 + rock * 0.14)
          .lerp(snow, smooth(70, 95, y))
      colors.push(color.r, color.g, color.b)
      if (!j) continue
      const b = j * segments + i,
        c = j * segments + ((i + 1) % segments)
      indices.push(b - segments, c - segments, b, b, c - segments, c)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true }))
  mesh.name = 'earth-valley'
  return mesh
}
