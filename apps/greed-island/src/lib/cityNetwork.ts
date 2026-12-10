import { atlasDistricts, districtPoint } from './atlasDistricts'
import { cityAvenues } from './cityAvenues'
import { aspect, type Point } from './geography'
import { places } from './island'
import { offset } from './placeLayout'
import { sectorEntries } from './sectorAtlas'
import { distance, routeTo, walkable } from './terrain'
import { cityArrivalRoads, townRoadPoints } from './townRoads'
import { urbanDoor } from './urbanFootprints'
import { urbanLots } from './urbanLayout'
import { townPlans, urbanWards } from './urbanPlans'
import { visitDestination, worldSites } from './worldPassages'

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
}

export function districtTown(entry: string) {
  return entry === '48' ? '18' : entry
}

function townStops(id: string): CityStop[] {
  return landmarks[id].flatMap((key) => {
    const point = visitDestination(key)
    if (!point) return []
    const name = key === 'bureau-du-port' ? 'Bureau du port' : (sectorEntries[key]?.name ?? key)
    return [{ id: key, name, point, sealed: key === '85' }]
  })
}

function districtStops(town: string): CityStop[] {
  return atlasDistricts.filter(({ entry }) => districtTown(entry) === town).flatMap((area) => {
    const points = area.stops.map((stop) => districtPoint(area, stop))
    const preferred = points[1] ?? points[0]
    const point = walkable(preferred, false) ? preferred : points.find((node) => walkable(node, false))
    if (!point) return []
    const name = area.entry === '48' ? 'Quartier du rempart' : 'Centre historique'
    return [{ id: area.entry + '-centre', name, point, district: true }]
  })
}

function wardGrid(town: string): CityRoad[] {
  return urbanWards.filter((ward) => ward.town === town).flatMap(({ point, width, depth }) => [
    ...[-depth, 0, depth].map((z) => ({
      points: [offset(point, -width, z), offset(point, width, z)], width: 3.3, paved: true,
    })),
    ...[-width, 0, width].map((x) => ({
      points: [offset(point, x, -depth), offset(point, x, depth)], width: 3.3, paved: true,
    })),
  ])
}

function civicStops(town: string): CityStop[] {
  return urbanLots().filter(({ ward, shop }) => ward.town === town && shop).flatMap((lot) => {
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
      const path = origin ? routeTo(origin, point, false) : undefined
      if (origin && path) roads.push({ points: [origin, ...path], width: 3.1 })
      anchors.push(point)
      origin = point
    }
  }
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
  if (avenue) stops.push({ id: town + '-place', name: avenue.square, point: square, district: true })
  return { gate, square, roads, stops }
}

function buildNetwork(town: string) {
  urbanLots()
  const { gate, square, roads, stops } = townArrival(town)
  const anchors = [square, gate, ...roads.flatMap(({ points }) => points)]
  const wards = urbanWards.filter((ward) => ward.town === town)
  const wardStops = wards.flatMap<CityStop>((ward) => {
    const points = townRoadPoints(ward)
    const point = points.at(-1)
    if (!point) return []
    roads.push({ points, width: 3.3 })
    return [{ id: ward.id, name: ward.name, point, district: true }]
  })
  // Each ward joins the public network from the square or a nearby junction.
  for (const stop of wardStops) {
    const road = connect(stop.point, anchors)
    if (road) roads.push(road)
    anchors.push(stop.point)
  }
  pathToDistrict(town, roads, anchors)
  const destinations = [...districtStops(town), ...townStops(town), ...civicStops(town)]
  for (const stop of destinations) {
    const point = stop.sealed ? places.bridge : stop.point
    const road = connect(point, anchors)
    if (road) roads.push(road)
    anchors.push(point)
  }
  return {
    roads: [...roads, ...wardGrid(town)],
    stops: [...stops, ...wardStops, ...destinations],
  }
}

const networks = new Map<string, ReturnType<typeof buildNetwork>>()

export function cityNetwork(town: string) {
  const cached = networks.get(town)
  if (cached) return cached
  const network = buildNetwork(town)
  networks.set(town, network)
  return network
}

function segmentGap(point: Point, from: Point, to: Point) {
  const dx = to.x - from.x
  const dz = (to.y - from.y) / aspect
  const x = point.x - from.x
  const z = (point.y - from.y) / aspect
  const span = dx * dx + dz * dz
  if (span < 0.0001) return Math.hypot(x, z)
  const t = Math.max(0, Math.min(1, (x * dx + z * dz) / span))
  return Math.hypot(x - dx * t, z - dz * t)
}

export function cityOnRoad(point: Point) {
  let nearest: string | undefined
  let gap = Infinity
  for (const [town, { roads }] of networks) {
    for (const road of roads) {
      for (let index = 1; index < road.points.length; index++) {
        const distance = segmentGap(point, road.points[index - 1], road.points[index])
        if (distance > road.width / 2 + 0.45 || distance >= gap) continue
        nearest = town
        gap = distance
      }
    }
  }
  return nearest
}
