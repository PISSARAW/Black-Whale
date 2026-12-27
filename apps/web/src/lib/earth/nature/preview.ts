import { inverse, lookup } from './render'
import type { Layers, Tile } from './landscape'
import type { Pose, Size } from '../types'

// Reproject a small sample of the same terrain during motion. The worker
// replaces it with a filtered frame once the camera settles.
function filtered(
  tile: Tile,
  point: [number, number],
  output: { data: Uint8ClampedArray; i: number },
) {
  const x = Math.max(0, Math.min(tile.width - 1.001, point[0] * tile.width - 0.5))
  const y = Math.max(0, Math.min(tile.height - 1.001, point[1] * tile.height - 0.5))
  const offset = 4 * (Math.floor(x) + tile.width * Math.floor(y))
  const a = x % 1,
    b = y % 1,
    pixels = tile.rgba
  for (let j = 0; j < 3; j++) {
    const n = offset + j,
      m = n + tile.width * 4
    const upper = pixels[n]! * (1 - a) + pixels[n + 4]! * a
    const lower = pixels[m]! * (1 - a) + pixels[m + 4]! * a
    output.data[4 * output.i + j] = upper * (1 - b) + lower * b
  }
  output.data[4 * output.i + 3] = 255
}
function outside(p: readonly [number, number]) {
  return p[0] < 0 || p[0] >= 1 || p[1] < 0 || p[1] >= 1
}
export function preview(world: Layers) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  return (pose: Pose, size: Size) => {
    if (!ctx) return
    const ratio = Math.min(1, Math.sqrt(44000 / (size.width * size.height)))
    const width = Math.max(1, Math.round(size.width * ratio))
    const height = Math.max(1, Math.round(size.height * ratio))
    if (canvas.width !== width) canvas.width = width
    if (canvas.height !== height) canvas.height = height
    const image = ctx.createImageData(width, height)
    const project = inverse({ width, height }, pose)
    for (let i = 0; i < width * height; i++) {
      const p = project((i % width) + 0.5, Math.floor(i / width) + 0.5)
      if (!p || outside(p)) continue
      const { tile, u, v } = lookup(world, p[0], p[1])
      filtered(tile, [u, v], { data: image.data, i })
    }
    ctx.putImageData(image, 0, 0)
    return canvas
  }
}
