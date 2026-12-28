import { offshoreRing } from '../../../../../../packages/canon-compiler/src/geography/atlas/voyage'
import { corridors } from '../journey/corridors'
import type { Atlas, XY } from '../types'
import type { Project } from '../sphere'
export function course(atlas: Atlas) {
  const ship = atlas.pins.find((p) => p.id === 'he-115')
  if (!ship || !atlas.pins.some((p) => p.id === 'he-120')) return
  const route = corridors(atlas)[0]
  if (!route) return
  const points: XY[] = []
  for (const [i, a] of route.slice(0, -1).entries()) {
    const b = route[i + 1]!
    for (let j = 0; j < 20; j++)
      points.push([a[0] + ((b[0] - a[0]) * j) / 20, a[1] + ((b[1] - a[1]) * j) / 20])
  }
  points.push(route.at(-1)!)
  return { points, ship: ship.at, boundary: offshoreRing() }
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
