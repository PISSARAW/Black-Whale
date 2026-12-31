import { leg } from '../sphere'
import type { Atlas, XY } from '../../types'
import { distanceKm } from '../../navigation'
import { fromHuman } from '../../survey/frame'
export type Mode = 'road' | 'rail' | 'ferry' | 'air'
export type Stop = { id: number; label: string; at: XY; city: boolean; approximate: boolean }
export type Link = {
  from: number
  to: number
  mode: Mode
  points: XY[]
  km: number
  restricted: boolean
}
export function builder(atlas: Atlas) {
  const nodes = new Map<number, Stop>(),
    edges: Link[] = []
  const cities = new Set(atlas.directory?.filter((d) => d.kind === 'city').map((d) => d.id))
  const available = new Map(
    atlas.pins.filter((p) => /^he-\d+$/.test(p.id)).map((p) => [Number(p.id.slice(3)), p]),
  )
  const pixel = ([x, y]: XY) => fromHuman(atlas, [x / 256, y / 179])
  function stop(id: number) {
    const pin = available.get(id)
    if (!pin) return nodes.get(id)
    return {
      id,
      label: pin.label,
      at: pin.at,
      city: cities.has(pin.id),
      approximate: pin.survey?.precision === 'unknown' || !!pin.estimated,
    }
  }
  // Negative identifiers are model-only docks. Never expose a dock before
  // its shore-side reference is visible in this edition.
  function dock(id: number, anchor: number, point: XY) {
    const place = stop(anchor)
    if (!place) return
    const label = (atlas.fr ? 'Quai simulé · ' : 'Model dock · ') + place.label
    nodes.set(id, { id, label, at: pixel(point), approximate: true, city: false })
    connect('road', { from: anchor, to: id })
  }
  function connect(
    mode: Mode,
    {
      from,
      to,
      via = [],
      restricted = false,
    }: { from: number; to: number; via?: XY[]; restricted?: boolean },
  ) {
    const a = stop(from),
      b = stop(to)
    if (!a || !b || from === to) return
    const points =
      mode === 'air'
        ? leg(a.at, b.at, { count: 32, outer: atlas.outer })
        : [a.at, ...via.map(pixel), b.at]
    const km = points
      .slice(1)
      .reduce((sum, p, i) => sum + distanceKm(points[i]!, p, atlas.outer), 0)
    if (!(km > 0) || !Number.isFinite(km)) return
    nodes.set(from, a)
    nodes.set(to, b)
    edges.push({ from, to, mode, points, km, restricted })
  }
  function line(mode: Mode, ...ids: number[]) {
    for (let i = 1; i < ids.length; i++) connect(mode, { from: ids[i - 1]!, to: ids[i]! })
  }
  return { nodes, edges, connect, line, stop, pixel, dock }
}
export type Builder = ReturnType<typeof builder>
export type Graph = Pick<Builder, 'nodes' | 'edges'>
