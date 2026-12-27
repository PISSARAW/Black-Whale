import type { Pose, Size, XY } from '../types'
import type { Layers, Tile } from './landscape'
import { relief } from './detail'
import { reflection } from './water'
import { mix, unit } from './field'
import { span, vertical, radius } from '../projection-scale'

export type RequestFrame = Size & { pose: Pose; time: number; clouds: boolean; token: number }
// Invert exactly the orthographic camera used for labels and political polygons.
export function inverse(view: Size, pose: Pose) {
  const r = radius(view, pose),
    tilt = (0.5 - pose.y) * vertical
  const cos = Math.cos(tilt),
    sin = Math.sin(tilt)
  return (x: number, y: number): XY | null => {
    const u = (x - view.width / 2) / r,
      v = (view.height / 2 - y) / r
    if (pose.flat) return [pose.x + u / 2, pose.y - v / 1.2]
    const z2 = 1 - u * u - v * v
    if (z2 < 0) return null
    const z = Math.sqrt(z2)
    const lon = pose.x + Math.atan2(u, z * cos - v * sin) / span
    const period = (2 * Math.PI) / span
    return [
      lon - period * Math.round((lon - 0.5) / period),
      0.5 - Math.asin(Math.max(-1, Math.min(1, z * sin + v * cos))) / vertical,
    ]
  }
}
type Sample = { tile: Tile; u: number; v: number; extent?: number }
export function lookup(l: Layers, x: number, y: number): Sample {
  if (!l.box || !l.outer) return { tile: l.local, u: x, v: y }
  const { start, end } = l.box
  const u = (x - start[0]) / (end[0] - start[0]),
    v = (y - start[1]) / (end[1] - start[1])
  if (u >= 0 && v >= 0 && u <= 1 && v <= 1)
    return { tile: l.local, u, v, extent: end[0] - start[0] }
  return { tile: l.outer, u: x, v: y }
}
function cloud({ tile: t, u, v }: Sample, time: number) {
  const x = ((u + 1 - ((time * 0.00009) % 1)) % 1) * (t.width - 1)
  const y = unit(v) * (t.height - 1.001)
  const i = Math.floor(y) * t.width + Math.floor(x)
  const row = (n: number) => mix(t.clouds[n]!, t.clouds[n + 1]!, x % 1)
  return mix(row(i), row(i + t.width), y % 1) / 255
}
function color(s: Sample, frame: RequestFrame, out: Uint8ClampedArray) {
  const { tile: t, u, v } = s
  const x = Math.max(0, Math.min(t.width - 1, u * t.width - 0.5)),
    y = Math.max(0, Math.min(t.height - 1, v * t.height - 0.5))
  const i = Math.floor(x) + Math.floor(y) * t.width
  const right = x < t.width - 1 ? 1 : 0,
    below = y < t.height - 1 ? t.width : 0
  const a = x % 1,
    b = y % 1
  const density = radius(frame, frame.pose) * span * (frame.pose.flat ? 1 / 1.3 : 1)
  const detail = relief(u, v, density * (s.extent ?? 1))
  const haze = frame.clouds ? cloud(s, frame.time) * unit(1.25 - frame.pose.zoom / 32) : 0
  const water = t.rgba[i * 4 + 3]
  const wave = water ? reflection(u, v, frame.time) + detail * 0.24 : detail
  for (let k = 0; k < 3; k++) {
    const j = 4 * i + k,
      m = j + below * 4
    const top = mix(t.rgba[j]!, t.rgba[j + 4 * right]!, a)
    const bottom = mix(t.rgba[m]!, t.rgba[m + 4 * right]!, a)
    out[k] = mix(mix(top, bottom, b) + wave, 242, haze)
  }
  out[3] = 255
}
function shade(
  l: Layers,
  f: RequestFrame,
  pixel: { u: number; v: number; out: Uint8ClampedArray },
) {
  const { u, v, out } = pixel
  const s = lookup(l, u, v)
  color(s, f, out)
  const edge = unit(Math.min(s.u, 1 - s.u, s.v, 1 - s.v) * 28)
  if (l.outer && s.tile === l.local && edge < 1) {
    const background = new Uint8ClampedArray(4)
    color({ tile: l.outer, u, v }, f, background)
    for (let k = 0; k < 3; k++) out[k] = mix(background[k]!, out[k]!, edge)
  }
  out[3] = 255 * unit(Math.min(u, 1 - u, v, 1 - v) * (l.outer ? 12 : 28))
}
export function render(l: Layers, f: RequestFrame) {
  const project = inverse(f, f.pose)
  const data = new Uint8ClampedArray(f.width * f.height * 4)
  for (let y = 0; y < f.height; y++)
    for (let x = 0; x < f.width; x++) {
      const p = project(x + 0.5, y + 0.5)
      if (!p) continue
      const [u, v] = p
      if (u < 0 || u > 1 || v < 0 || v > 1) continue
      const index = (y * f.width + x) * 4
      shade(l, f, { u, v, out: data.subarray(index, index + 4) })
    }
  return data
}
