import type { Patch, Size, XY } from '../types'

// Dimensionless elevations. All procedural choices are anchored to atlas cells.
export const seed = 0x48584531
export const unit = (x: number) => Math.max(0, Math.min(1, x))
export function hash(x: number, y: number) {
  let h = Math.imul(x, 0x1f123bb5) ^ Math.imul(y, 0x5f356495) ^ seed
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
const smooth = (t: number) => t * t * (3 - 2 * t)
export function mix(a: number, b: number, t: number) {
  return a + (b - a) * t
}
export function noise(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    u = smooth(x - i),
    v = smooth(y - j)
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v)
}

function intersections(ring: XY[], y: number) {
  const hits: number[] = []
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = ring[i - 1]!,
      [c, d] = ring[i]!
    if (b > y !== d > y) hits.push(a + ((c - a) * (y - b)) / (d - b))
  }
  return hits.sort((a, b) => a - b)
}
function raster(size: Size, mask: Uint8Array, patch: Patch) {
  const { width: w, height: h } = size
  const ys = patch.ring.map((p) => p[1])
  const end = Math.min(h, Math.ceil(Math.max(...ys) * h))
  for (let j = Math.max(0, Math.floor(Math.min(...ys) * h)); j < end; j++) {
    const hits = intersections(patch.ring, (j + 0.5) / h)
    const edge = (x: number) => j * w + Math.ceil(unit(x) * w - 0.5)
    for (let k = 1; k < hits.length; k += 2)
      mask.fill(patch.band === 'ocean' ? 0 : 1, edge(hits[k - 1]!), edge(hits[k]!))
  }
}
export function field(size: Size, patches: Patch[], exterior = false) {
  const { width, height } = size
  if (![width, height].every((x) => Number.isSafeInteger(x) && x >= 3 && x <= 2048))
    throw Error('Invalid terrain extent')
  const mask = new Uint8Array(width * height).fill(exterior ? 1 : 0)
  for (const patch of patches) {
    if (patch.band !== 'nation' && patch.band !== 'member') raster(size, mask, patch)
  }
  const elevation = new Float32Array(mask.length)
  for (let i = 0; i < mask.length; i++) {
    if (mask[i]) elevation[i] = noise((i % width) / 89, Math.floor(i / width) / 89)
  }
  return { width, height, mask, elevation }
}
export type Field = ReturnType<typeof field>
export function neighbors(f: Size, i: number) {
  const x = i % f.width,
    w = f.width
  const result: number[] = []
  if (x > 0) result.push(i - 1)
  if (x < w - 1) result.push(i + 1)
  if (i >= w) result.push(i - w)
  if (i < w * (f.height - 1)) result.push(i + w)
  return result
}
