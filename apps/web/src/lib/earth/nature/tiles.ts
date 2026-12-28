import { noise, unit } from './field'
import type { Layers } from './landscape'
import { sample } from './region'
import { radius } from '../projection-scale'
import type { Pose, Size } from '../types'

export type Address = { x: number; y: number; n: number }
export type Mosaic = { at: Address; pixels: Uint8Array<ArrayBuffer> }
const side = 128
export const extent = side * 3
export function address(p: Pose, size: Size, previous?: number) {
  if (p.zoom < 4 || p.zoom >= 40 || Math.min(size.width, size.height) <= 0) return
  const diameter = radius(size, p) * (p.flat ? 1.2 : 1.56)
  const scale = diameter / Math.max(size.width, size.height)
  const n =
    previous && scale >= previous * 0.92 && scale < previous * 2.16
      ? previous
      : 2 ** Math.max(2, Math.min(9, Math.floor(Math.log2(scale))))
  return { x: Math.floor(p.x * n) - 1, y: Math.floor(p.y * n) - 1, n }
}
export const key = ({ x, y, n }: Address) => [n, x, y].join('/')
// Sample in global coordinates, including the halo. A tile has exactly the
// same drainage and ridgelines regardless of the path taken to reach it.
export function terrainPoint(world: Layers, u: number, v: number) {
  const bend = noise(u * 960, v * 960) - 0.5
  const fine = noise(u * 3160, v * 3160) - 0.5
  const warp = 0.00031 * bend + 0.000085 * fine
  const s = sample(world, u + warp, v - warp * 0.73)
  const ridge = 1 - Math.abs(2 * noise(u * 580 + bend * 0.28, v * 580) - 1)
  const wet = unit((s.runoff - 0.15) * 1.32)
  const water = unit((s.water - 0.5) * 3.2 + 0.5 + fine * 0.38)
  const rise =
    (s.height + (0.018 + 0.095 * s.height) * (ridge ** 3 + fine * 0.3)) *
    (1 - water) *
    (1 - wet * 0.4)
  return { rise, water, wet, patch: unit(0.5 + bend * 0.72 + fine * 0.32) }
}
function bake(world: Layers, at: Address) {
  const bytes = new Uint8Array(side * side * 4)
  for (let j = 0; j < side; j++)
    for (let i = 0; i < side; i++) {
      const u = (at.x + (i + 0.5) / side) / at.n,
        v = (at.y + (j + 0.5) / side) / at.n
      const s = terrainPoint(world, u, v)
      const k = 4 * (j * side + i)
      bytes[k] = Math.round(255 * unit(s.rise))
      bytes[k + 1] = Math.round(255 * s.water)
      bytes[k + 2] = Math.round(255 * s.wet)
      bytes[k + 3] = Math.round(255 * s.patch)
    }
  return bytes
}
export function tileCache(world: Layers) {
  const cache = new Map<string, Uint8Array>()
  function read(at: Address) {
    const id = key(at)
    const tile = cache.get(id) ?? bake(world, at)
    cache.delete(id)
    cache.set(id, tile)
    if (cache.size > 27) cache.delete(cache.keys().next().value!)
    return tile
  }
  return {
    get count() {
      return cache.size
    },
    mosaic(at: Address): Mosaic {
      const pixels = new Uint8Array(extent * extent * 4)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 3; i++) {
          const tile = read({ x: at.x + i, y: at.y + j, n: at.n })
          for (let row = 0; row < side; row++) {
            const k = row * side * 4
            pixels.set(tile.subarray(k, k + side * 4), ((j * side + row) * extent + i * side) * 4)
          }
        }
      return { at, pixels }
    },
  }
}
// Only one job in flight. Fast drags replace the queued address.
export function requests(send: (at: Address) => void) {
  let pending = false,
    visible = '',
    wanted: Address | undefined
  function next() {
    if (!pending && wanted && key(wanted) !== visible) {
      pending = true
      send(wanted)
    }
  }
  return {
    view(at?: Address) {
      wanted = at
      next()
    },
    receive(at: Address) {
      pending = false
      const keep = wanted && key(at) === key(wanted)
      if (keep) visible = key(at)
      next()
      return !!keep
    },
  }
}
