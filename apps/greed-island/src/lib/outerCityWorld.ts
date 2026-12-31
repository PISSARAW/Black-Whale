import { aspect, type Point } from '@black-whale/island-kit/geography'
import {
  cityEntrance,
  cityLimits,
  outerCities,
  type CityDistrict,
  type CityPosition,
  type OuterCityPlan,
} from './outerCities'
import { outerStreetLegs, streetContains } from './outerStreetPlan'

export const outerCityLevel = 2.45
export const boulevardHalfWidth = 9
export const outerCitySideAvenues = [-53, 53]

const point = (x: number, z: number) => ({ x, y: z * aspect })
const layouts = {
  '12': {
    landfall: point(372, 296),
    bends: [point(260, 197), point(273, 188), point(300, 198), point(320, 245), point(346, 296)],
    widths: [7, 9, 10.5, 21, 26, 29, 30],
  },
  '18': {
    landfall: point(372, 66),
    bends: [point(258, 153.5), point(296, 127), point(335, 66)],
    widths: [7, 12, 21, 27, 30],
  },
}

export function outerWorldPoint(city: OuterCityPlan, position: CityPosition): Point {
  const { landfall } = layouts[city.town]
  return { x: landfall.x + position.z - cityLimits.south, y: landfall.y - position.x * aspect }
}

export function outerLocalPoint(city: OuterCityPlan, world: Point): CityPosition {
  const { landfall } = layouts[city.town]
  return { x: (landfall.y - world.y) / aspect, z: cityLimits.south + world.x - landfall.x }
}

export function outerCauseway(city: OuterCityPlan) {
  const { bends } = layouts[city.town]
  return [city.gate, ...bends, outerWorldPoint(city, { x: 0, z: cityLimits.south + 8 })]
}

export type OuterGround = { city: OuterCityPlan; local?: CityPosition }
const causeways = new Map(outerCities.map((city) => [city.id, outerCauseway(city)]))
const streets = new Map(
  outerCities.map((city) => [
    city.id,
    outerStreetLegs(causeways.get(city.id)!, layouts[city.town].widths),
  ]),
)

export function outerStreets(city: OuterCityPlan) {
  return streets.get(city.id)!
}

function onCauseway(city: OuterCityPlan, world: Point) {
  if (world.x < city.gate.x || world.x > layouts[city.town].landfall.x + 8) return false
  return outerStreets(city).some((leg) => streetContains(leg, world))
}

export function outerGroundAt(world: Point): OuterGround | undefined {
  if (world.x < 233) return
  for (const city of outerCities) {
    const local = outerLocalPoint(city, world)
    if (
      Math.abs(local.x) < cityLimits.width &&
      local.z >= cityLimits.south &&
      local.z < cityLimits.north
    )
      return { city, local }
    if (onCauseway(city, world)) return { city }
  }
}

export function outerDistrictAt(ground: OuterGround) {
  if (!ground.local) return
  const z = ground.local.z
  return ground.city.districts.reduce((best, district) =>
    Math.abs(district.z - z) < Math.abs(best.z - z) ? district : best,
  )
}

export function outerCausewayElevated(ground: OuterGround, world: Point) {
  return Boolean(ground.local || gateDistance(ground, world) > 3)
}

function gateDistance({ city: { gate } }: OuterGround, world: Point) {
  return Math.hypot(world.x - gate.x, (world.y - gate.y) / aspect)
}

export function outerDeckHeight(ground: OuterGround, world: Point, base: number) {
  if (ground.local) return outerCityLevel
  const blend = Math.min(1, gateDistance(ground, world) / 22)
  return base + (outerCityLevel - base) * blend
}

export function districtBuildings(district: CityDistrict) {
  const park = district.style === 'gardens' || district.style === 'park'
  return [-1, 1].flatMap((side) =>
    [-26, 26].flatMap((block) =>
      [18, 30, 43, 74, 88].flatMap((x, index) => {
        if (park && index < 2) return []
        const slot = index + Number(side === 1)
        return [{ x: side * x, z: district.z + block, slot, width: 8.6 + (slot % 3), depth: 11 }]
      }),
    ),
  )
}

export function districtTrees(district: CityDistrict) {
  const grove = district.style === 'gardens' || district.style === 'park'
  return [-32, 32].flatMap((center) =>
    [-13.2, 13.2].flatMap((side) =>
      (grove ? [-14, -7, 0, 7, 14] : [-13, 13]).map((x) => ({
        x: center + x,
        z: district.z + side,
        size: grove ? 1.65 : 1.32,
      })),
    ),
  )
}

export function avenueTrees(city: OuterCityPlan) {
  const trees: CityPosition[] = []
  for (let z = -327; z < cityLimits.north - 15; z += 31) {
    if (city.districts.some((district) => Math.abs(z - district.z) < 43)) continue
    for (const x of [-67, -16, 16, 67]) trees.push({ x, z })
  }
  return trees
}

export function districtLandmark(district: CityDistrict) {
  const { z, style } = district
  if (style === 'gardens') return
  if (style === 'park') return { x: 35, z: z + 8, width: 23, depth: 4, height: 0.25 }
  const height = style === 'civic' ? 13 : style === 'terraces' ? 9 : 5
  return { x: 25, z: z + 9, width: style === 'market' ? 19 : 6, depth: 5, height }
}

type Footprint = CityPosition & { width: number; depth: number }
function treeFootprint(tree: CityPosition) {
  return { ...tree, width: 0.6, depth: 0.6 }
}

const footprints = new Map(
  outerCities.map((city) => [
    city.id,
    [
      ...city.districts.flatMap((district) => {
        const landmark = districtLandmark(district)
        return [
          ...districtBuildings(district),
          ...districtTrees(district).map(treeFootprint),
          ...(landmark ? [landmark] : []),
        ]
      }),
      ...avenueTrees(city).map(treeFootprint),
    ],
  ]),
)

export function outerFootprints(city: OuterCityPlan): readonly Footprint[] {
  return footprints.get(city.id) ?? []
}

export function outerFree(ground: OuterGround) {
  const { local, city } = ground
  if (!local) return true
  return !outerFootprints(city).some(
    ({ x, z, width, depth }) =>
      Math.abs(local.x - x) < width / 2 + 0.26 && Math.abs(local.z - z) < depth / 2 + 0.26,
  )
}

export function outerSpawn(city: OuterCityPlan) {
  return outerWorldPoint(city, cityEntrance)
}

function roadAccess(world: Point, ground?: OuterGround) {
  if (!ground) return []
  const road = causeways.get(ground.city.id)!
  if (ground.local) return road
  const gap = (anchor: Point) => Math.hypot(anchor.x - world.x, (anchor.y - world.y) / aspect)
  const closest = road.reduce((best, anchor) => (gap(anchor) < gap(best) ? anchor : best))
  return road.slice(0, road.indexOf(closest) + 1)
}

export function outerRouteAnchors(from: Point, to: Point) {
  const start = outerGroundAt(from)
  const end = outerGroundAt(to)
  if (start?.local && end?.local && start.city === end.city) return []
  const entry = roadAccess(from, start)
  const exit = roadAccess(to, end)
  const connectRoads = () => {
    if (start?.city && start.city === end?.city) {
      if (entry.length <= exit.length) return exit.slice(entry.length - 1)
      return entry.slice(exit.length - 1).reverse()
    }
    return [...entry.slice().reverse(), ...exit]
  }
  return connectRoads()
}
