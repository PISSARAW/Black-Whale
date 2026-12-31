import type { Atlas, Pose, XY } from '../types'
import type { Overlay } from '../journey/overlay'
import { orbit, approach, flight, type Style } from './camera'
import { tour } from './tour'
import { voyage } from './voyage'
export type Options = {
  style: Style
  zoom: number
  duration: number
  hold: number
  labels: boolean
  coordinates: boolean
  journeys: boolean
  rough: boolean
}
export type Shot = {
  pose: Pose
  overlay?: Overlay
  labels: boolean
  coordinates: boolean
  journeys: boolean
}
export function timeline(atlas: Atlas, ids: string[], options: Options) {
  const { style, zoom, duration, hold } = options
  if (invalidOptions(options)) return
  const points = waypoints(atlas, ids)
  if (!points) return
  const a = points[0],
    b = points[1]
  const ship = voyage(atlas, zoom, options.rough)
  if (style === 'voyage' ? !ship : !a) return
  if ((style === 'flight' || style === 'tour') && !b) return
  const path = b ? tour(points, zoom, hold) : undefined
  const fly = b ? flight(a!, b, zoom) : undefined
  function camera(t: number) {
    switch (style) {
      case 'orbit':
        return orbit(a!, zoom, t)
      case 'approach':
        return approach(a!, zoom, t)
      case 'flight':
        return fly!(t)
      case 'tour':
        return path!(t)
      default:
        return ship!(t, t * duration).pose
    }
  }
  return (seconds: number): Shot => {
    const t = Math.max(0, Math.min(1, seconds / duration))
    return {
      pose: camera(t),
      labels: options.labels,
      coordinates: options.coordinates,
      journeys: options.journeys,
      overlay: style === 'voyage' ? ship!(t, t * duration).overlay : undefined,
    }
  }
}

function invalidOptions({ zoom, duration, hold }: Options) {
  if (
    ![zoom, duration, hold].every(Number.isFinite) ||
    zoom < 1 ||
    zoom > 32 ||
    duration < 2 ||
    duration > 120
  )
    return true
  return false
}

function waypoints(atlas: Atlas, ids: string[]) {
  if (ids.length > 32) return
  const pins = new Map(atlas.pins.map((p) => [p.id, p.at]))
  const points: XY[] = []
  for (const id of ids) {
    const p = pins.get(id)
    if (!p) return
    points.push(p)
  }
  return points
}
