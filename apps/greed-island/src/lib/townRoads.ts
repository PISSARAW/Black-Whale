import { atlasDistricts, districtPoint } from '@black-whale/island-kit/atlasDistricts'
import { cityAvenues, type CityAvenue } from './cityAvenues'
import {
  bunzenGateCenter,
  limeiroLowerTownArrival,
  soufrabiCoastalArrival,
  type Point,
} from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { routeTo } from './terrain'
import { urbanWards, type UrbanWard } from './urbanPlans'
import { worldSites } from '@black-whale/island-kit/worldPassages'

const connections = new Map<string, Point[]>()
const arrivalConnections = new Map<string, Point[][]>()

function roadAccess(from: Point, destination: Point, bridgeOpen: boolean) {
  const exits = [
    [0, 0],
    [2, 0],
    [0, 2],
    [-2, 0],
    [0, -2],
    [4, 0],
    [0, 4],
    [-4, 0],
    [0, -4],
  ]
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
  if (
    [soufrabiCoastalArrival, limeiroLowerTownArrival, bunzenGateCenter].some(
      ({ x, y }) => point.x === x && point.y === y,
    )
  )
    return
  return cityAvenues().find(({ approach }) => approach.x === point.x && approach.y === point.y)
    ?.yard
}

export function townRoadPoints(ward: UrbanWard) {
  const cached = connections.get(ward.id)
  if (cached) return cached

  const previous = urbanWards.find((other) => other.town === ward.town && other !== ward)
  const parent = ward.expansion
    ? urbanWards.find(({ id }) => id === ward.town + '-' + ward.expansion?.from)
    : ward.id.endsWith('-1')
      ? previous
      : undefined
  const origin = parent?.point ?? worldSites.get(ward.town)!
  const path = roadAccess(origin, ward.point, !ward.expansion?.boulevard)
  const points = path ? [origin, ...path] : []
  connections.set(ward.id, points)
  return points
}

export function townLoopRoad(ward: UrbanWard) {
  const link = ward.expansion?.boulevard?.link
  if (link === undefined) return
  const origin = urbanWards.find(({ id }) => id === ward.town + '-' + link)?.point
  if (!origin) return
  const points = roadAccess(origin, ward.point, false)
  if (points) return [origin, ...points]
}
