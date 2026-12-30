import type { Marker, Snapshot } from './model'
export type Point = { x: number; y: number }
export type Camera = Point & { scale: number }
export type Cluster = Point & { members: Marker[] }
export function camera(size: { width: number; height: number }, offset: Point, zoom: number) {
  const scale = Math.min(size.width / 1000, size.height / 600) * zoom
  return {
    x: (size.width - 1000 * scale) / 2 + offset.x,
    y: (size.height - 600 * scale) / 2 + offset.y,
    scale,
  }
}
export function project(p: Point, view: Camera) {
  return { x: view.x + p.x * view.scale, y: view.y + p.y * view.scale }
}
export function cluster(points: Marker[], view: Camera, priority: string[]) {
  const groups: Cluster[] = []
  const focus = (p: Marker) => priority.includes(p.owner ?? p.id) || priority.includes(p.id)
  const sorted = [...points].sort(
    (a, b) => Number(focus(b)) - Number(focus(a)) || a.id.localeCompare(b.id),
  )
  for (const p of sorted) {
    const xy = project(p, view)
    const overlaps = (g: Cluster) => Math.abs(g.x - xy.x) < 45 && Math.abs(g.y - xy.y) < 45
    // Keep both ends of a planned interaction selectable at room scale.
    if (focus(p) && groups.some(overlaps) && groups.length === 1) {
      const other = groups[0]
      const middle = (other.x + xy.x) / 2
      const direction = xy.x < other.x ? -1 : 1
      other.x = middle - direction * 36
      xy.x = middle + direction * 36
    }
    const group = groups.find(overlaps)
    if (group) group.members.push(p)
    else groups.push({ ...xy, members: [p] })
  }
  return groups
}
export function changes(a: Snapshot, b: Snapshot) {
  const before = new Map(a.markers.map((m) => [m.id, m.locationId]))
  const moves = b.markers.filter((m) => before.get(m.id) !== m.locationId)
  const removed = a.markers.filter((m) => !b.markers.some((n) => n.id === m.id))
  const key = (e: Snapshot['effects'][number]) =>
    JSON.stringify([e.kind, e.abilityId, e.state, e.source, ...e.targets])
  const prior = a.effects.map(key)
  const effects = b.effects.filter((e) => {
    const i = prior.indexOf(key(e))
    if (i === -1) return true
    prior.splice(i, 1)
    return false
  })
  const lost = a.effects.filter((e) => {
    const i = prior.indexOf(key(e))
    if (i === -1) return false
    prior.splice(i, 1)
    return true
  })
  return { moves, removed, effects, lost }
}
export function midpoint(points: Point[]) {
  const [a, b] = points
  return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : a
}
export function span(points: Point[]) {
  const [a, b] = points
  return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
}
