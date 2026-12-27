import { profile } from './neighborhood/profiles'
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
import { coordinates } from './geography'
import { terrain } from '../terrain'

export function foothillMesh(
  anchor: Anchor,
  world: Layers,
  site: { radius: number; origin: readonly number[] },
) {
  const { radius, origin } = site
  const pos: number[] = [],
    colors: number[] = [],
    indices: number[] = []
  const color = new Color(),
    segments = 120
  // The central apron sits below the authored floor. Extra rings cover the
  // entire approach frustum, including wide screens, without an empty annulus.
  for (let row = 0; row <= 56; row++) {
    const t = row / 56
    const r = row === 0 ? 0 : 6 * Math.expm1(t * Math.log1p(14500 / 6))
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      const x = r * Math.cos(a),
        z = r * Math.sin(a)
      const [u, v] = coordinates(anchor, x - origin[0]!, z - origin[1]!)
      const ground = sample(world, u, v)
      const ridge = 1 - Math.abs(2 * noise(u * 1100, v * 1100) - 1)
      const height = (0.04 + ground.height * 0.74 + ridge ** 3 * 0.17) * (1 - ground.water)
      const edge = radius * (0.91 + 0.23 * noise(u * 713, v * 713))
      const y = -2 + smooth(edge, edge * 2.35, r) * height * 148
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
export function mappedExterior(model: Original, anchor: Anchor) {
  return (
    !model.indoor &&
    !model.nav &&
    model.extent >= 48 &&
    model.extent < 4000 &&
    terrain(anchor.id) !== 'deck'
  )
}
function footprint(model: Original, anchor: Anchor) {
  const urban = ['york-shin/york-shin', 'york-shin/continental', 'york-shin/motoba'].includes(
    model.source,
  )
  return urban ? 360 : profile(Number(anchor.id.slice(3))) ? 255 : Math.max(85, model.extent * 0.72)
}
export function horizon(scene: Scene, anchor?: Anchor, model?: Original) {
  let mesh: ReturnType<typeof foothillMesh> | undefined
  let layers: Layers | undefined, flat: boolean | undefined
  const enabled = model && anchor && mappedExterior(model, anchor)
  return {
    frame() {
      if (!enabled || !anchor.region.layers) return
      if (mesh && layers === anchor.region.layers && flat === anchor.region.flat) return
      mesh?.removeFromParent()
      mesh?.material.dispose()
      mesh?.geometry.dispose()
      layers = anchor.region.layers
      flat = anchor.region.flat
      mesh = foothillMesh(anchor, anchor.region.layers, {
        radius: footprint(model, anchor),
        origin: model.at,
      })
      scene.add(mesh)
    },
    dispose() {
      mesh?.removeFromParent()
      mesh?.material.dispose()
      mesh?.geometry.dispose()
    },
  }
}
