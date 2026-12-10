import { cityAt } from './cityMap'
import {
  antokiba,
  antokibaMasadoraTrail,
  dorias,
  doriasTrailArrival,
  doriasWoodsCrossing,
  masadora,
  masadoraPortTrail,
  port,
  rubicuta,
  rubicutaTerraceArrival,
  rubicutaDoriasTrail,
  shiso,
  shisoAntokibaTrail,
  shisoRubicutaTrail,
  wolfForestCrossing,
  type Point,
} from './geography'
import { distance, routeThroughStreets, routeWithClearance } from './terrain'
import { cityArrivalByName } from './townRoads'
import { visitRoomAt } from './worldBuildings'
import { worldSites } from './worldPassages'

type Walk = Parameters<typeof routeWithClearance>[0]

const regionalTrails = [
  {
    points: masadoraPortTrail,
    stops: {
      '18': 0,
      '53': masadoraPortTrail.indexOf(wolfForestCrossing),
      '19': masadoraPortTrail.length - 1,
    },
  },
  {
    points: rubicutaDoriasTrail,
    stops: {
      '13': 0,
      '58': rubicutaDoriasTrail.indexOf(doriasWoodsCrossing),
      '21': rubicutaDoriasTrail.length - 1,
    },
  },
] satisfies { points: Point[]; stops: Partial<Record<string, number>> }[]

export function walkingPace(point: Point, travellingByVehicle = false) {
  if (visitRoomAt(point)) return 0.21
  if (cityAt(point)) return 0.34
  return travellingByVehicle ? 1 : 0.4
}

function inShiso(point: Point) {
  return distance(point, shiso) < 3.25 || visitRoomAt(point) === '32'
}

export function walkingPlace(from: Point, { name, x, y }: Point & { name: string }) {
  if (name === 'Antokiba' && inShiso(from)) return shisoAntokibaTrail.at(-1)!
  if (name === 'Rubicuta' && inShiso(from)) return rubicutaTerraceArrival
  const stop = trailStop(from, cityAt(from))
  if (name === 'Dorias' && stop === '13') return doriasTrailArrival
  if (name === 'Rubicuta' && stop === '21') return rubicutaTerraceArrival
  return cityArrivalByName(name) ?? { x, y }
}

function trailStop(point: Point, town: string | undefined) {
  if (distance(point, wolfForestCrossing) < 1) return '53'
  if (distance(point, doriasWoodsCrossing) < 1) return '58'
  if (distance(point, doriasTrailArrival) < 1 || distance(point, worldSites.get('57')!) < 1.4)
    return '21'
  if (inShiso(point)) return '11'
  return (
    town ?? trailApproaches.find(({ center, radius }) => distance(point, center) < radius)?.town
  )
}

const trailApproaches = [
  { center: antokibaMasadoraTrail[0], radius: 2, town: '12' },
  { center: antokiba, radius: 8, town: '12' },
  { center: rubicuta, radius: 6, town: '13' },
  { center: masadoraPortTrail[0], radius: 2, town: '18' },
  { center: masadora, radius: 8, town: '18' },
  { center: masadoraPortTrail.at(-1)!, radius: 2, town: '19' },
  { center: port, radius: 6, town: '19' },
  { center: doriasTrailArrival, radius: 2, town: '21' },
  { center: dorias, radius: 6, town: '21' },
]

const westernTrails: Partial<Record<string, Point[]>> = {
  '11-12': shisoAntokibaTrail,
  '11-13': shisoRubicutaTrail,
  '12-18': antokibaMasadoraTrail,
  '11-18': [...shisoAntokibaTrail, ...antokibaMasadoraTrail.slice(1)],
}

function westernTrail(from: string | undefined, to: string | undefined) {
  const outbound = westernTrails[`${from}-${to}`]
  const inbound = westernTrails[`${to}-${from}`]
  return outbound ?? (inbound && [...inbound].reverse())
}

function trailBetween(from: string | undefined, to: string | undefined) {
  const west = westernTrail(from, to)
  if (west) return west
  if (!from || !to || from === to) return
  for (const { points, stops } of regionalTrails) {
    const index: Partial<Record<string, number>> = stops
    const start = index[from]
    const end = index[to]
    if (start === undefined || end === undefined) continue
    const trail = points.slice(Math.min(start, end), Math.max(start, end) + 1)
    return start < end ? trail : trail.reverse()
  }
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
  const trail = trailBetween(trailStop(walk.from, fromTown), trailStop(walk.to, toTown))
  if (trail) return followTrail(walk, trail) ?? routeWithClearance(walk)
  return fromTown && fromTown === toTown ? routeThroughStreets(walk) : routeWithClearance(walk)
}
