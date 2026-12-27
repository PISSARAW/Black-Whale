import type { Solid } from './scene'
import type { Eye } from './render'
// Orthogonal box faces clipped at the eye plane for non-WebGL displays.
type Pair = [number, number]
type Pen = CanvasRenderingContext2D
function face(c: Pen, ends: [Pair, Pair], span: Pair) {
  let [[x, z], [u, v]] = ends
  if (z <= 0.04 && v <= 0.04) return
  if (z < 0.04) {
    x += ((u - x) * (0.04 - z)) / (v - z)
    z = 0.04
  }
  if (v < 0.04) {
    u += ((x - u) * (0.04 - v)) / (z - v)
    v = 0.04
  }
  c.beginPath()
  c.moveTo(x / z, span[0] / z)
  c.lineTo(u / v, span[0] / v)
  c.lineTo(u / v, span[1] / v)
  c.lineTo(x / z, span[1] / z)
  c.closePath()
  c.fill()
}
function draw(c: Pen, v: Eye, s: Solid) {
  const a = Math.sin(v.yaw),
    b = Math.cos(v.yaw)
  function point(x: number, z: number): Pair {
    return [a * (z - v.z) - b * (x - v.x), a * (x - v.x) + b * (z - v.z)]
  }
  const left = s.x,
    right = s.x + s.w,
    top = s.z,
    end = s.z + s.d
  const corners = [point(left, top), point(right, top), point(right, end), point(left, end)]
  const span: Pair = [v.height - s.base, v.height - s.base - s.height]
  c.fillStyle = s.color
  for (let i = 0; i < 4; i++) face(c, [corners[i]!, corners[(i + 1) % 4]!], span)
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
      c.fillStyle = v.rain ? '#85939c' : '#aed3dd'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#748377'
      c.fillRect(0, h / 2, w, h / 2)
      c.translate(w / 2, h / 2)
      c.scale(h * 0.72, h * 0.72)
      const dist = (s: Solid) => Math.hypot(s.x + s.w / 2 - v.x, s.z + s.d / 2 - v.z)
      const visible = items
        .concat(actors)
        .filter((s) => s.height > 0.05 && dist(s) < (v.rain ? 52 : 92))
      visible.sort((a, b) => dist(b) - dist(a))
      for (const box of visible) draw(c, v, box)
    },
    destroy() {
      c.resetTransform()
      c.clearRect(0, 0, canvas.width, canvas.height)
    },
  }
}
