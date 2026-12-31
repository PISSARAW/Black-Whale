import type { Solid } from './solids'
import type { Eye } from './render'
type Point = [number, number, number]
type Pen = CanvasRenderingContext2D
// Clip in camera space before projecting each wall or roof.
function face(c: Pen, vertices: Point[]) {
  const near = 0.08
  let prev = vertices.at(-1)!
  c.beginPath()
  for (const p of vertices) {
    if (p[2] > near !== prev[2] > near) {
      const t = (near - prev[2]) / (p[2] - prev[2])
      c.lineTo((prev[0] + t * (p[0] - prev[0])) / near, (prev[1] + t * (p[1] - prev[1])) / near)
    }
    if (p[2] > near) c.lineTo(p[0] / p[2], p[1] / p[2])
    prev = p
  }
  c.closePath()
  c.fill()
}
function draw(c: Pen, v: Eye, s: Solid) {
  const a = Math.sin(v.yaw),
    b = Math.cos(v.yaw),
    cos = Math.cos(v.pitch),
    sin = Math.sin(v.pitch)
  function point(x: number, z: number, y: number): Point {
    const forward = a * (x - v.x) + b * (z - v.z)
    return [
      a * (z - v.z) - b * (x - v.x),
      cos * (v.height - y) - sin * forward,
      cos * forward + sin * (v.height - y),
    ]
  }
  const ring = (y: number) => [
    point(s.x, s.z, y),
    point(s.x + s.w, s.z, y),
    point(s.x + s.w, s.z + s.d, y),
    point(s.x, s.z + s.d, y),
  ]
  const bottom = ring(s.base),
    top = ring(s.base + s.height)
  c.fillStyle = s.color
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4
    face(c, [bottom[i]!, bottom[j]!, top[j]!, top[i]!])
  }
  if (v.height > s.base + s.height) face(c, top)
}
export function software(canvas: HTMLCanvasElement, items: Solid[]) {
  const c = canvas.getContext('2d')
  if (!c) throw Error('Canvas unavailable')
  return {
    paint(v: Eye, actors: Solid[]) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (canvas.width !== w) canvas.width = w
      if (canvas.height !== h) canvas.height = h
      c.resetTransform()
      const wet = v.mist ?? Number(v.rain),
        dark = v.darkness ?? Number(!!v.night)
      c.fillStyle =
        'rgb(' + (174 - 41 * wet) + ',' + (211 - 64 * wet) + ',' + (221 - 65 * wet) + ')'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#748377'
      c.fillRect(0, Math.max(0, h / 2 - Math.tan(v.pitch) * h * 0.72), w, h)
      c.translate(w / 2, h / 2)
      c.scale(h * 0.72, h * 0.72)
      const dist = (s: Solid) => Math.hypot(s.x + s.w / 2 - v.x, s.z + s.d / 2 - v.z)
      const visible = items
        .concat(actors)
        .filter((s) => s.height > 0.05 && dist(s) < 92 - 40 * wet + v.height * 2)
      visible.sort(
        (a, b) => Number(a.base >= 0) - Number(b.base >= 0) || dist(b) - dist(a) || a.base - b.base,
      )
      for (const box of visible) draw(c, v, box)
      if (dark > 0) {
        c.resetTransform()
        c.fillStyle = 'rgba(4,23,55,' + dark * 0.54 + ')'
        c.fillRect(0, 0, w, h)
      }
    },
    destroy() {
      c.resetTransform()
      c.clearRect(0, 0, canvas.width, canvas.height)
    },
  }
}
