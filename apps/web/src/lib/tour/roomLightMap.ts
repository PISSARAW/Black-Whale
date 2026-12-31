import type * as Three from 'three'
import { lamplightOf, lampsOf } from './light'
import { corridorWallRuns, wallBays, wallPoint } from './corridorWallLayout'
import type { TierPlan } from './blueprint'
import type { Space, Structure, Vec2 } from '@black-whale/scene-kit/tour/types'

export type FinishZone = 'suite' | 'passage' | 'freight' | 'local'
interface Field {
  origin: Vec2
  step: Vec2
  width: number
  height: number
  pixels: Uint8Array
}

function fieldFor(space: Space, cap: number): Field {
  const x = space.footprint.map((p) => p[0])
  const z = space.footprint.map((p) => p[1])
  const origin: Vec2 = [Math.min(...x), Math.min(...z)]
  const w = Math.max(...x) - origin[0],
    h = Math.max(...z) - origin[1]
  const width = Math.max(8, Math.min(cap, Math.ceil(w * 10)))
  const height = Math.max(8, Math.min(cap, Math.ceil(h * 10)))
  return {
    origin,
    width,
    height,
    step: [w / width, h / height],
    pixels: new Uint8Array(width * height * 4),
  }
}

// Each source only touches its own rectangle. No distance loop runs in the frame callback.
function stamp(
  field: Field,
  area: { at: Vec2; radius: number; channel: number },
  sample: (x: number, z: number) => number,
) {
  const { pixels, width, height, step, origin } = field
  const { at, radius, channel } = area
  const x0 = Math.max(0, Math.floor((at[0] - radius - origin[0]) / step[0]))
  const z0 = Math.max(0, Math.floor((at[1] - radius - origin[1]) / step[1]))
  const x1 = Math.min(width, Math.ceil((at[0] + radius - origin[0]) / step[0]))
  const z1 = Math.min(height, Math.ceil((at[1] + radius - origin[1]) / step[1]))
  for (let j = z0; j < z1; j++)
    for (let i = x0; i < x1; i++) {
      const index = 4 * (j * width + i) + channel
      const weight = sample(
        origin[0] + (i + 0.5) * step[0] - at[0],
        origin[1] + (j + 0.5) * step[1] - at[1],
      )
      pixels[index] = Math.max(pixels[index], Math.round(255 * weight))
    }
}

function pool(field: Field, at: Vec2, options: { radius: number; channel: number }) {
  stamp(
    field,
    { at, ...options },
    (x, z) => Math.max(0, 1 - (x * x + z * z) / options.radius ** 2) ** 3,
  )
}

function furniture(field: Field, item: Structure) {
  if (
    item.base > 0.04 ||
    !['table', 'seat', 'cabinet', 'bed', 'counter', 'basin'].includes(item.kind)
  )
    return
  const [w, d] = item.size
  const a = (item.rotation * Math.PI) / 180,
    c = Math.cos(a),
    s = Math.sin(a)
  const legs = item.kind === 'table' || item.kind === 'seat'
  stamp(field, { at: item.at, radius: Math.hypot(w, d) / 2 + 0.65, channel: 2 }, (x, z) => {
    const u = Math.abs(x * c + z * s) - w / 2,
      v = Math.abs(z * c - x * s) - d / 2
    const outside = Math.max(u, 0) ** 2 + Math.max(v, 0) ** 2
    const body = (legs ? 0.46 : 0.87) * Math.exp(-outside * 11)
    const foot = legs ? 0.5 * Math.exp(-((u + 0.09) ** 2 + (v + 0.09) ** 2) * 50) : 0
    return body + foot
  })
}

/** Red is the ceiling pool, green the wall lamps and blue the floor occlusion. */
export function roomLightMap(
  THREE: typeof Three,
  plan: TierPlan,
  room: { space: Space; zone: FinishZone },
) {
  const { space, zone } = room
  const field = fieldFor(space, zone === 'local' ? 64 : 256)
  const light = lamplightOf(space, plan.tier)
  for (const at of lampsOf(space.footprint, light))
    pool(field, at, { radius: Math.min(6, light.spacing * 0.82), channel: 0 })
  if (zone === 'passage') {
    for (const run of corridorWallRuns(plan, space))
      for (const bay of wallBays(run, 3.4)) {
        const [x, , z] = wallPoint(run, { along: bay.along, y: 1.86, inset: 0.16 })
        pool(field, [x, z], { radius: 1.92, channel: 1 })
      }
  }
  if (zone === 'suite' || zone === 'local')
    for (const item of plan.structures) if (item.spaceId === space.id) furniture(field, item)
  const { pixels, width, height, origin, step } = field
  const texture = new THREE.DataTexture(pixels, width, height)
  texture.magFilter = texture.minFilter = THREE.LinearFilter
  texture.needsUpdate = true
  return {
    texture,
    tint: light.glow.map((c) => 0.45 + (0.55 * c) / Math.max(...light.glow, 0.001)),
    rect: new THREE.Vector4(...origin, 1 / (step[0] * width), 1 / (step[1] * height)),
  }
}
