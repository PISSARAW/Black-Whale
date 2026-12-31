import { atlasDistricts, districtGap } from '@black-whale/island-kit/atlasDistricts'
import { cityAvenueAt } from './cityAvenues'
import {
  cityAtLandmark,
  cityNetwork,
  cityOnRoad,
  districtTown,
  segmentGap,
  type CityRoad,
  type CityStop,
} from './cityNetwork'
import {
  aiaiSoufrabiTrail,
  aspect,
  doriasTrailArrival,
  soufrabiCoastalArrival,
  type Point,
} from '@black-whale/island-kit/geography'
import { offset } from '@black-whale/island-kit/placeLayout'
import { outerGroundAt } from './outerCityWorld'
import { outerCityNetwork } from './outerCityNetwork'
import { buildings } from '@black-whale/island-kit/settlementLayout'
import { distance } from './terrain'
import { convertedHouse, urbanLots, urbanPlotAt, urbanWardAt } from './urbanLayout'
import { townPlans } from './urbanPlans'
import { buildingPassage } from '@black-whale/island-kit/worldPassages'

type MapBuilding = {
  center: Point
  width: number
  depth: number
  angle?: number
  roof: string
}

type CityMap = {
  name: string
  buildings: MapBuilding[]
  roads: CityRoad[]
  stops: CityStop[]
  bounds: { left: number; top: number; width: number; height: number }
}

export function cityPlanLabel(name: string) {
  return /^a/i.test(name) ? `Plan d’${name}` : `Plan de ${name}`
}

function districtTownAt(point: Point) {
  const district = atlasDistricts.find((area) => districtGap(area, point) <= 0)
  return district && districtTown(district.entry)
}

function mappedTownAt(point: Point) {
  if (atDoriasTrailArrival(point)) return '21'
  return (
    cityAtLandmark(point) ??
    cityAvenueAt(point)?.town ??
    districtTownAt(point) ??
    cityOnRoad(point) ??
    urbanWardAt(point)?.town
  )
}

function atDoriasTrailArrival(point: Point) {
  return distance(point, doriasTrailArrival) < 1.6
}

export function cityAt(point: Point, preferredTown?: string) {
  const outer = outerGroundAt(point)
  if (outer) return outer.city.town
  if (atDoriasTrailArrival(point)) return '21'
  // Nearby towns can share a stretch of road. Keep the current plan on that stretch.
  if (preferredTown && cityOnRoad(point, preferredTown) === preferredTown) return preferredTown
  return urbanPlotAt(point, 0.35)?.ward.town ?? mappedTownAt(point)
}

export function cityPlanAt(point: Point, currentTown?: string) {
  // An isolated building can retain its town's plan but should not open a different plan.
  const town =
    currentTown && cityAt(point, currentTown) === currentTown ? currentTown : mappedTownAt(point)
  // The regional trail brushes isolated stretches of Soufrabi before the quayside entrance.
  if (town === '22' && onSoufrabiApproach(point)) return
  return town
}

function onSoufrabiApproach(point: Point) {
  if (distance(point, soufrabiCoastalArrival) <= 3.5) return false
  return aiaiSoufrabiTrail.some(
    (end, index) => index > 0 && segmentGap(point, aiaiSoufrabiTrail[index - 1], end) < 1.6,
  )
}

function townBuildings(town: string, stops: CityStop[]): MapBuilding[] {
  const localLots = urbanLots().filter(({ ward }) => ward.town === town)
  const landmarks = new Set(stops.map(({ id }) => id))
  const civic = buildings.flatMap((site) => {
    const entrance = buildingPassage(site)
    if (!entrance || convertedHouse(site)) return []
    const id = site.label === 'Bureau du port' ? 'bureau-du-port' : entrance.entry
    if (!landmarks.has(id)) return []
    const [width, , depth] = site.size
    return [{ center: site.center, width, depth, roof: townPlans[town].roofs[0] }]
  })
  return [...localLots, ...civic, ...outerCityNetwork(town).buildings]
}

function footprintCorners(building: MapBuilding) {
  const angle = building.angle ?? 0
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  return [-0.5, 0.5].flatMap((side) =>
    [-0.5, 0.5].map((end) => {
      const x = building.width * side
      const z = building.depth * end
      return offset(building.center, x * cosine + z * sine, z * cosine - x * sine)
    }),
  )
}

function cityBounds(points: Point[]): CityMap['bounds'] {
  const xs = points.map(({ x }) => x)
  const zs = points.map(({ y }) => y / aspect)
  const left = Math.min(...xs) - 5
  const top = Math.min(...zs) - 5
  return { left, top, width: Math.max(...xs) + 5 - left, height: Math.max(...zs) + 5 - top }
}

const maps = new Map<string, CityMap>()

export function cityMap(id: string) {
  const existing = maps.get(id)
  if (existing) return existing
  const plan = townPlans[id]
  const { roads, stops } = cityNetwork(id)
  const buildings = townBuildings(id, stops)
  const map = {
    name: plan.name,
    buildings,
    roads,
    stops,
    bounds: cityBounds([
      ...buildings.flatMap(footprintCorners),
      ...roads.flatMap(({ points }) => points),
      ...stops.map(({ point }) => point),
    ]),
  }
  maps.set(id, map)
  return map
}
