import { geographic } from './geography'
import {
  distanceKm,
  humanKm,
  planet,
  spherical,
  windowKm,
} from '../../../../../packages/canon-compiler/src/geography/atlas/planet'
import { radius, span, vertical } from './projection-scale'
import type { Pose, Size, XY } from './types'
import type { Project } from './sphere'

const deg = 180 / Math.PI
export function coordinates(p: Pose, centre = 30) {
  const [lon, lat] = geographic([p.x, p.y], p.outer ?? true, centre)
  return (lat * deg).toFixed(2) + '° / ' + (lon * deg).toFixed(2) + '°'
}
export function scaleBar(p: Pose, size: Size) {
  const outer = p.outer ?? true
  const [, latitude] = spherical([p.x, p.y], outer)
  const width = (outer ? windowKm : humanKm).width
  const pixels =
    (radius(size, p) * (p.flat ? 2 : span * Math.cos((0.5 - p.y) * vertical))) /
    (width * Math.cos(latitude))
  if (!(pixels > 0)) return { width: 0, value: 0 }
  const step = 10 ** Math.floor(Math.log10(95 / pixels))
  const value = ([5, 2, 1].find((n) => n * step * pixels <= 95) ?? 1) * step
  return { width: value * pixels, value: +value.toPrecision(2) }
}
export function angle(a: XY, b: XY, outer = true) {
  return (distanceKm(a, b, outer) / planet.radiusKm) * deg
}
export { distanceKm }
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
