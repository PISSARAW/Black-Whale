import { track } from '../journey/sail'
import {
  offshoreRing,
  onward,
} from '../../../../../../packages/canon-compiler/src/geography/atlas/voyage'
import { corridors } from '../journey/corridors'
import type { Atlas } from '../types'
import type { Project } from '../sphere'
export function course(atlas: Atlas) {
  const ship = atlas.pins.find((p) => p.id === 'he-115')
  if (!ship || !atlas.pins.some((p) => p.id === 'he-120')) return
  const route = corridors(atlas)[0]
  if (!route) return
  const points = track(route)
  return { points, ship: ship.at, boundary: offshoreRing(), continuation: track(onward) }
}
export function chart(
  c: CanvasRenderingContext2D,
  project: Project,
  route: ReturnType<typeof course>,
) {
  if (!route) return
  c.save()
  c.beginPath()
  c.setLineDash([2, 5])
  c.lineWidth = 1.5
  c.strokeStyle = '#8fd7ef'
  let drawing = false
  for (const at of route.boundary) {
    const p = project(at)
    if (p.z > 0) {
      if (drawing) c.lineTo(p.x, p.y)
      else c.moveTo(p.x, p.y)
    }
    drawing = p.z > 0
  }
  c.stroke()
  c.beginPath()
  let active = false
  for (const at of route.points) {
    const p = project(at)
    if (p.z > 0) {
      if (active) c.lineTo(p.x, p.y)
      else c.moveTo(p.x, p.y)
    }
    active = p.z > 0
  }
  c.strokeStyle = '#ffcf79'
  c.lineWidth = 2
  c.setLineDash([6, 5])
  c.stroke()
  c.setLineDash([])
  c.beginPath()
  c.strokeStyle = '#c2aaff'
  c.setLineDash([3, 5])
  let visible = false
  for (const at of route.continuation) {
    const p = project(at)
    if (p.z > 0) {
      if (visible) c.lineTo(p.x, p.y)
      else c.moveTo(p.x, p.y)
    }
    visible = p.z > 0
  }
  c.stroke()
  c.setLineDash([])
  const marker = project(route.ship)
  if (marker.z > 0) {
    c.beginPath()
    c.arc(marker.x, marker.y, 7, 0, Math.PI * 2)
    c.fillStyle = '#143047'
    c.fill()
    c.strokeStyle = '#aaffef'
    c.stroke()
  }
  c.restore()
}
