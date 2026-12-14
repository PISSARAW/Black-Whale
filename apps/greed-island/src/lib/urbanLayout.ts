import { atlasDistricts, districtGap, districtPoint, inDistrictWater } from './atlasDistricts'
import { atlasHomeSites } from './atlasHomeSites'
import { fitCityAvenues } from './cityAvenues'
import { shelterClearings } from './conicalShelters'
import { atlasGroundPatches, atlasPatchPoint } from './atlasGroundLayout'
import { aspect, routes, type Point } from './geography'
import { localLandmarks } from './localLandmarks'
import { offset } from './placeLayout'
import { buildings, parvisPavilionSide } from './settlementLayout'
import { coastDistance, lakeDistance } from './terrainField'
import { modelPads, nickesModelPad, terrainModelObstacle } from './terrainModels'
import {
  type Area,
  type UrbanLot,
  halfExtents,
  insideUrbanLot,
  overlaps,
  urbanDoor,
  urbanFloorRise,
} from './urbanFootprints'
export {
  type UrbanLot,
  insideUrbanLot,
  overlaps,
  urbanDoor,
  urbanDoorWidth,
  urbanFootprintCoordinates,
  urbanFloorRise,
  urbanPoint,
  urbanWall,
} from './urbanFootprints'

import { approachLength } from './urbanApproach'
import { entranceSpace, fitDistrictHouse } from './urbanLotFitting'
import { urbanWards, type UrbanWard } from './urbanPlans'
import { conflictsWithStreet, inUrbanStreet } from './urbanStreetGeometry'
import { outerStreetLots } from './outerStreetLots'
import { buildingPassage, worldSites } from './worldPassages'

const tileSize = 8

type Candidate = {
  ward: UrbanWard
  column: number
  row: number
  division: number
  side: number
}

const landmarks = [...worldSites.values(), ...localLandmarks.map(({ point }) => point)]

const reserved = [
  ...modelPads.map(({ center, halfWidth, halfDepth }) => ({
    center,
    width: halfWidth * 2,
    depth: halfDepth * 2,
  })),
  ...buildings.map(({ center, size: [width, , depth] }) => ({ center, width, depth })),
  ...atlasGroundPatches.map((patch) => ({
    center: atlasPatchPoint(patch),
    width: patch.size[0],
    depth: patch.size[2],
  })),
]

function crossesRoute(point: Point) {
  return routes.some((route) =>
    route.some((end, index) => {
      const start = route[index - 1]
      if (!start) return false
      const dx = end.x - start.x
      const dz = (end.y - start.y) / aspect
      const x = point.x - start.x
      const z = (point.y - start.y) / aspect
      const t = Math.max(0, Math.min(1, (x * dx + z * dz) / (dx * dx + dz * dz)))
      return Math.hypot(x - dx * t, z - dz * t) < 1.35
    }),
  )
}

function safeBuildingPoint(point: Point) {
  return (
    coastDistance(point) > 1.15 &&
    lakeDistance(point) < -1.5 &&
    !atlasDistricts.some((district) => districtGap(district, point) < 1.1) &&
    !landmarks.some(
      (landmark) => Math.hypot(landmark.x - point.x, (landmark.y - point.y) / aspect) < 2.45,
    ) &&
    !crossesRoute(point) &&
    terrainModelObstacle(point) === 0
  )
}

function freeLotPoint(ward: UrbanWard, point: Point) {
  return (
    safeBuildingPoint(point) && !urbanWards.some((other) => conflictsWithStreet(ward, other, point))
  )
}

function canBuild(lot: UrbanLot, placed: UrbanLot[]) {
  if (
    placed.some((other) => overlaps(lot, other)) ||
    reserved.some((other) => overlaps(lot, other))
  )
    return false
  return [-0.5, 0, 0.5].every((x) =>
    [-0.5, 0, 0.5].every((z) =>
      freeLotPoint(lot.ward, offset(lot.center, (lot.width + 0.4) * x, (lot.depth + 0.4) * z)),
    ),
  )
}

function makeLot({ ward, column, row, division, side }: Candidate): UrbanLot {
  const seed = +ward.town * 17 + column * 23 + row * 31 + division * 41 + side * 37
  const { width, depth, plan, streetHalfWidth } = ward
  const bay = (width - 2 * streetHalfWidth - 0.75) / 2
  const x = column * width + streetHalfWidth + 0.32 + (division + 0.5) * bay
  const d = (depth - 2 * streetHalfWidth - 1.12) / 2
  const z = (row + side) * depth + (side ? -1 : 1) * (streetHalfWidth + 0.29 + d / 2)
  const floors = 2 + (seed % 5 > 1 ? 1 : 0) + Number(seed % 11 === 0)
  return {
    ward,
    center: offset(ward.point, x, z),
    width: bay - 0.25,
    depth: d,
    floors,
    height: floors * urbanFloorRise + 0.12,
    name: 'Immeuble',
    entry: `urban-${ward.id}-lot-${column + 1}${row + 1}${division}${side}`,
    facing: side ? 1 : -1,
    color: plan.walls[seed % plan.walls.length],
    roof: plan.roofs[seed % plan.roofs.length],
  }
}

function candidates(ward: UrbanWard) {
  return [-1, 0].flatMap((column) =>
    [-1, 0].flatMap((row) =>
      [0, 1].flatMap((side) =>
        [0, 1].map((division) => makeLot({ ward, column, row, side, division })),
      ),
    ),
  )
}

function chooseRooms(wards: UrbanWard[], placed: UrbanLot[]) {
  for (const ward of wards) {
    const choices = placed
      .filter(
        (lot) =>
          lot.ward === ward &&
          lot.width >= 2.1 &&
          lot.depth >= 1.75 &&
          safeBuildingPoint(urbanDoor(lot, 0.65)),
      )
      .sort((a, b) => Math.abs(a.center.x - ward.point.x) - Math.abs(b.center.x - ward.point.x))
    const rooms =
      ward.expansion?.rooms ??
      (ward.plan.wards.length > 1
        ? ward.plan.rooms.slice(Number(ward.id.at(-1)), Number(ward.id.at(-1)) + 1)
        : ward.plan.rooms)
    for (const [index, lot] of choices.slice(0, rooms.length).entries()) {
      lot.entry = 'urban-' + ward.id + '-' + index
      lot.name = rooms[index]
      lot.shop = true
    }
  }
}

type SettlementBuilding = (typeof buildings)[number]
const oldHouses = new Map<SettlementBuilding, UrbanLot>()

function nearestWard(point: Point) {
  const gap = ({ plan }: UrbanWard) =>
    Math.hypot(plan.center.x - point.x, (plan.center.y - point.y) / aspect)
  return urbanWards.reduce((best, ward) => (gap(ward) < gap(best) ? ward : best))
}

function fitsEntrance(lot: UrbanLot, others: UrbanLot[]) {
  const entrance = urbanDoor(lot, 0.74)
  return (
    coastDistance(entrance) > 0.65 &&
    terrainModelObstacle(entrance) === 0 &&
    clearExistingTerrain(lot) &&
    !others.some((other) => insideUrbanLot(other, entrance, 0.3)) &&
    !buildings.some(
      ({ center, size: [width, , depth] }) =>
        center !== lot.center && insideUrbanLot({ center, width, depth }, entrance, 0.24),
    )
  )
}

function clearExistingTerrain(lot: UrbanLot) {
  const [outside, inside] = [lot.width / 2 - 0.34, lot.width / 4]
  return [-outside, -inside, 0, inside, outside].every((x) =>
    [-0.36, -0.18, 0, 0.18, 0.36].every(
      (z) => terrainModelObstacle(offset(lot.center, x, z * lot.depth)) === 0,
    ),
  )
}

function residentialShell(site: SettlementBuilding) {
  if (site.kind !== 'gable' && site.kind !== 'dome') return undefined
  const [width, , depth] = site.size
  if (buildingPassage(site) || width < 2.25 || depth < 2.15) return undefined
  return parvisPavilionSide(site) === undefined ? site.kind : undefined
}

function convertHouses(placed: UrbanLot[]) {
  for (const [index, site] of buildings.entries()) {
    const shell = residentialShell(site)
    if (!shell) continue
    const [width, height, depth] = site.size
    const ward = nearestWard(site.center)
    const floors = Math.max(1, Math.round(height / urbanFloorRise))
    const lot: UrbanLot = {
      center: site.center,
      width,
      depth,
      floors,
      height: floors * urbanFloorRise + 0.12,
      facing: 1,
      ward,
      entry: 'urban-existing-' + site.center.x + '-' + site.center.y,
      name: site.label ?? 'Maison',
      shell,
      color: ward.plan.walls[index % ward.plan.walls.length],
      roof: ward.plan.roofs[index % ward.plan.roofs.length],
    }
    if (!fitsEntrance(lot, placed)) lot.facing = -1
    if (!fitsEntrance(lot, placed)) continue
    oldHouses.set(site, lot)
    placed.push(lot)
  }
}

const houseNames = {
  home: 'Maison',
  shop: 'Boutique',
  inn: 'Auberge',
  hall: 'Halle publique',
  workshop: 'Atelier',
}

function atlasLot(site: ReturnType<typeof atlasHomeSites>[number]): UrbanLot {
  const [width, , depth] = site.size
  const floors = site.floors ?? 1
  const use = site.use ?? 'home'
  const ward = urbanWards.find(({ town }) => town === site.town)!
  return {
    center: site.point,
    width: Math.max(floors > 1 ? 1.57 : 1.15, width * site.scale),
    depth: Math.max(floors > 1 ? 1.83 : 1.46, depth * site.scale),
    floors,
    height: floors * urbanFloorRise + 0.12,
    angle: Math.round(site.angle / (Math.PI / 2)) * (Math.PI / 2),
    facing: 1,
    entry: 'urban-centre-' + site.key,
    name: site.name ?? houseNames[use],
    shell: site.shell ?? 'gable',
    color: site.wall,
    roof: site.roof,
    ward,
    historic: true,
    entryRise: site.entryRise,
    use,
  }
}

const pedestrianAreas: Area[] = [
  {
    center: nickesModelPad.center,
    width: nickesModelPad.halfWidth * 2,
    depth: nickesModelPad.halfDepth * 2,
    footpath: true,
  },
  ...landmarks.map((center) => ({ center, width: 1.2, depth: 1.2, footpath: true as const })),
  ...atlasDistricts.flatMap((district) =>
    [...district.stops, ...(district.approach ?? [])].map((stop) => ({
      center: districtPoint(district, stop),
      width: 1.35,
      depth: 1.35,
      footpath: true as const,
    })),
  ),
]

function compactCompound(lot: UrbanLot) {
  return { ...lot, width: lot.width * 0.78, depth: lot.depth * 0.78 }
}

function publicApproaches(placed: UrbanLot[]): Area[] {
  const corner = placed.find(({ entry }) => entry === 'urban-centre-23-2')
  const alley = corner
    ? [{ center: urbanDoor(corner, 2.85), width: 4.65, depth: 1.15, footpath: true as const }]
    : []
  const fountain = worldSites.get('66')!
  const plaza: Area = { center: offset(fountain, 0.6, 0.8), width: 4.4, depth: 5.2, footpath: true }
  return [...alley, plaza]
}

const civicEntrances: Area[] = buildings.flatMap((site) => {
  const passage = buildingPassage(site)
  if (passage?.entry !== '15') return []
  return [
    { center: offset(passage.point, 0, 1.5), width: 2.3, depth: 4.5, footpath: true as const },
  ]
})

function districtLots(placed: UrbanLot[], additional = false) {
  const homes = atlasHomeSites()
    .filter((site) => Boolean(site.additional) === additional)
    .map(atlasLot)
  const protectedAreas: Area[] = [
    ...placed,
    ...buildings.map(({ center, size: [width, , depth] }) => ({
      center,
      width: width + 0.65,
      depth: depth + 0.65,
    })),
    ...pedestrianAreas,
    ...civicEntrances,
    ...(additional ? publicApproaches(placed) : []),
  ]
  const doors = placed.map(entranceSpace)
  const fitted: UrbanLot[] = []
  for (const house of homes) {
    const wide = house.width > 4 && house.depth > 4
    const lot =
      fitDistrictHouse(house, protectedAreas, doors) ??
      (wide ? fitDistrictHouse(compactCompound(house), protectedAreas, doors) : undefined)
    if (!lot) continue
    fitted.push(lot)
    protectedAreas.push(lot)
    doors.push(entranceSpace(lot))
  }
  return fitted
}

function finishSettlementHouses(placed: UrbanLot[]) {
  const structures = buildings.map(({ center, size: [width, , depth] }) => ({
    center,
    width: width + 0.4,
    depth: depth + 0.4,
  }))
  const doors = placed.map(entranceSpace)
  for (const site of buildings) {
    if (oldHouses.has(site) || buildingPassage(site) || site.kind === 'wall') continue
    const lot = fitSettlementHouse(
      site,
      [
        ...placed,
        ...pedestrianAreas,
        ...civicEntrances,
        ...structures.filter((area) => area.center !== site.center),
      ],
      doors,
    )
    if (!lot) continue
    placed.push(lot)
    doors.push(entranceSpace(lot))
    oldHouses.set(site, lot)
  }
}

function settlementUse(site: SettlementBuilding, pavilion: ReturnType<typeof parvisPavilionSide>) {
  if (pavilion !== undefined || site.label?.includes('Bureau')) return 'workshop'
  if (site.label?.includes('Maison commune') || site.kind === 'turret') return 'hall'
  return 'home'
}

function settlementHouseName(
  site: SettlementBuilding,
  pavilion: ReturnType<typeof parvisPavilionSide>,
) {
  return (
    site.label ?? (pavilion ? 'Pavillon du parvis' : site.kind === 'turret' ? 'Tourelle' : 'Maison')
  )
}

function fitSettlementHouse(site: SettlementBuilding, reserved: Area[], doors: Area[]) {
  const ward = nearestWard(site.center)
  const [width, height, depth] = site.size
  const floors = Math.max(1, Math.round(height / urbanFloorRise))
  const pavilion = parvisPavilionSide(site)
  const color = pavilion ? (pavilion < 0 ? '#e1e9e6' : '#e4a0b0') : ward.plan.walls[0]
  const roof = pavilion ? (pavilion < 0 ? '#6aaec8' : '#df7d9e') : ward.plan.roofs[0]
  return fitDistrictHouse(
    {
      center: site.center,
      width,
      depth,
      floors,
      height: floors * urbanFloorRise + 0.12,
      ward,
      facing: 1,
      entry: 'urban-existing-' + site.center.x + '-' + site.center.y,
      name: settlementHouseName(site, pavilion),
      use: settlementUse(site, pavilion),
      shell: site.kind === 'dome' ? 'dome' : site.kind === 'turret' ? 'hip' : 'gable',
      color,
      roof,
      historic: true,
    },
    reserved,
    doors,
  )
}

function addWardLots(wards: UrbanWard[], placed: UrbanLot[]) {
  for (const ward of wards) {
    if (ward.expansion?.boulevard?.park) continue
    for (const lot of candidates(ward)) if (canBuild(lot, placed)) placed.push(lot)
  }
  chooseRooms(wards, placed)
}

function buildLots() {
  const placed: UrbanLot[] = []
  addWardLots(
    urbanWards.filter((ward) => !ward.expansion),
    placed,
  )
  convertHouses(placed)
  placed.push(...districtLots(placed))
  finishSettlementHouses(placed)
  placed.push(...districtLots(placed, true))
  placed.push(
    ...fitCityAvenues(worldSites, {
      terrain: (point) =>
        coastDistance(point) > 0.6 &&
        lakeDistance(point) < -0.5 &&
        !inDistrictWater(point) &&
        terrainModelObstacle(point) === 0,
      building: (point) =>
        coastDistance(point) > 1.15 &&
        lakeDistance(point) < -1.1 &&
        !inDistrictWater(point) &&
        !crossesRoute(point) &&
        terrainModelObstacle(point) === 0,
      reserved: [
        ...placed,
        ...civicEntrances,
        ...pedestrianAreas,
        ...shelterClearings,
        ...buildings.map(({ center, size: [width, , depth] }) => ({ center, width, depth })),
      ],
    }),
  )
  addWardLots(
    urbanWards.filter((ward) => ward.expansion && !ward.expansion.boulevard),
    placed,
  )
  addWardLots(
    urbanWards.filter((ward) => ward.expansion?.boulevard),
    placed,
  )
  return [...placed, ...outerStreetLots(placed, reserved)]
}

let lots: UrbanLot[] | undefined
const tiles = new Map<string, UrbanLot[]>()
function tileKey(x: number, z: number) {
  return Math.floor(x / tileSize) + ':' + Math.floor(z / tileSize)
}

export function urbanLots() {
  if (lots) return lots
  lots = buildLots()
  for (const lot of lots) {
    const x = lot.center.x
    const z = lot.center.y / aspect
    const [halfX, halfZ] = halfExtents(lot)
    const margin = Math.max(1.5, approachLength(lot))
    const minX = Math.floor((x - halfX - margin) / tileSize)
    const maxX = Math.floor((x + halfX + margin) / tileSize)
    const minZ = Math.floor((z - halfZ - margin) / tileSize)
    const maxZ = Math.floor((z + halfZ + margin) / tileSize)
    for (let tx = minX; tx <= maxX; tx++) {
      for (let tz = minZ; tz <= maxZ; tz++) {
        const key = tx + ':' + tz
        const list = tiles.get(key) ?? []
        if (!list.includes(lot)) list.push(lot)
        tiles.set(key, list)
      }
    }
  }
  return lots
}

function nearLots(point: Point) {
  urbanLots()
  return tiles.get(tileKey(point.x, point.y / aspect)) ?? []
}

export function raisedEntriesNear(point: Point) {
  return nearLots(point).filter((lot) => lot.entryRise !== undefined)
}

export function urbanRoomAt(point: Point) {
  return urbanPlotAt(point)
}

export function convertedHouse(site: SettlementBuilding) {
  urbanLots()
  return oldHouses.get(site)
}

export function urbanPlotAt(point: Point, margin = 0) {
  return nearLots(point).find((lot) => insideUrbanLot(lot, point, margin))
}

export function urbanPavingAt(point: Point) {
  return urbanWards.some((ward) => inUrbanStreet(ward, point))
}

export function urbanWardAt(point: Point) {
  return urbanWards.find((ward) =>
    insideUrbanLot(
      { center: ward.point, width: ward.width * 2, depth: ward.depth * 2 },
      point,
      ward.streetHalfWidth,
    ),
  )
}
