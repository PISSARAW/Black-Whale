import { atlasDistricts, districtPoint } from './atlasDistricts'
import { cityAvenues, type CityAvenue } from './cityAvenues'
import { aspect, type Point } from './geography'
import { offset } from './placeLayout'
import { routeTo } from './terrain'
import { urbanWards, type UrbanWard } from './urbanPlans'
import { worldSites } from './worldPassages'

const connections = new Map<string, Point[]>()
const arrivalConnections = new Map<string, Point[][]>()

function roadAccess(from: Point, destination: Point, bridgeOpen: boolean) {
  const exits = [[0, 0], [2, 0], [0, 2], [-2, 0], [0, -2], [4, 0], [0, 4], [-4, 0], [0, -4]]
  for (const [x, z] of exits) {
    const path = routeTo(from, offset(destination, x, z), bridgeOpen)
    if (path) return path
  }
}

export function cityArrivalRoads(avenue: CityAvenue) {
  const cached = arrivalConnections.get(avenue.town)
  if (cached) return cached
  const district = atlasDistricts.find(({ entry }) => entry === avenue.town)
  const core = district ? districtPoint(district, district.stops[0]) : avenue.ward.point
  const entry = routeTo(avenue.approach, avenue.gate, false)
  const borough = roadAccess(avenue.yard, core, false)
  const roads: Point[][] = []
  if (entry) roads.push([avenue.approach, ...entry])
  if (borough) roads.push([avenue.yard, ...borough])
  arrivalConnections.set(avenue.town, roads)
  return roads
}

export function cityArrivalByName(name: string) {
  return cityAvenues().find(({ ward }) => ward.plan.name === name)?.yard
}

export function cityArrival(point: Point) {
  return cityAvenues().find(({ approach }) => approach.x === point.x && approach.y === point.y)
    ?.yard
}

function nearConnector(point: Point, from: Point, to: Point) {
  const dx = to.x - from.x
  const dz = (to.y - from.y) / aspect
  const x = point.x - from.x
  const z = (point.y - from.y) / aspect
  const span = dx * dx + dz * dz
  if (!span) return false
  const along = Math.max(0, Math.min(1, (x * dx + z * dz) / span))
  return Math.hypot(x - dx * along, z - dz * along) < 1.3
}

export function cityAlongConnector(point: Point) {
  for (const [town, roads] of arrivalConnections) {
    if (roads.some((road) => road.some((to, index) => {
      const from = road[index - 1]
      return from ? nearConnector(point, from, to) : false
    }))) return town
  }
}

export function townRoadPoints(ward: UrbanWard) {
  const cached = connections.get(ward.id)
  if (cached) return cached

  const previous = urbanWards.find((other) => other.town === ward.town && other !== ward)
  const origin = ward.id.endsWith('-1') && previous ? previous.point : worldSites.get(ward.town)!
  const path = roadAccess(origin, ward.point, true)
  const points = path ? [origin, ...path] : []
  connections.set(ward.id, points)
  return points
}
