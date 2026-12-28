import type { Project } from '../sphere'
import type { XY } from '../types'
export type Diagram = { points: XY[]; path: XY[]; blocked: boolean; pick?: (point: XY) => void }
export function diagram(c: CanvasRenderingContext2D, project: Project, d: Diagram) {
  c.save()
  c.strokeStyle = d.blocked ? '#ff8b76' : '#69ffe7'
  c.lineWidth = 2.5
  c.beginPath()
  let active = false
  for (const p of d.path) {
    const q = project(p)
    if (q.z > 0) {
      if (active) c.lineTo(q.x, q.y)
      else c.moveTo(q.x, q.y)
    }
    active = q.z > 0
  }
  c.stroke()
  c.fillStyle = '#102939'
  c.font = 'bold 11px system-ui'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const [i, p] of d.points.entries()) {
    const q = project(p)
    if (q.z <= 0) continue
    c.beginPath()
    c.arc(q.x, q.y, 10, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    c.save()
    c.fillStyle = '#fff'
    c.fillText(String(i + 1), q.x, q.y)
    c.restore()
  }
  c.restore()
}
