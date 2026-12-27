import { radius, span, vertical } from './projection-scale'
import type { Pose, Size, XY } from './types'
import type { Project } from './sphere'

const deg = 180 / Math.PI
export function coordinates(p: Pose) {
  const lat = (0.5 - p.y) * vertical * deg
  const lon = (p.x - 0.5) * span * deg
  return lat.toFixed(2) + '° / ' + lon.toFixed(2) + '°'
}
export function scaleBar(p: Pose, size: Size) {
  const pixels = (radius(size, p) * (p.flat ? 2 / span : 1)) / deg
  const step = 10 ** Math.floor(Math.log10(95 / pixels))
  const value = ([5, 2, 1].find((n) => n * step * pixels <= 95) ?? 1) * step
  return { width: value * pixels, value: +value.toPrecision(2) }
}
export function angle(a: XY, b: XY) {
  const h =
    Math.sin(((a[1] - b[1]) * vertical) / 2) ** 2 +
    Math.cos((a[1] - 0.5) * vertical) *
      Math.cos((b[1] - 0.5) * vertical) *
      Math.sin(((a[0] - b[0]) * span) / 2) ** 2
  return 2 * deg * Math.asin(Math.sqrt(Math.min(1, h)))
}
export function ruler(ctx: CanvasRenderingContext2D, points: XY[], project: Project) {
  const visible = points.map(project).filter((p) => p.z >= 0)
  ctx.save()
  ctx.strokeStyle = '#ffe299'
  ctx.fillStyle = '#12202c'
  ctx.lineWidth = 2
  ctx.beginPath()
  for (const p of visible) ctx.lineTo(p.x, p.y)
  ctx.stroke()
  for (const p of visible) {
    ctx.beginPath()
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
  }
  ctx.restore()
}
