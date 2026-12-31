import { seededRandom } from '../seededRandom'
export { seededRandom } from '../seededRandom'
import * as THREE from 'three'
import { promenadeGrade } from '../aiaiPromenade'
import { outerCityLevel, outerDeckHeight, outerGroundAt } from '../outerCityWorld'
import { shelterRoomAt, type ShelterSite } from '../conicalShelters'
import {
  aiai,
  aiaiPromenadeGate,
  antokiba,
  aspect,
  bunzen,
  caveShore,
  duelPit,
  dorias,
  doriasWoodsCrossing,
  islandDepth,
  islandLength,
  islandWidth,
  limeiro,
  masadora,
  port,
  rockyArea,
  terrainRoutes,
  rubicuta,
  shiso,
  soufrabi,
  type Point,
} from '@black-whale/island-kit/geography'
import {
  banquetGalleryLevel,
  castleStairLevel,
  castleStairs,
} from '@black-whale/island-kit/grandInteriors'
import { civicInterior } from '@black-whale/island-kit/civicInteriors'
import { rubicutaRampCut } from '../rubicutaApproach'
import {
  nickesDaisHeight,
  nickesGrade,
  nickesSection,
} from '@black-whale/island-kit/narrativeInteriors'
import { isExchangeBuilding } from '@black-whale/island-kit/exchangeInteriors'
import { isAntokibaShop } from '@black-whale/island-kit/antokibaInteriors'
import { offset, shisoTower } from '@black-whale/island-kit/placeLayout'
import {
  caveEntrance,
  grottoLookout,
  grottoLookoutLevel,
  hisokaWater,
  hisokaWaterRadius,
} from '@black-whale/island-kit/relativeTerrain'
import { dock, onDock } from '../portDock'
import { distance } from '../terrain'
import { coastDistance, lakeDistance } from '../terrainField'
import { belongsTo, etaLevel, inhabitedBuildings, type Building } from '../worldBuildings'
import { modelPads } from '../terrainModels'
import {
  approachShoreX,
  atlasDistricts,
  districtCoordinates,
  districtGap,
  soufrabiShoreZ,
  soufrabiStreetHeight,
  type AtlasDistrict,
} from '@black-whale/island-kit/atlasDistricts'
import { princessHall, princessStepHeight } from '@black-whale/island-kit/streetInteriors'
import { elenaTower, towerRise } from '@black-whale/island-kit/harborInteriors'
import { limeiroGround } from '@black-whale/island-kit/limeiroGround'
import { raisedEntriesNear, urbanDoor, urbanRoomAt, type UrbanLot } from '../urbanLayout'
import { approachTread } from '../urbanApproach'
import { urbanInteriorRise } from '../urbanInterior'

const { smoothstep, lerp } = THREE.MathUtils
export const lakeLevel = 1.55
export const oceanLevel = 0.23

function hill(gap: number, radius: number) {
  return Math.exp(-((gap / radius) ** 2))
}

export function travelDistance(point: Point) {
  let nearest = Infinity
  for (const route of terrainRoutes) {
    for (let index = 1; index < route.length; index++) {
      const start = route[index - 1]
      const end = route[index]
      const dx = end.x - start.x
      const dz = (end.y - start.y) / aspect
      const fraction = THREE.MathUtils.clamp(
        ((point.x - start.x) * dx + ((point.y - start.y) / aspect) * dz) / (dx * dx + dz * dz),
        0,
        1,
      )
      nearest = Math.min(
        nearest,
        Math.hypot(point.x - start.x - dx * fraction, (point.y - start.y) / aspect - dz * fraction),
      )
    }
  }
  return nearest
}

const populated = [
  shiso,
  antokiba,
  rubicuta,
  masadora,
  dorias,
  port,
  soufrabi,
  aiai,
  bunzen,
  limeiro,
]
const highlands: { center: Point; rise: number; width: number }[] = [
  { center: rockyArea, rise: 10, width: 18 },
  { center: { x: 169, y: 245 }, rise: 15, width: 31 },
  { center: { x: 201, y: 173 }, rise: 17, width: 27 },
  { center: { x: 143, y: 65 }, rise: 23, width: 35 },
  { center: { x: 92, y: 549 }, rise: 12, width: 34 },
  { center: { x: 204, y: 548 }, rise: 13, width: 39 },
]

export function settlementDistance(point: Point) {
  let minimum = Infinity
  for (const site of populated) minimum = Math.min(minimum, distance(site, point))
  return minimum
}

function naturalTerrainHeight(point: Point) {
  const shoreline = coastDistance(point)
  const water = lakeDistance(point)
  const relief = highlands.reduce(
    (sum, { center, rise, width }) => sum + rise * hill(distance(point, center), width),
    0,
  )
  const ripple = 0.6 * Math.sin(point.x * 0.22) * Math.cos(point.y * 0.128)
  const clear = smoothstep(settlementDistance(point), 3, 10)
  const upland = 1.7 + (relief + ripple) * (0.25 + 0.75 * clear)
  const surface = lerp(0.35, upland, smoothstep(shoreline, 0, 8))
  const coast = shoreline > 0 ? surface : Math.max(-2.2, 0.29 + shoreline * 0.85)
  const lakeside = lerp(lakeLevel + 0.12, coast, smoothstep(-water, 0, 7))
  return water > 0 ? lakeLevel + 0.12 - Math.min(water * 0.56, 1.25) : lakeside
}

function terrainHeight(point: Point) {
  const local = atHisokaBank(point, naturalTerrainHeight(point))
  const pit = 1 - smoothstep(distance(point, duelPit), 1.7, 5)
  const cave =
    smoothstep(point.x, caveShore.x, caveEntrance.x) *
    (1 - smoothstep(point.x, 301, 304)) *
    (1 - smoothstep(Math.abs(point.y - caveShore.y) / aspect, 2.5, 3.8))
  const height = lerp(districtHeight(point, paddedHeight(point, local)) - 2.25 * pit, -4.5, cave)
  return castleTerrain(point, height) - rubicutaRampCut(point)
}

function promenadeTerrain(point: Point, height: number) {
  return promenadeGrade(point, height, () => terrainHeight(aiaiPromenadeGate))
}

function atHisokaBank(point: Point, height: number) {
  const radius = hisokaWaterRadius(point)
  if (radius >= 1.55) return height
  const bottom = hisokaWater.level - 0.85 * (1 - smoothstep(radius, 0.45, 1))
  return lerp(bottom, height, smoothstep(radius, 1, 1.55))
}

function paddedHeight(point: Point, natural: number) {
  for (const { center, halfWidth, halfDepth } of modelPads) {
    const gap = Math.max(
      Math.abs(point.x - center.x) - halfWidth,
      Math.abs(point.y - center.y) / aspect - halfDepth,
    )
    if (gap < 2.5) return lerp(naturalTerrainHeight(center), natural, smoothstep(gap, 0, 2.5))
  }
  return natural
}

export function districtFoundation(district: AtlasDistrict) {
  if (district.entry === '22') return oceanLevel + 0.26 * district.scale
  if (district.entry === '48') return lakeLevel
  return naturalTerrainHeight(district.center)
}

function districtHeight(point: Point, height: number) {
  for (const district of atlasDistricts) {
    const gap = districtGap(district, point)
    if (gap >= 2.7) continue
    const [x, z] = districtCoordinates(district, point)
    const edge = smoothstep(gap, 0, 2.7)
    const base = districtFoundation(district)
    switch (district.entry) {
      case '21': {
        const rise = 0.8 * (1 - smoothstep(z, 22, 26))
        return lerp(base + rise * district.scale, height, edge)
      }
      case '22': {
        const shore = soufrabiShoreZ(x)
        const ocean = 1 - smoothstep(coastDistance(point), 0.25, 1.1)
        const grade = lerp(0.055, -0.8, ocean * smoothstep(z - shore, 0, 2))
        return lerp(base + grade * district.scale, height, edge)
      }
      case '24':
        return lerp(base + limeiroGround(x, z) * district.scale, height, edge)
      case '48': {
        const margin = 1 - smoothstep(Math.abs(z), 9, 13)
        const local =
          x < approachShoreX(z) ? base + 0.02 * district.scale : base - 0.4 * district.scale
        return lerp(height, local, margin * (1 - smoothstep(Math.abs(x), 19, 23)))
      }
      default:
        return lerp(base, height, edge)
    }
  }
  return height
}

function districtWalkingSurface(point: Point) {
  const district = atlasDistricts.find(({ entry }) => entry === '22')!
  if (districtGap(district, point) > 0) return undefined
  const level = soufrabiStreetHeight(...districtCoordinates(district, point))
  return level === undefined
    ? undefined
    : districtFoundation(district) + 0.04 + level * district.scale
}

const castleSite = inhabitedBuildings.find(({ label }) => label === 'Château de Limeiro')!

function castleTerrain(point: Point, height: number) {
  const { start, steps, tread, rise } = castleStairs
  const x = Math.abs(point.x - castleSite.center.x)
  const z = (point.y - castleSite.center.y) / aspect - start
  const extent = steps * tread
  if (x > 3.9 || z < 0 || z > extent + 2.2) return height
  const blend = (1 - smoothstep(x, 2.03, 3.9)) * (1 - smoothstep(z, extent, extent + 2.2))
  const base = naturalTerrainHeight(castleSite.center)
  const belowSteps = base - Math.min(steps - 1, z / tread) * rise - 0.12
  return lerp(height, belowSteps, blend)
}

export function foundationHeight(point: Point) {
  return outerSurfaceHeight(point) ?? terrainHeight(point)
}

export function buildingFoundationHeight(site: Building) {
  const nearStreet =
    isAntokibaShop(site.label) ||
    isExchangeBuilding(site.label) ||
    civicInterior(site.label) !== undefined
  const point = nearStreet ? offset(site.center, 0, site.size[2] / 2) : site.center
  return terrainHeight(point)
}

const princessFoundation = inhabitedBuildings.find(
  ({ label }) => label === 'Édifice de la princesse',
)!

function princessApproach(point: Point) {
  const x = point.x - princessFoundation.center.x
  const z = (point.y - princessFoundation.center.y) / aspect
  const step = princessStepHeight(x, z)
  if (step !== undefined) return foundationHeight(princessFoundation.center) + step
}

function princessStepTerrain(point: Point, height: number) {
  const x = Math.abs(point.x - princessFoundation.center.x)
  const z = (point.y - princessFoundation.center.y) / aspect - princessHall.depth / 2
  const { count, rise, tread, width } = princessHall.stairs
  const extent = count * tread
  if (x > width / 2 + 0.8 || z < 0 || z > extent + 1.4) return height
  const blend =
    (1 - smoothstep(x, width / 2, width / 2 + 0.8)) * (1 - smoothstep(z, extent, extent + 1.4))
  const lower = foundationHeight(princessFoundation.center) - (z / tread) * rise - 0.08
  return lerp(height, Math.min(height, lower), blend)
}

const elenaFoundation = inhabitedBuildings.find(({ label }) => label === elenaTower.label)!

export function urbanFloorHeight(lot: UrbanLot) {
  const door = urbanDoor(lot)
  const street = lot.streetFront ? outerSurfaceHeight(door) : undefined
  return (
    (street ?? districtWalkingSurface(door) ?? terrainHeight(door)) + 0.06 + (lot.entryRise ?? 0)
  )
}

export function shelterFloorHeight(site: ShelterSite) {
  const edge = site.radius * 0.85
  const samples = [
    site.center,
    ...[-edge, edge].flatMap((side) => [
      offset(site.center, side, 0),
      offset(site.center, 0, side),
    ]),
  ]
  return Math.max(...samples.map(terrainHeight)) + 0.018
}

function outerSurfaceHeight(point: Point) {
  const outer = outerGroundAt(point)
  if (outer?.local) return outerCityLevel
  if (outer) return outerDeckHeight(outer, point, terrainHeight(outer.city.gate))
}

export function groundHeight(point: Point): number {
  const landmarkHeight = () => {
    const street = outerSurfaceHeight(point)
    if (street !== undefined) {
      const lot = urbanRoomAt(point)
      return lot ? urbanFloorHeight(lot) + urbanInteriorRise(lot, point) : street
    }
    const section = nickesSection(point)
    if (section && section.gap < 0) return nickesFloor(section) + nickesDaisHeight(section)
    const shelter = shelterRoomAt(point)
    if (shelter) return shelterFloorHeight(shelter)
    const lookout = grottoLookoutLevel(point)
    if (typeof lookout === 'number') return grottoLookoutBase() + lookout
    const castleStep = castleStairLevel(
      point.x - castleSite.center.x,
      (point.y - castleSite.center.y) / aspect,
    )
    if (castleStep !== undefined) return foundationHeight(castleSite.center) + castleStep + 0.025
    const galleryLevel = banquetGalleryLevel(
      point.x - castleSite.center.x,
      (point.y - castleSite.center.y) / aspect,
    )
    if (galleryLevel !== undefined)
      return foundationHeight(castleSite.center) + galleryLevel + 0.133
  }
  const landmark = landmarkHeight()
  if (landmark !== undefined) return landmark
  const princessStep = princessApproach(point)
  if (princessStep !== undefined) return princessStep
  const stair = etaLevel(point)
  if (stair !== undefined) return terrainHeight(shisoTower) + stair
  const rise = towerRise(
    point.x - elenaFoundation.center.x,
    (point.y - elenaFoundation.center.y) / aspect,
  )
  if (rise !== undefined) return foundationHeight(elenaFoundation.center) + 0.075 + rise
  const streetHeight = () => {
    const foundation = inhabitedBuildings.find((site) => belongsTo(site, point))
    if (foundation) return buildingFoundationHeight(foundation) + 0.075
    const urban = urbanRoomAt(point)
    if (urban) return urbanFloorHeight(urban) + urbanInteriorRise(urban, point)
    for (const lot of raisedEntriesNear(point)) {
      const tread = approachTread(lot, point)
      if (tread !== undefined) return Math.max(tread + urbanFloorHeight(lot), terrainHeight(point))
    }
    const height = districtWalkingSurface(point) ?? promenadeTerrain(point, terrainHeight(point))
    return onDock(point) ? Math.max(height, dock().height) : height
  }
  return streetHeight()
}

export function grottoLookoutBase(): number {
  const { center, stair } = grottoLookout
  const foot = offset(center, stair.start - 0.1, stair.z)
  return groundHeight(foot)
}

export function worldPoint(point: Point, height = groundHeight(point)) {
  return new THREE.Vector3(point.x - islandWidth / 2, height, point.y / aspect - islandLength / 2)
}

const grass = new THREE.Color('#78954e')
const forest = new THREE.Color('#4c6938')
const track = new THREE.Color('#c0a57b')
const sand = new THREE.Color('#d3bc8b')
const rock = new THREE.Color('#9c8472')
const deep = new THREE.Color('#47756b')
const litter = new THREE.Color('#58563e')
const wolfWoods = { x: 123.6, y: 347.1 }

function terrainColor(point: Point, elevation: number, random: () => number) {
  const patches = 0.5 + 0.5 * (Math.sin(point.x * 0.19) * Math.cos(point.y * 0.13))
  const grit = 0.5 + 0.5 * Math.sin(point.x * 1.75 + point.y * 0.86)
  const path = 1 - smoothstep(travelDistance(point) + grit * 0.19, 0.62, 1.55)
  const rockiness = hill(distance(point, rockyArea), 16) * smoothstep(elevation, 3.2, 10)
  return grass
    .clone()
    .lerp(forest, patches * 0.62)
    .lerp(litter, (1 - smoothstep(distance(point, wolfWoods), 6, 14)) * 0.52)
    .lerp(litter, (1 - smoothstep(distance(point, doriasWoodsCrossing), 1.8, 6.8)) * 0.61)
    .lerp(rock, rockiness * 0.86)
    .lerp(track, path * 0.86)
    .lerp(sand, 1 - smoothstep(Math.min(coastDistance(point), -lakeDistance(point)), 0.15, 3.2))
    .lerp(deep, 1 - smoothstep(elevation, -0.5, 0.25))
    .multiplyScalar(0.92 + random() * 0.13)
}

function paddedInterior(site: Building, point: Point) {
  if (
    isAntokibaShop(site.label) ||
    isExchangeBuilding(site.label) ||
    civicInterior(site.label) !== undefined
  ) {
    const z = (point.y - site.center.y) / aspect
    return z <= site.size[2] / 2 + 0.09 && belongsTo(site, point, 0.77)
  }
  const pad = site.label === 'Bar de Bopobo' || site.label === 'Marché aux poissons' ? 0.62 : 0
  return belongsTo(site, point, pad)
}

function nickesFloor(section: NonNullable<ReturnType<typeof nickesSection>>) {
  return terrainHeight(nickesGrade) + section.level
}

function meshHeight(point: Point) {
  const section = nickesSection(point, 2.2)
  if (section && section.gap < 2.1) {
    const blend = Math.max(smoothstep(section.gap, 1.26, 2.1), smoothstep(-section.z, 10.1, 11.1))
    return lerp(nickesFloor(section) - 0.24, terrainHeight(point), blend)
  }
  const foundation = inhabitedBuildings.find((site) => paddedInterior(site, point))
  if (foundation) return buildingFoundationHeight(foundation) - 0.085
  const urban = urbanRoomAt(point)
  if (urban) return urbanFloorHeight(urban) - 0.12
  const height = promenadeTerrain(point, terrainHeight(point))
  return princessStepTerrain(point, height)
}

export function terrainMesh() {
  const geometry = new THREE.PlaneGeometry(islandWidth, islandLength, islandWidth, islandLength)
  geometry.rotateX(-Math.PI / 2)
  const vertices = geometry.attributes.position
  const colors = new Float32Array(vertices.count * 3)
  const random = seededRandom(407)
  for (let index = 0; index < vertices.count; index++) {
    const point = {
      x: vertices.getX(index) + islandWidth / 2,
      y: vertices.getZ(index) * aspect + islandDepth / 2,
    }
    const elevation = meshHeight(point)
    vertices.setY(index, elevation)
    const { r, g, b } = terrainColor(point, elevation, random)
    colors.set([r, g, b], index * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }),
  )
  mesh.receiveShadow = true
  return mesh
}
