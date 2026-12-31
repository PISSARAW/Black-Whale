import type { XY } from '../../types'
import type { Link, Mode } from './graph'
import type { Project } from '../../sphere'
import type { Pose, Size } from '../../types'
import { radius, span, vertical } from '../../projection-scale'
export const colors: Record<Mode, string> = {
  road: '#ffd28a',
  rail: '#ef9bd2',
  ferry: '#5dd9ff',
  air: '#aff5b9',
}
export type Overlay = { background: Link[]; active: Link[]; cursor?: XY }
export function paintTransport(ctx: CanvasRenderingContext2D, project: Project, layer: Overlay) {
  ctx.save()
  ctx.lineJoin = 'round'
  function draw(edge: Link, active: boolean) {
    ctx.beginPath()
    let pen = false
    for (const point of edge.points) {
      const p = project(point)
      if (p.z > 0) {
        if (pen) ctx.lineTo(p.x, p.y)
        else ctx.moveTo(p.x, p.y)
      }
      pen = p.z > 0
    }
    ctx.setLineDash(
      edge.mode === 'air'
        ? [8, 5]
        : edge.mode === 'rail'
          ? [5, 2]
          : edge.mode === 'ferry'
            ? [2, 3]
            : [],
    )
    if (active) {
      ctx.strokeStyle = '#071a27'
      ctx.lineWidth = 6
      ctx.stroke()
    }
    ctx.strokeStyle = colors[edge.mode]
    ctx.lineWidth = active ? 3 : 1.6
    ctx.stroke()
  }
  ctx.globalAlpha = 0.55
  for (const edge of layer.background) draw(edge, false)
  ctx.globalAlpha = 1
  for (const edge of layer.active) draw(edge, true)
  ctx.setLineDash([])
  for (const [i, edge] of layer.active.entries()) {
    const p = project(edge.points[0]!)
    if (p.z <= 0) continue
    ctx.beginPath()
    ctx.arc(p.x, p.y, i ? 3 : 6, 0, Math.PI * 2)
    ctx.fillStyle = colors[edge.mode]
    ctx.fill()
  }
  markers(ctx, project, layer)
  ctx.restore()
}
export function fitTrip(links: Link[], pose: Pose, size: Size) {
  const points = links.flatMap((e) => e.points)
  if (!points.length) return
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1])
  const dx = Math.max(...xs) - Math.min(...xs),
    dy = Math.max(...ys) - Math.min(...ys)
  const target = { ...pose, x: Math.min(...xs) + dx / 2, y: Math.min(...ys) + dy / 2, zoom: 1 }
  for (let z = 1; z <= 36; z += 0.25) {
    const r = radius(size, { ...target, zoom: z })
    if (r * dx * span > size.width * 0.76 || r * dy * vertical > size.height * 0.62) break
    target.zoom = z
  }
  return target
}

function markers(ctx: CanvasRenderingContext2D, project: Project, layer: Overlay) {
  const end = layer.active.at(-1)?.points.at(-1)
  if (end) {
    const p = project(end)
    if (p.z > 0) {
      ctx.fillStyle = '#fff'
      ctx.fillRect(p.x - 5, p.y - 5, 10, 10)
    }
  }
  if (layer.cursor) {
    const p = project(layer.cursor)
    if (p.z > 0) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2)
      ctx.fillStyle = '#ffdc59'
      ctx.fill()
      ctx.strokeStyle = '#16202a'
      ctx.lineWidth = 2
      ctx.stroke()
    }
  }
}
