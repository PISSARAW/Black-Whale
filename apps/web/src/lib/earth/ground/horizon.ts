import {
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Mesh,
  MeshLambertMaterial,
  type Scene,
} from 'three'
import { sample, type Anchor } from '../nature/region'
import { smooth } from '../urban/approach'
import { noise } from '../nature/field'
import type { Layers } from '../nature/landscape'
import type { Original } from './originals'
import { terrain } from '../terrain'

export function foothillMesh(anchor: Anchor, world: Layers, radius: number) {
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const color = new Color(),
    segments = 120
  // Local scenes use metres. Convert the distant ring back into atlas space,
  // accounting for the globe's 5:3 drawing and the local latitude.
  const [lon, lat] = anchor.at
  const aspect = 0.6 / Math.cos((lat - 0.5) * 1.56)
  for (let row = 0; row <= 28; row++) {
    const t = row / 28,
      r = radius * (0.68 + 3.1 * t * t)
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const x = r * Math.cos(a),
        z = r * Math.sin(a)
      const u = lon + (x * aspect) / 130000,
        v = lat + z / 130000
      const ground = sample(world, u, v)
      const ridge = 1 - Math.abs(2 * noise(u * 1100, v * 1100) - 1)
      const height = (0.04 + ground.height * 0.74 + ridge ** 3 * 0.17) * (1 - ground.water)
      const y = radius * (height * smooth(0, 0.52, t) - 0.025)
      pos.push(x, y, z)
      color.setRGB(ground.r, ground.g, ground.b).convertSRGBToLinear()
      colors.push(color.r, color.g, color.b)
      if (!row) continue
      const b = row * segments + i,
        c = row * segments + ((i + 1) % segments)
      indices.push(b - segments, c - segments, b, b, c - segments, c)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new Mesh(geo, new MeshLambertMaterial({ vertexColors: true }))
  mesh.name = 'atlas-horizon'
  return mesh
}
export function horizon(scene: Scene, anchor?: Anchor, model?: Original) {
  let mesh: ReturnType<typeof foothillMesh> | undefined
  const outside = model && !model.indoor && !model.nav && model.extent >= 48
  const enabled = outside && anchor && terrain(anchor.id) !== 'deck'
  return {
    frame() {
      if (!enabled || mesh || !anchor.region.layers) return
      mesh = foothillMesh(anchor, anchor.region.layers, Math.max(105, model.extent * 0.84))
      scene.add(mesh)
    },
    dispose() {
      mesh?.removeFromParent()
      mesh?.material.dispose()
      mesh?.geometry.dispose()
    },
  }
}
