import { cityAt } from './cityMap'
import {
  antokiba,
  antokibaMasadoraTrail,
  masadora,
  masadoraPortTrail,
  port,
  shiso,
  wolfForestCrossing,
  type Point,
} from './geography'
import { distance, routeThroughStreets, routeWithClearance } from './terrain'
import { visitRoomAt } from './worldBuildings'

type Walk = Parameters<typeof routeWithClearance>[0]

const wolfTrailStops = {
  '18': 0,
  '53': masadoraPortTrail.indexOf(wolfForestCrossing),
  '19': masadoraPortTrail.length - 1,
}

export function walkingPace(point: Point, travellingByVehicle = false) {
  if (visitRoomAt(point)) return 0.21
  if (cityAt(point)) return 0.34
  return travellingByVehicle ? 1 : 0.4
}

function trailStop(point: Point, town: string | undefined) {
  if (distance(point, wolfForestCrossing) < 1) return '53'
  if (town) return town
  if (distance(point, antokibaMasadoraTrail[0]) < 2 || distance(point, antokiba) < 8) return '12'
  if (distance(point, masadoraPortTrail[0]) < 2 || distance(point, masadora) < 8) return '18'
  if (distance(point, masadoraPortTrail.at(-1)!) < 2 || distance(point, port) < 6) return '19'
}

function wolfTrailIndex(stop: string | undefined) {
  return stop && Object.hasOwn(wolfTrailStops, stop)
    ? wolfTrailStops[stop as keyof typeof wolfTrailStops]
    : undefined
}

function trailBetween(from: string | undefined, to: string | undefined) {
  if (from === '12' && to === '18') return antokibaMasadoraTrail
  if (from === '18' && to === '12') return [...antokibaMasadoraTrail].reverse()
  const start = wolfTrailIndex(from)
  const end = wolfTrailIndex(to)
  if (start === undefined || end === undefined || start === end) return
  const trail = masadoraPortTrail.slice(Math.min(start, end), Math.max(start, end) + 1)
  return start < end ? trail : trail.reverse()
}

function followTrail(walk: Walk, waypoints: Point[]) {
  const path: Point[] = []
  let from = walk.from
  for (const to of [...waypoints, walk.to]) {
    if (distance(from, to) < 0.001) continue
    const leg = routeWithClearance({ ...walk, from, to })
    if (!leg) return null
    path.push(...leg)
    from = to
  }
  return path
}

export function planIslandWalk(walk: Walk) {
  const fromTown = cityAt(walk.from)
  const toTown = cityAt(walk.to)
  if (fromTown && fromTown === toTown) return routeThroughStreets(walk)
  const start = trailStop(walk.from, fromTown) ?? departureFromShiso(walk.from)
  const trail = trailBetween(start, trailStop(walk.to, toTown))
  return (trail && followTrail(walk, trail)) ?? routeWithClearance(walk)
}

function departureFromShiso(point: Point) {
  return distance(point, shiso) < 9 ? '12' : undefined
}
