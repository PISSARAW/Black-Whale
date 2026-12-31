import { cityAt } from './cityMap'
import {
  aiai,
  aiaiHisokaTrail,
  aiaiPromenadeArrival,
  aiaiPromenadeGate,
  aiaiSoufrabiTrail,
  antokiba,
  antokibaMasadoraTrail,
  bunzenGateArrival,
  bunzenGateCenter,
  bunzenLimeiroTrail,
  caveShore,
  dorias,
  doriasAiaiTrail,
  doriasTrailArrival,
  doriasWoodsCrossing,
  hisokaBank,
  limeiroMasadoraTrail,
  limeiroLowerTownArrival,
  masadora,
  masadoraBunzenTrail,
  masadoraCheckeredSquare,
  masadoraPortTrail,
  port,
  razorCaveShoreTrail,
  razorLighthouseApproach,
  rubicuta,
  rubicutaTerraceArrival,
  rubicutaDoriasTrail,
  shiso,
  shisoAntokibaTrail,
  shisoRubicutaTrail,
  soufrabi,
  soufrabiCoastalArrival,
  soufrabiLimeiroTrail,
  soufrabiRazorTrail,
  wolfForestCrossing,
  type Point,
} from '@black-whale/island-kit/geography'
import { caveEntrance, caveRoom } from '@black-whale/island-kit/relativeTerrain'
import { distance, routeThroughStreets, routeWithClearance } from './terrain'
import { cityArrivalByName } from './townRoads'
import { visitRoomAt } from './worldBuildings'
import { worldSites } from '@black-whale/island-kit/worldPassages'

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
  {
    points: doriasAiaiTrail,
    stops: {
      '21': 0,
      '58': 1,
      'aiai-gate': doriasAiaiTrail.length - 2,
      '23': doriasAiaiTrail.length - 1,
    },
  },
  {
    points: aiaiSoufrabiTrail,
    stops: { '23': 0, 'aiai-gate': 1, '22': aiaiSoufrabiTrail.length - 1 },
  },
  {
    points: aiaiHisokaTrail,
    stops: { '23': 0, 'aiai-gate': 1, '69': aiaiHisokaTrail.length - 1 },
  },
  {
    points: soufrabiRazorTrail,
    stops: { '22': 0, '67': soufrabiRazorTrail.length - 1 },
  },
  {
    points: soufrabiLimeiroTrail,
    stops: { '22': 0, '24': soufrabiLimeiroTrail.length - 1 },
  },
  {
    points: limeiroMasadoraTrail,
    stops: { '24': 0, '18': limeiroMasadoraTrail.length - 1 },
  },
  {
    points: masadoraBunzenTrail,
    stops: {
      '18': 0,
      'bunzen-gate': masadoraBunzenTrail.length - 2,
      '20': masadoraBunzenTrail.length - 1,
    },
  },
  {
    points: bunzenLimeiroTrail,
    stops: { '20': 0, 'bunzen-gate': 0, '24': bunzenLimeiroTrail.length - 1 },
  },
  {
    points: [...razorCaveShoreTrail, caveEntrance, caveRoom],
    stops: { '67': 0, '68': razorCaveShoreTrail.length - 1, '95': razorCaveShoreTrail.length + 1 },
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

const trailArrivals: Partial<Record<string, Partial<Record<string, Point>>>> = {
  '11': { Antokiba: shisoAntokibaTrail.at(-1)!, Rubicuta: rubicutaTerraceArrival },
  '13': { Dorias: doriasTrailArrival },
  '18': { Limeiro: limeiroLowerTownArrival, Bunzen: bunzenGateArrival },
  '20': { Masadora: masadoraCheckeredSquare, Limeiro: limeiroLowerTownArrival },
  '21': { Rubicuta: rubicutaTerraceArrival, Aiai: aiaiPromenadeArrival },
  '22': { Aiai: aiaiPromenadeArrival, Limeiro: limeiroLowerTownArrival },
  '23': { Dorias: doriasTrailArrival, Soufrabi: soufrabiCoastalArrival },
  '24': {
    Soufrabi: soufrabiCoastalArrival,
    Masadora: masadoraCheckeredSquare,
    Bunzen: bunzenGateArrival,
  },
  '58': { Aiai: aiaiPromenadeArrival },
  '67': { Soufrabi: soufrabiCoastalArrival },
  '69': { Aiai: aiaiPromenadeArrival },
  'aiai-gate': { Dorias: doriasTrailArrival, Soufrabi: soufrabiCoastalArrival },
  'bunzen-gate': { Masadora: masadoraCheckeredSquare, Limeiro: limeiroLowerTownArrival },
}

export function walkingPlace(from: Point, { name, x, y }: Point & { name: string }) {
  const stop = trailStop(from, cityAt(from))
  const arrivals = stop ? trailArrivals[stop] : undefined
  if (arrivals && Object.hasOwn(arrivals, name)) return arrivals[name]!
  return cityArrivalByName(name) ?? { x, y }
}

const guidedArrivals = [
  { point: limeiroLowerTownArrival, town: '24', origins: ['18', '20', '22', 'bunzen-gate'] },
  { point: masadoraCheckeredSquare, town: '18', origins: ['24', '20', 'bunzen-gate'] },
  { point: soufrabiCoastalArrival, town: '22', origins: ['23', 'aiai-gate', '24'] },
  { point: bunzenGateArrival, town: '20', origins: ['18', '24'] },
]

export function guidedMapArrival(from: Point, to: Point) {
  const stop = trailStop(from, cityAt(from))
  if (!stop) return
  const arrival = guidedArrivals.find(
    ({ point, origins }) => origins.includes(stop) && distance(to, point) < 0.001,
  )
  if (arrival) return { point: to, town: arrival.town }
}

const trailLandmarks = [
  { center: razorLighthouseApproach, radius: 1.6, id: '67' },
  { center: caveShore, radius: 0.9, id: '68' },
  { center: caveRoom, radius: 1.6, id: '95' },
  { center: wolfForestCrossing, radius: 1, id: '53' },
  { center: hisokaBank, radius: 1.4, id: '69' },
  { center: doriasWoodsCrossing, radius: 1, id: '58' },
  { center: aiaiPromenadeGate, radius: 0.25, id: 'aiai-gate' },
  { center: bunzenGateCenter, radius: 0.5, id: 'bunzen-gate' },
]

function trailStop(point: Point, town: string | undefined) {
  const landmark = trailLandmarks.find(({ center, radius }) => distance(point, center) < radius)
  if (landmark) return landmark.id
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
  { center: aiai, radius: 6, town: '23' },
  { center: soufrabi, radius: 8, town: '22' },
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
