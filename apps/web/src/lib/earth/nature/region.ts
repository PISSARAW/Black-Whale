import { geographic } from '../geography'
import { port } from '../journey/port'
import type { SkyFrame } from '../life/solar'
import { feather } from './transition'
import type { Atlas, XY } from '../types'
import type { Layers } from './landscape'
import { lookup } from './render'
import { mix, unit } from './field'

export type Region = SkyFrame & {
  flat?: boolean
  clouds?: boolean
  layers?: Layers
  auto: boolean
  night: boolean
  rain: boolean
  elapsed: number
}
export type Anchor = { island?: boolean; at: XY; id: string; region: Region }
const regions = new WeakMap<Atlas, Region>()
export function region(atlas: Atlas) {
  let value = regions.get(atlas)
  if (!value) {
    const start = port(atlas)
    const noon = start ? geographic(start, atlas.outer, atlas.centre)[0] : 0
    value = {
      noon,
      outer: atlas.outer,
      centre: atlas.centre,
      auto: false,
      night: false,
      rain: false,
      elapsed: 0,
    }
    regions.set(atlas, value)
  }
  return value
}
export function sample(layers: Layers, x: number, y: number) {
  const point = lookup(layers, x, y)
  const result = channels(point)
  if (!layers.outer || point.tile !== layers.local) return result
  const weight = feather(point.u, point.v)
  if (weight >= 1) return result
  const base = channels({ tile: layers.outer, u: x, v: y })
  for (const key of Object.keys(result) as (keyof typeof result)[])
    result[key] = mix(base[key], result[key], weight)
  return result
}
function channels({ tile, u, v }: ReturnType<typeof lookup>) {
  const { width: w, height: h, rgba, elevation } = tile
  const a = Math.max(0, Math.min(w - 1, u * w - 0.5)),
    b = Math.max(0, Math.min(h - 1, v * h - 0.5))
  const i = Math.floor(a) + Math.floor(b) * w
  const r = a < w - 1 ? 1 : 0,
    d = b < h - 1 ? w : 0
  function channel(k: number) {
    const read = (n: number) =>
      k === 5 ? tile.runoff[n]! / 255 : k === 4 ? elevation[n]! : rgba[n * 4 + k]! / 255
    return mix(mix(read(i), read(i + r), a % 1), mix(read(i + d), read(i + d + r), a % 1), b % 1)
  }
  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    water: channel(3),
    height: unit(channel(4)),
    runoff: channel(5),
  }
}
