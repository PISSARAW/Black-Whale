import type { Pose, XY, Atlas } from '../types'
import type { Project } from '../sphere'
import { shoreline } from './coasts'
import { limit, duration } from './waters'
import { sail, track } from './sail'
import { harbour } from './port'
import { surface } from './weather'
export type Overlay = {
  at?: XY
  coast?: boolean
  route?: XY[]
  hours: number
  time: number
  rough: boolean
  end?: number | null
  trace?: XY[]
}
type View = { project: Project; pose: Pose; atlas: Atlas }
type Pen = CanvasRenderingContext2D
function stroke(c: Pen, line: XY[], project: Project) {
  c.beginPath()
  let active = false
  for (const p of track(line)) {
    const v = project(p)
    if (v.z > 0) {
      if (active) c.lineTo(v.x, v.y)
      else c.moveTo(v.x, v.y)
    }
    active = v.z > 0
  }
  c.stroke()
}
function routeLine(c: Pen, route: XY[], v: View) {
  const mark = sail(route, limit)
  c.lineWidth = 2.2
  c.strokeStyle = '#99e7df'
  stroke(c, [...route.slice(0, mark.i + 1), mark.at], v.project)
  c.setLineDash([6, 5])
  c.strokeStyle = '#f5b27c'
  stroke(c, [mark.at, ...route.slice(mark.i + 1)], v.project)
  c.setLineDash([])
  const p = v.project(mark.at)
  if (p.z > 0) {
    c.fillStyle = '#ffd492'
    c.fillRect(p.x - 4, p.y - 4, 8, 8)
  }
  const start = v.project(route[0]!)
  if (start.z > 0) harbour(c, [start.x, start.y], v.pose.zoom)
}
function ship(c: Pen, o: Overlay, v: View) {
  const route = o.route!
  routeLine(c, route, v)
  const now = sail(route, o.hours),
    p = v.project(now.at)
  if (o.end != null && o.end > o.hours) {
    const next = sail(route, o.end)
    c.lineWidth = 9
    c.strokeStyle = '#ffd27677'
    stroke(c, [now.at, ...route.slice(now.i + 1, next.i + 1), next.at], v.project)
  }
  if (p.z <= 0) return
  const a = v.project(route[now.i]!),
    b = v.project(route[now.i + 1]!)
  c.translate(p.x, p.y)
  c.rotate(Math.atan2(b.y - a.y, b.x - a.x))
  surface(c, {
    time: o.time,
    rough: o.rough,
    moving: o.hours > 0 && o.hours < duration,
    zoom: v.pose.zoom,
  })
}
export function overlay(c: Pen, o: Overlay, v: View) {
  c.save()
  c.strokeStyle = '#ffda7d'
  c.lineWidth = 2
  if (o.coast) stroke(c, shoreline(v.atlas), v.project)
  if (o.trace) {
    c.setLineDash([4, 5])
    stroke(c, o.trace, v.project)
    c.setLineDash([])
  }
  if (o.at) {
    const p = v.project(o.at)
    if (p.z > 0) {
      c.beginPath()
      c.arc(p.x, p.y, 13, 0, Math.PI * 2)
      c.stroke()
      c.fillStyle = '#ffda7d'
      c.fillRect(p.x - 3, p.y - 3, 6, 6)
    }
  }
  if (o.route) ship(c, o, v)
  c.restore()
}
