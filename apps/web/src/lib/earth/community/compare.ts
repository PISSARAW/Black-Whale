import type { Project } from '../sphere'
import type { XY } from '../types'
export type Comparison = { point: XY; origin?: XY }
export function compare(ctx: CanvasRenderingContext2D, project: Project, value: Comparison) {
  const p = project(value.point)
  if (p.z <= 0) return
  ctx.save()
  ctx.strokeStyle = '#ffcd62'
  ctx.lineWidth = 3
  ctx.beginPath()
  if (value.origin) {
    const o = project(value.origin)
    if (o.z > 0) {
      ctx.setLineDash([5, 4])
      ctx.moveTo(o.x, o.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }
  ctx.beginPath()
  ctx.arc(p.x, p.y, 11, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
}
