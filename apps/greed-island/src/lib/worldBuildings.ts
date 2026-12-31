import { shelterRoomAt } from './conicalShelters'
import { aspect, type Point } from '@black-whale/island-kit/geography'
import {
  casinoRoom,
  castleRoom,
  grandFixtures,
  grandInterior,
  grandPartitions,
} from '@black-whale/island-kit/grandInteriors'
import {
  barFixtures,
  barPartitions,
  elenaTower,
  harborInterior,
  harborRoom,
  hitsTowerWall,
  inTower,
  towerStairRails,
} from '@black-whale/island-kit/harborInteriors'
import {
  amandine,
  amandinePartitions,
  antokibaFixtures,
  antokibaInterior,
  antokibaRoom,
  isAntokibaShop,
} from '@black-whale/island-kit/antokibaInteriors'
import {
  antokibaExchange,
  exchangeFixtures,
  exchangeInterior,
  exchangePartitions,
  exchangeRoom,
  isExchangeBuilding,
} from '@black-whale/island-kit/exchangeInteriors'
import { civicInterior, civicFixtures } from '@black-whale/island-kit/civicInteriors'
import { nickesVisit } from '@black-whale/island-kit/narrativeInteriors'
import { atlasRoomDisplay, atlasRoomEntries } from '@black-whale/island-kit/atlasRoomLayout'
import {
  caveEntrance,
  grottoLookoutLevel,
  inCavePassage,
} from '@black-whale/island-kit/relativeTerrain'
import { shisoTower, offset } from '@black-whale/island-kit/placeLayout'
import { buildings, razorGymSite } from '@black-whale/island-kit/settlementLayout'
import { caveau, shopFixtures, spellShop } from '@black-whale/island-kit/shopInteriors'
import { interiorFurniture } from './three/sectors/rooms'
import { etaRoom, razorGym } from '@black-whale/island-kit/visitLayout'
import { buildingPassage } from '@black-whale/island-kit/worldPassages'
import {
  princessHall,
  princessPartitions,
  streetFixtures,
  streetInterior,
  streetRoom,
} from '@black-whale/island-kit/streetInteriors'
import { convertedHouse, urbanRoomAt } from './urbanLayout'
import { urbanRoomLabel } from './urbanInterior'

export type Building = (typeof buildings)[number]
export type Wall = { x: number; z: number; width: number; depth: number }
export type InteriorRoom = Wall & { name: string; entry: string }
type Entrance = NonNullable<ReturnType<typeof buildingPassage>>

const doorWidth = 1.46
const thickness = 0.23

function roomDoorway(entry: string | undefined) {
  return (
    antokibaInterior(entry)?.doorway ??
    exchangeInterior(entry)?.doorway ??
    streetInterior(entry)?.doorway ??
    (entry ? grandInterior(entry)?.doorway : undefined)
  )
}

export function doorwayWidth(site: Building) {
  if (site === razorGymSite) return razorGym.doorWidth
  if (site.label === 'Caveau de Riquewihr') return caveau.doorway
  if (site.label === 'Cartes de sort') return spellShop.doorway
  const entry = buildingPassage(site)?.entry
  return (
    harborInterior(site.label)?.doorway ??
    civicInterior(site.label)?.doorway ??
    roomDoorway(entry) ??
    doorWidth
  )
}

export function shellWalls(site: Building): Wall[] {
  const [width, , depth] = site.size
  const opening = doorwayWidth(site)
  const wing = (width - opening) / 2
  return [
    { x: 0, z: -depth / 2, width, depth: thickness },
    { x: -width / 2 + thickness / 2, z: 0, width: thickness, depth },
    { x: width / 2 - thickness / 2, z: 0, width: thickness, depth },
    { x: -(width + opening) / 4, z: depth / 2, width: wing, depth: thickness },
    { x: (width + opening) / 4, z: depth / 2, width: wing, depth: thickness },
  ]
}

export function partitions(site: Building): Wall[] {
  if (site.label === 'Bar de Bopobo') return barPartitions
  const entry = buildingPassage(site)?.entry
  if (entry === amandine.entry) return amandinePartitions
  if (entry === antokibaExchange.entry) return exchangePartitions
  return entry === princessHall.entry ? princessPartitions : grandPartitions(entry ?? '')
}

export function belongsTo(site: Building, point: Point, margin = 0) {
  if (site.label === elenaTower.label)
    return inTower(point.x - site.center.x, (point.y - site.center.y) / aspect, margin)
  const [width, , depth] = site.size
  return (
    Math.abs(point.x - site.center.x) <= width / 2 + margin &&
    Math.abs(point.y - site.center.y) <= (depth / 2 + margin) * aspect
  )
}

export function etaLevel(point: Point) {
  const z = (point.y - shisoTower.y) / aspect
  const x = Math.abs(point.x - shisoTower.x)
  if (x <= etaRoom.doorWidth / 2 && z >= etaRoom.threshold && z <= 2.31) {
    const step = Math.min(12, Math.max(0, Math.floor((2.3 - z) / 0.1728)))
    return (step + 1) * 0.215 * 0.72
  }
  if (z < etaRoom.threshold && Math.hypot(x, z) < etaRoom.walkingRadius) return etaRoom.floor
}

function atShopFront(site: Building, point: Point) {
  const edge = site.size[2] / 2
  const streetView = civicInterior(site.label) ? 2.45 : 1.18
  const z = (point.y - site.center.y) / aspect
  const x = Math.abs(point.x - site.center.x)
  return z > edge && z < edge + streetView && x < site.size[0] / 2
}

function landmarkRoom(point: Point) {
  const repaire = nickesVisit(point)
  if (repaire) return repaire.entry
  if (shelterRoomAt(point)) return '42'
  if (point.x >= caveEntrance.x - 0.6 && inCavePassage(point)) return '95'
  if (etaLevel(point) !== undefined) return '32'
}

export function visitRoomAt(point: Point, includeShopfront = true) {
  const special = landmarkRoom(point)
  if (special) return special
  const site = inhabitedBuildings.find((building) => belongsTo(building, point))
  const shop =
    site ??
    (includeShopfront
      ? eyeLevelShopfronts.find((building) => atShopFront(building, point))
      : undefined)
  return shop ? buildingPassage(shop)?.entry : urbanRoomAt(point)?.entry
}

export function interiorRooms(site: Building, entrance: Entrance): InteriorRoom[] {
  const [width, , depth] = site.size
  return [
    {
      name: entrance.node ?? entrance.label,
      entry: entrance.entry,
      x: 0,
      z: 0,
      width: width - 0.35,
      depth: depth - 0.35,
    },
  ]
}

function fixtures(room: InteriorRoom) {
  if (atlasRoomEntries.has(room.entry)) {
    const display = atlasRoomDisplay(room.width, room.depth)
    return [
      {
        x: room.x,
        z: room.z + display.z,
        width: display.width,
        depth: display.depth,
        height: 2.26,
      },
    ]
  }
  const sx = room.width / 5.85
  const sz = room.depth / 5.35
  return interiorFurniture(room.name, room.entry)
    .filter(({ blocks, lift }) => blocks ?? !lift)
    .map(({ x, z, size }) => ({
      x: room.x + x * sx,
      z: room.z + z * sz,
      width: size[0] * sx,
      depth: size[2] * sz,
      height: size[1] * 0.92 + 0.07,
    }))
}

function harborFixtures(site: Building) {
  if (site.label === elenaTower.label) return [elenaTower.console, ...towerStairRails]
  if (site.label === 'Bar de Bopobo') return barFixtures
}

function roomFixtures(site: Building, entrance: Entrance) {
  return site === razorGymSite
    ? [razorGym.ring, razorGym.rack]
    : (harborFixtures(site) ??
        antokibaFixtures(entrance.entry) ??
        civicFixtures(site.label) ??
        exchangeFixtures(entrance.entry) ??
        streetFixtures(entrance.entry) ??
        grandFixtures(entrance.entry) ??
        shopFixtures(entrance.entry) ??
        interiorRooms(site, entrance).flatMap(fixtures))
}

function layout(site: Building, entrance: Entrance) {
  const gym = site === razorGymSite
  const sections = site.label === elenaTower.label ? [] : [...shellWalls(site), ...partitions(site)]
  const profile = civicInterior(site.label) ?? harborInterior(site.label)
  const ceiling = profile?.ceiling ?? roomCeiling(entrance.entry)
  const walls = sections.map((wall) => ({
    ...wall,
    height: gym ? razorGym.eaves : ceiling,
  }))
  const furniture = roomFixtures(site, entrance)
  return [...walls, ...furniture].map(({ x, z, width, depth, height }) => ({
    center: offset(site.center, x, z),
    width: width + 0.32,
    depth: depth + 0.32,
    height,
  }))
}

export function roomCeiling(entry: string) {
  if (entry === caveau.entry) return caveau.ceiling
  if (entry === spellShop.entry) return spellShop.ceiling
  return (
    (
      antokibaInterior(entry) ??
      exchangeInterior(entry) ??
      streetInterior(entry) ??
      grandInterior(entry)
    )?.ceiling ?? 2.92
  )
}

const traversable = new Map(
  buildings.flatMap((site) => {
    const entrance = buildingPassage(site)
    return entrance && site.kind !== 'eta' ? [[site, layout(site, entrance)] as const] : []
  }),
)

function inside(point: Point, center: Point, width: number) {
  return Math.abs(point.x - center.x) < width / 2
}

function obstacleHeight(point: Point, walls: ReturnType<typeof layout>) {
  let top = 0
  for (const { center, width, depth, height } of walls) {
    if (inside(point, center, width) && Math.abs(point.y - center.y) < (depth * aspect) / 2) {
      top = Math.max(top, height)
    }
  }
  return top
}

function etaObstacle(point: Point) {
  const { x, z, width, depth, height } = etaRoom.console
  const center = offset(shisoTower, x, z)
  const atConsole =
    inside(point, center, width) && Math.abs(point.y - center.y) < (depth * aspect) / 2
  return atConsole ? height : 0
}

function solidBuildingHeight(site: Building, point: Point) {
  const [width, height, depth] = site.size
  return inside(point, site.center, width + 0.22) &&
    Math.abs(point.y - site.center.y) < ((depth + 0.22) * aspect) / 2
    ? height
    : 0
}

export function buildingObstacleHeight(site: Building, point: Point) {
  const [width, , depth] = site.size
  if (
    !inside(point, site.center, width + 0.65) ||
    Math.abs(point.y - site.center.y) > ((depth + 0.65) * aspect) / 2
  )
    return 0
  if (convertedHouse(site)) return 0
  if (site.kind === 'eta' && etaLevel(point) !== undefined) return etaObstacle(point)
  if (
    site.label === elenaTower.label &&
    hitsTowerWall(point.x - site.center.x, (point.y - site.center.y) / aspect)
  )
    return elenaTower.ceiling
  const walls = traversable.get(site)
  if (!walls) return solidBuildingHeight(site, point)
  return obstacleHeight(point, walls)
}

function buildingRoomAt(site: Building, point: Point) {
  const entrance = buildingPassage(site)!
  const z = (point.y - site.center.y) / aspect
  if (entrance.entry === '85') return castleRoom(point.x - site.center.x, z)
  if (entrance.entry === '57') return casinoRoom(z)
  return (
    harborRoom(entrance.label, z) ??
    antokibaRoom(entrance.entry, z) ??
    exchangeRoom(entrance.entry, z) ??
    streetRoom(entrance.entry, z) ?? {
      entry: entrance.entry,
      name: entrance.node ?? entrance.label,
    }
  )
}

function grottoRoomAt(point: Point) {
  if (typeof grottoLookoutLevel(point) === 'number')
    return { entry: '68', name: 'Belvédère de Soufrabi' }
  if (point.x >= caveEntrance.x - 0.6 && inCavePassage(point))
    return { entry: '95', name: 'Grotte du dieu de la mer' }
}

export function roomAt(point: Point) {
  const repaire = nickesVisit(point)
  if (repaire?.name) return { entry: repaire.entry, name: repaire.name }
  const shelter = shelterRoomAt(point)
  if (shelter) return { entry: '42', name: `Abri conique ${shelter.index + 1}` }
  const grotto = grottoRoomAt(point)
  if (grotto) return grotto
  if (etaLevel(point) === etaRoom.floor) return { entry: '32', name: 'Salle d’Eta' }
  for (const site of inhabitedBuildings) {
    if (!belongsTo(site, point)) continue
    return buildingRoomAt(site, point)
  }
  const urban = urbanRoomAt(point)
  if (urban) return { entry: urban.entry, name: urbanRoomLabel(urban, point) }
}

export const inhabitedBuildings = [...traversable.keys()]

const eyeLevelShopfronts = inhabitedBuildings.filter(
  ({ label }) =>
    isAntokibaShop(label) || isExchangeBuilding(label) || civicInterior(label) !== undefined,
)
