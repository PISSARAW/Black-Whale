import type { Project } from './sphere'
import type { XY, Size } from './types'
type Sample = ReturnType<Project>
// Work in camera-relative screen coordinates, without rounding to integer pixels.
// Longitudes are differenced before projection even when crossing a full turn.
function rim(a: Sample, b: Sample, center: XY) {
  const t = a.z / (a.z - b.z)
  return Math.atan2(a.y + (b.y - a.y) * t - center[1], a.x + (b.x - a.x) * t - center[0])
}
function bridge(path: Path2D, center: XY, arc: { from: number; to: number; r: number }) {
  const delta = arc.to - arc.from
  path.arc(center[0], center[1], arc.r, arc.from, arc.to, Math.sin(delta) < 0)
}
export function outline(ring: XY[], project: Project, view: Size & { radius: number }) {
  const points = ring.map(project)
  const first = points.findIndex((p) => p.z >= 0)
  if (first < 0) return null
  const path = new Path2D()
  const center: XY = [view.width / 2, view.height / 2]
  let prev = points[first]!
  path.moveTo(prev.x, prev.y)
  let exit = 0
  for (let i = 1; i <= points.length; i++) {
    const next = points[(first + i) % points.length]!
    if (prev.z >= 0 && next.z < 0) exit = rim(prev, next, center)
    if (prev.z < 0 && next.z >= 0)
      bridge(path, center, { from: exit, to: rim(prev, next, center), r: view.radius })
    if (next.z >= 0) path.lineTo(next.x, next.y)
    prev = next
  }
  path.closePath()
  return path
}
