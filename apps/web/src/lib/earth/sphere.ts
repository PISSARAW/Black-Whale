import { Vector3 } from 'three'
import type { Pose, Size, XY } from './types'
// The lake drawing spans a window on a unit sphere, never a full planet.
export const span = 2.6,
  vertical = 1.56
export function radius(size: Size, pose: Pose) {
  return Math.min(size.width, size.height) * 0.45 * pose.zoom
}
export function camera(size: Size, pose: Pose) {
  const r = radius(size, pose)
  const cos = Math.cos((0.5 - pose.y) * vertical)
  const sin = Math.sin((0.5 - pose.y) * vertical)
  const p = new Vector3()
  const w = size.width / 2,
    h = size.height / 2
  return ([x, y]: XY) => {
    const lon = (x - pose.x) * span
    if (pose.flat) return { x: w + (r * lon) / 1.3, y: h + r * (y - pose.y) * 1.2, z: 1 }
    p.setFromSphericalCoords(1, Math.PI / 2 + (y - 0.5) * vertical, lon)
    return { x: w + r * p.x, y: h - r * (p.y * cos - p.z * sin), z: p.z * cos + p.y * sin }
  }
}
export type Project = ReturnType<typeof camera>
function line(ctx: CanvasRenderingContext2D, path: XY[], project: Project) {
  ctx.beginPath()
  let pen = false
  for (const xy of path) {
    const p = project(xy)
    if (p.z >= 0) {
      if (pen) ctx.lineTo(p.x, p.y)
      else ctx.moveTo(p.x, p.y)
    }
    pen = p.z >= 0
  }
  ctx.stroke()
}
export function grid(ctx: CanvasRenderingContext2D, project: Project) {
  ctx.strokeStyle = 'rgba(153,205,214,.12)'
  ctx.lineWidth = 0.8
  const sample = Array.from({ length: 73 }, (_, i) => i / 72)
  for (let i = 0; i < 24; i++)
    line(
      ctx,
      sample.map((t) => [
        0.5 + ((i / 12 - 1) * Math.PI) / span,
        0.5 + ((t - 0.5) * Math.PI) / vertical,
      ]),
      project,
    )
  for (let i = -5; i <= 5; i++)
    line(
      ctx,
      sample.map((t) => [
        0.5 + ((2 * t - 1) * Math.PI) / span,
        0.5 + (i * Math.PI) / (12 * vertical),
      ]),
      project,
    )
}
