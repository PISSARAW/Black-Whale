import { atlasDistricts, districtPoint } from '@black-whale/island-kit/atlasDistricts'
import { cityAvenues } from './cityAvenues'
import {
  aiaiPromenadeGate,
  aspect,
  bunzenGateArrival,
  limeiroLowerTownArrival,
  soufrabiCoastalArrival,
  type Point,
} from '@black-whale/island-kit/geography'
import { places } from './island'
import { outerCities } from './outerCities'
import { outerCityNetwork } from './outerCityNetwork'
import { offset } from '@black-whale/island-kit/placeLayout'
import { sectorEntries } from './sectorAtlas'
import { distance, routeTo, walkable } from './terrain'
import { cityArrivalRoads, townLoopRoad, townRoadPoints } from './townRoads'
import { urbanDoor } from './urbanFootprints'
import { urbanLots } from './urbanLayout'
import { townPlans, urbanWards } from './urbanPlans'
import { visitDestination, worldSites } from '@black-whale/island-kit/worldPassages'

const landmarks: Record<string, readonly string[]> = {
  '12': ['33', '34', '35', '36', '39'],
  '13': ['38'],
  '18': ['48', '50', '51', '52'],
  '19': ['bureau-du-port', '54'],
  '20': ['55'],
  '21': ['57', '58'],
  '22': ['66', '64', '65', '67'],
  '23': ['72', '73'],
  '24': ['85'],
}

export type CityStop = {
  id: string
  name: string
  point: Point
  sealed?: boolean
  district?: boolean
}

export type CityRoad = {
  points: Point[]
  width: number
  paved?: boolean
  boulevard?: true
}

const trailEntrances: Partial<Record<string, CityStop>> = {
  '20': { id: 'bunzen-porte', name: 'Passage des piliers', point: bunzenGateArrival },
  '22': { id: 'soufrabi-littoral', name: 'Littoral de Soufrabi', point: soufrabiCoastalArrival },
  '23': { id: 'aiai-promenade', name: 'Promenade d’Aiai', point: aiaiPromenadeGate },
  '24': {
    id: 'limeiro-ville-basse',
    name: 'Ville basse de Limeiro',
    point: limeiroLowerTownArrival,
  },
}

export function districtTown(entry: string) {
  return entry === '48' ? '18' : entry
}

function townStops(id: string): CityStop[] {
  const stops = landmarks[id].flatMap<CityStop>((key) => {
    const point = visitDestination(key)
    if (!point) return []
    const name = key === 'bureau-du-port' ? 'Bureau du port' : (sectorEntries[key]?.name ?? key)
    return [{ id: key, name, point, sealed: key === '85' }]
  })
  const entrance = trailEntrances[id]
  if (entrance) stops.push(entrance)
  const outer = outerCities.find(({ town }) => town === id)
  if (outer) stops.push({ id: outer.id, name: outer.name, point: outer.gate, district: true })
  return stops
}

const landmarkDoors = Object.keys(landmarks).flatMap((town) =>
  townStops(town).map(({ point }) => ({ town, point })),
)

export function cityAtLandmark(point: Point) {
  let town: string | undefined
  let nearest = 2.5
  for (const landmark of landmarkDoors) {
    const gap = distance(landmark.point, point)
    if (gap >= nearest) continue
    town = landmark.town
    nearest = gap
  }
  return town
}

function districtStops(town: string): CityStop[] {
  return atlasDistricts
    .filter(({ entry }) => districtTown(entry) === town)
    .flatMap((area) => {
      const points = area.stops.map((stop) => districtPoint(area, stop))
      const preferred = points[1] ?? points[0]
      const point = walkable(preferred, false)
        ? preferred
        : points.find((node) => walkable(node, false))
      if (!point) return []
      const name = area.entry === '48' ? 'Quartier du rempart' : 'Centre historique'
      return [{ id: area.entry + '-centre', name, point, district: true }]
    })
}

function wardGrid(town: string): CityRoad[] {
  return urbanWards
    .filter((ward) => ward.town === town)
    .flatMap((ward) => {
      const { point, width, depth, streetHalfWidth } = ward
      const surfaceWidth = streetHalfWidth * 2
      return [
        ...[-depth, 0, depth].flatMap((z) =>
          gridRuns(offset(point, -width, z), offset(point, width, z), surfaceWidth),
        ),
        ...[-width, 0, width].flatMap((x) =>
          gridRuns(offset(point, x, -depth), offset(point, x, depth), surfaceWidth),
        ),
      ]
    })
}

function gridRuns(from: Point, to: Point, width: number): CityRoad[] {
  const steps = Math.ceil(distance(from, to) / 0.5)
  const roads: CityRoad[] = []
  let start: Point | undefined
  let end = from
  for (let index = 0; index <= steps; index++) {
    const point = offset(
      from,
      ((to.x - from.x) * index) / steps,
      ((to.y - from.y) * index) / steps / aspect,
    )
    if (walkable(point, false)) {
      start ??= point
      end = point
      continue
    }
    if (start && start !== end) roads.push({ points: [start, end], width, paved: true })
    start = undefined
  }
  if (start && start !== end) roads.push({ points: [start, end], width, paved: true })
  return roads
}

function civicStops(town: string): CityStop[] {
  return urbanLots()
    .filter(({ ward, shop }) => ward.town === town && shop)
    .flatMap((lot) => {
      const point = urbanDoor(lot, 0.52)
      return walkable(point, false) ? [{ id: lot.entry, name: lot.name, point }] : []
    })
}

function connect(point: Point, anchors: Point[]): CityRoad | undefined {
  const nearest = [...anchors].sort((a, b) => distance(a, point) - distance(b, point))
  if (nearest[0] && distance(nearest[0], point) < 0.03) return
  for (const origin of nearest.slice(0, 4)) {
    const path = routeTo(origin, point, false)
    if (path) return { points: [origin, ...path], width: 3.5 }
  }
}

function pathToDistrict(town: string, roads: CityRoad[], anchors: Point[]) {
  for (const area of atlasDistricts.filter(({ entry }) => districtTown(entry) === town)) {
    let origin: Point | undefined
    for (const stop of area.stops) {
      const point = districtPoint(area, stop)
      if (!walkable(point, false)) continue
      if (!origin) {
        if (!attach(point, roads, anchors)) continue
        origin = point
        continue
      }
      const path = routeTo(origin, point, false)
      if (!path) continue
      roads.push({ points: [origin, ...path], width: 3.1 })
      anchors.push(point)
      origin = point
    }
  }
}

function attach(point: Point, roads: CityRoad[], anchors: Point[]) {
  if (anchors.some((anchor) => distance(anchor, point) < 0.03)) return true
  const road = connect(point, anchors)
  if (!road) return false
  roads.push(road)
  anchors.push(point)
  return true
}

function townArrival(town: string) {
  const avenue = cityAvenues().find((candidate) => candidate.town === town)
  const gate = avenue?.gate ?? worldSites.get(town) ?? townPlans[town].center
  const square = avenue?.yard ?? gate
  const roads: CityRoad[] = avenue
    ? [
        { points: [gate, square], width: 3.9, paved: true },
        ...cityArrivalRoads(avenue).map((points) => ({ points, width: 3.3 })),
      ]
    : []
  const stops: CityStop[] = [{ id: town, name: avenue?.name ?? 'Entrée de la ville', point: gate }]
  if (avenue)
    stops.push({ id: town + '-place', name: avenue.square, point: square, district: true })
  return { gate, square, roads, stops }
}

function buildNetwork(town: string): { roads: CityRoad[]; stops: CityStop[] } {
  urbanLots()
  const { gate, square, roads, stops } = townArrival(town)
  const anchors = [square, gate, ...roads.flatMap(({ points }) => points)]
  const wards = urbanWards.filter((ward) => ward.town === town)
  const wardStops = wards.flatMap<CityStop>((ward) => {
    const points = townRoadPoints(ward)
    const point = points.at(-1)
    if (!point) return []
    const boulevard = ward.expansion?.boulevard ? true : undefined
    roads.push({ points, width: ward.streetHalfWidth * 2, boulevard })
    const loop = townLoopRoad(ward)
    if (loop) roads.push({ points: loop, width: ward.streetHalfWidth * 2, boulevard })
    return [{ id: ward.id, name: ward.name, point, district: true }]
  })
  // Each ward joins the public network from the square or a nearby junction.
  for (const stop of wardStops) {
    attach(stop.point, roads, anchors)
  }
  pathToDistrict(town, roads, anchors)
  const destinations = [...districtStops(town), ...townStops(town), ...civicStops(town)]
  for (const stop of destinations) {
    const point = stop.sealed ? places.bridge : stop.point
    attach(point, roads, anchors)
  }
  const outer = outerCityNetwork(town)
  return {
    roads: [...roads, ...wardGrid(town), ...outer.roads],
    stops: [...stops, ...wardStops, ...destinations, ...outer.stops],
  }
}

const networks = new Map<string, ReturnType<typeof buildNetwork>>()

export function cityNetwork(town: string) {
  const cached = networks.get(town)
  if (cached) return cached
  const network = buildNetwork(town)
  networks.set(town, network)
  indexCityRoads(town, network.roads)
  return network
}

export function segmentGap(point: Point, from: Point, to: Point) {
  const dx = to.x - from.x
  const dz = (to.y - from.y) / aspect
  const x = point.x - from.x
  const z = (point.y - from.y) / aspect
  const span = dx * dx + dz * dz
  if (span < 0.0001) return Math.hypot(x, z)
  const t = Math.max(0, Math.min(1, (x * dx + z * dz) / span))
  return Math.hypot(x - dx * t, z - dz * t)
}

type RoadSegment = { town: string; from: Point; to: Point; reach: number }
const roadTiles = new Map<string, RoadSegment[]>()
const roadTileSize = 8
// The return to the island uses a wider boundary than the entrance.
const exitStreetMargin = 1.8

function indexCityRoads(town: string, roads: CityRoad[]) {
  for (const { points, width } of roads) {
    const reach = width / 2 + 0.45
    const indexedReach = reach + exitStreetMargin
    for (let index = 1; index < points.length; index++) {
      const from = points[index - 1]
      const to = points[index]
      const x = [Math.min(from.x, to.x) - indexedReach, Math.max(from.x, to.x) + indexedReach]
      const z = [
        Math.min(from.y, to.y) / aspect - indexedReach,
        Math.max(from.y, to.y) / aspect + indexedReach,
      ]
      const segment = { town, from, to, reach }
      for (
        let col = Math.floor(x[0] / roadTileSize);
        col <= Math.floor(x[1] / roadTileSize);
        col++
      ) {
        for (
          let row = Math.floor(z[0] / roadTileSize);
          row <= Math.floor(z[1] / roadTileSize);
          row++
        ) {
          const key = col + ':' + row
          const list = roadTiles.get(key) ?? []
          list.push(segment)
          roadTiles.set(key, list)
        }
      }
    }
  }
}

export function cityOnRoad(point: Point, preferredTown?: string) {
  let nearest: string | undefined
  let gap = Infinity
  const key = Math.floor(point.x / roadTileSize) + ':' + Math.floor(point.y / aspect / roadTileSize)
  for (const { town, from, to, reach } of roadTiles.get(key) ?? []) {
    const distance = segmentGap(point, from, to)
    if (town === preferredTown && distance <= reach + exitStreetMargin) return town
    if (distance > reach || distance >= gap) continue
    nearest = town
    gap = distance
  }
  return nearest
}
