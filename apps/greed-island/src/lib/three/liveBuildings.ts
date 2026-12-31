import * as THREE from 'three'
import {
  doorwayWidth,
  interiorRooms,
  type InteriorRoom,
  partitions,
  roomCeiling,
  shellWalls,
  type Building,
} from '../worldBuildings'
import type { buildingPassage } from '@black-whale/island-kit/worldPassages'
import { fishShop, princessHall, streetInterior } from '@black-whale/island-kit/streetInteriors'
import { amandine, antokibaInterior, wigAndPen } from '@black-whale/island-kit/antokibaInteriors'
import {
  antokibaExchange,
  exchangeInterior,
  masadoraExchange,
} from '@black-whale/island-kit/exchangeInteriors'
import { civicInterior, commonHouse, portOffice } from '@black-whale/island-kit/civicInteriors'
import { goreinuRestaurant } from '@black-whale/island-kit/narrativeInteriors'
import { buildLiveGoreinuRestaurant, goreinuTrim, goreinuWall } from './liveGoreinuRestaurant'
import { caveau, spellShop } from '@black-whale/island-kit/shopInteriors'
import { doriasCasino, grandInterior, limeiroCastle } from '@black-whale/island-kit/grandInteriors'
import { bopoboBar, elenaTower, harborInterior } from '@black-whale/island-kit/harborInteriors'
import { addAtlasCastleExterior, atlasFurniture, atlasShopfront } from './atlasRoomModels'
import { markAtlasModel } from './atlasPlacement'
import { buildPlayableChamber } from '@black-whale/island-kit/three/atlasPlaces/salle-eta'
import { buildTower, clearEtaPassage } from './atlasPlaces/shiso'
import { buildEtaStair } from './etaStair'
import { interiorPortal } from './interiorPortals'
import { barTrim, barWall, buildLiveBopobo } from './liveBopobo'
import { makeElenaTower } from './liveElena'
import { buildLiveCasino, casinoWall } from './liveDorias'
import { buildLiveCastle, castleWall } from './liveLimeiro'
import {
  buildLiveFishShop,
  buildLivePrincessHall,
  buildPrincessRoof,
  fishWall,
  princessWall,
  streetApproach,
} from './liveStreetInteriors'
import {
  amandineTrim,
  amandineWall,
  buildLiveAmandine,
  buildLiveWigAndPen,
  wigTrim,
  wigWall,
} from './liveAntokibaShops'
import {
  antokibaExchangeTrim,
  antokibaExchangeWall,
  buildLiveAntokibaExchange,
  buildLiveMasadoraExchange,
  buildMasadoraExchangeRoof,
  masadoraExchangeTrim,
  masadoraExchangeWall,
} from './liveExchanges'
import {
  buildLiveCommonHouse,
  buildLivePortOffice,
  houseWall,
  officeTrim,
  officeWall,
} from './liveCivicInteriors'
import { buildLiveCaveau, buildLiveSpellShop } from './liveShops'
import { box, guideSign } from '@black-whale/island-kit/three/props'
import { furnishInterior } from './sectors/rooms'
import { sectorSpace } from './sectors/space'
import { buildingFoundationHeight, foundationHeight, worldPoint } from './terrainSurface'

type Entrance = NonNullable<ReturnType<typeof buildingPassage>>
type Mat = THREE.Material

function roofShape(width: number, depth: number) {
  const triangle = new THREE.Shape()
    .moveTo(-width / 2, 0)
    .lineTo(0, width * 0.24)
    .lineTo(width / 2, 0)
    .closePath()
  return new THREE.ExtrudeGeometry(triangle, { depth, bevelEnabled: false }).translate(
    0,
    0,
    -depth / 2,
  )
}

function shell(
  site: Building,
  root: THREE.Group,
  {
    wall,
    trim,
    ceiling,
    portalHeight,
  }: {
    wall: Mat
    trim: Mat
    ceiling: number
    portalHeight?: number
  },
) {
  const [, , depth] = site.size
  const opening = doorwayWidth(site)
  const doorTop = 2.34
  for (const section of [...shellWalls(site), ...partitions(site)]) {
    root.add(
      box([section.width, ceiling, section.depth], wall, [section.x, ceiling / 2, section.z]),
    )
  }
  root.add(box([opening + 0.14, 0.09, 0.55], trim, [0, 0.042, depth / 2]))
  if (portalHeight) {
    root.add(
      interiorPortal(
        { axis: 'z', x: 0, z: depth / 2, opening, height: portalHeight },
        { ceiling, wall, trim },
      ),
    )
    return
  }
  root.add(
    box([opening + 0.09, ceiling - doorTop, 0.23], wall, [0, (ceiling + doorTop) / 2, depth / 2]),
    box([0.11, doorTop, 0.33], trim, [-opening / 2, doorTop / 2, depth / 2]),
    box([0.11, doorTop, 0.33], trim, [opening / 2, doorTop / 2, depth / 2]),
  )
}

function archOverDoor(site: Building, wall: Mat) {
  const radius = spellShop.doorway / 2 + 0.035
  const spring = 2.32 - radius
  const shape = new THREE.Shape()
    .moveTo(-radius, spring)
    .lineTo(-radius, 2.39)
    .lineTo(radius, 2.39)
    .lineTo(radius, spring)
    .absarc(0, spring, radius, 0, Math.PI, false)
    .closePath()
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.36,
    bevelEnabled: false,
    curveSegments: 22,
  })
  const arch = new THREE.Mesh(geometry, wall)
  arch.position.z = site.size[2] / 2 - 0.18
  arch.castShadow = true
  arch.receiveShadow = true
  return arch
}

function putFurniture(root: THREE.Group, room: InteriorRoom) {
  if (atlasFurniture(root, room)) return
  const furnishing = sectorSpace()
  furnishInterior(furnishing, room.name, room.entry)
  furnishing.root.scale.set(room.width / 5.85, 0.92, room.depth / 5.35)
  furnishing.root.position.set(room.x, 0.065, room.z)
  root.add(furnishing.root)
}

function roofFor(site: Building, material: Mat, ceiling: number) {
  const [width, , depth] = site.size
  const dome = site.kind === 'dome'
  const geometry = dome
    ? new THREE.SphereGeometry(width / 2 + 0.16, 16, 9, 0, Math.PI * 2, 0, Math.PI / 2)
    : roofShape(width + 0.37, depth + 0.38)
  const roof = new THREE.Mesh(geometry, material)
  roof.position.y = ceiling
  if (dome) roof.scale.z = depth / width
  roof.castShadow = true
  return roof
}

const caveauWall = new THREE.MeshStandardMaterial({ color: '#b79373', roughness: 0.92 })
const spellWall = new THREE.MeshStandardMaterial({ color: '#e5cdaa', roughness: 0.84 })
const ceilingPlaster = new THREE.MeshStandardMaterial({ color: '#b6a48c', roughness: 0.94 })
const interiorWalls: Partial<Record<string, Mat>> = {
  [bopoboBar.entry]: barWall,
  [fishShop.entry]: fishWall,
  [amandine.entry]: amandineWall,
  [wigAndPen.entry]: wigWall,
  [commonHouse.entry]: houseWall,
  [portOffice.entry]: officeWall,
  [goreinuRestaurant.entry]: goreinuWall,
  [antokibaExchange.entry]: antokibaExchangeWall,
  [masadoraExchange.entry]: masadoraExchangeWall,
  [princessHall.entry]: princessWall,
  [caveau.entry]: caveauWall,
  [spellShop.entry]: spellWall,
  [doriasCasino.entry]: casinoWall,
  [limeiroCastle.entry]: castleWall,
}
const interiorTrims: Partial<Record<string, Mat>> = {
  [bopoboBar.entry]: barTrim,
  [amandine.entry]: amandineTrim,
  [wigAndPen.entry]: wigTrim,
  [portOffice.entry]: officeTrim,
  [goreinuRestaurant.entry]: goreinuTrim,
  [antokibaExchange.entry]: antokibaExchangeTrim,
  [masadoraExchange.entry]: masadoraExchangeTrim,
}
const detailedInteriors: Partial<Record<string, (site: Building) => THREE.Group>> = {
  [bopoboBar.entry]: buildLiveBopobo,
  [fishShop.entry]: buildLiveFishShop,
  [amandine.entry]: buildLiveAmandine,
  [wigAndPen.entry]: buildLiveWigAndPen,
  [commonHouse.entry]: buildLiveCommonHouse,
  [portOffice.entry]: buildLivePortOffice,
  [goreinuRestaurant.entry]: buildLiveGoreinuRestaurant,
  [antokibaExchange.entry]: buildLiveAntokibaExchange,
  [masadoraExchange.entry]: buildLiveMasadoraExchange,
  [princessHall.entry]: buildLivePrincessHall,
  [caveau.entry]: buildLiveCaveau,
  [spellShop.entry]: buildLiveSpellShop,
  [doriasCasino.entry]: buildLiveCasino,
  [limeiroCastle.entry]: buildLiveCastle,
}

function buildingRoof(site: Building, entry: string, cover: { material: Mat; ceiling: number }) {
  if (entry === princessHall.entry) return markAtlasModel(buildPrincessRoof(), entry)
  if (entry === masadoraExchange.entry) return markAtlasModel(buildMasadoraExchangeRoof(), entry)
  return roofFor(site, cover.material, cover.ceiling)
}

function addBuildingSign(root: THREE.Group, site: Building, entrance: Entrance) {
  const [width, , depth] = site.size
  const { entry } = entrance
  const sign = guideSign({
    label: site.label ?? entrance.label,
    arrow: '↑',
    width: 1.75,
    color: '#50413e',
  })
  const signX =
    entry === princessHall.entry ||
    entry === fishShop.entry ||
    exchangeInterior(entry) ||
    civicInterior(site.label)
      ? 2.57
      : 1.43
  sign.position.set(Math.min(width / 2 - 0.21, signX), 0.015, depth / 2 + 0.46)
  root.add(sign)
}

export function makeLiveBuilding(site: Building, entrance: Entrance, materials: Mat[]) {
  if (site.label === elenaTower.label) return makeElenaTower(site)
  const root = new THREE.Group()
  const [width, , depth] = site.size
  const { entry } = entrance
  const profile = exchangeInterior(entry) ?? harborInterior(site.label) ?? grandInterior(entry)
  const civic = civicInterior(site.label)
  const ceiling = civic?.ceiling ?? profile?.ceiling ?? roomCeiling(entry)
  const wall = interiorWalls[entry] ?? materials[0]
  root.position.copy(worldPoint(site.center, buildingFoundationHeight(site)))

  function addInteriorShell() {
    shell(site, root, {
      wall,
      trim: interiorTrims[entry] ?? materials[2],
      ceiling,
      portalHeight:
        entry === wigAndPen.entry
          ? wigAndPen.doorHeight
          : civic && 'doorHeight' in civic
            ? civic.doorHeight
            : profile?.doorHeight,
    })
  }
  addInteriorShell()
  const floor = new THREE.MeshStandardMaterial({ color: '#9e8467', roughness: 0.94 })
  root.add(box([width, 0.09, depth], floor, [0, 0.024, 0]))
  root.add(
    box([width, 0.12, depth], entry === spellShop.entry ? wall : ceilingPlaster, [
      0,
      ceiling + 0.054,
      0,
    ]),
  )

  function addRoomDetails() {
    const furnished = detailedInteriors[entry]?.(site)
    if (furnished) root.add(markAtlasModel(furnished, entry))
    else for (const room of interiorRooms(site, entrance)) putFurniture(root, room)
    if (entry === spellShop.entry) root.add(archOverDoor(site, wall))
    atlasShopfront(root, entry, { size: [width, depth], doorWidth: doorwayWidth(site) })
    if (!antokibaInterior(entry)) addBuildingSign(root, site, entrance)
    if (entry === limeiroCastle.entry) addAtlasCastleExterior(root)
    else root.add(buildingRoof(site, entry, { material: materials[1], ceiling }))
    if (streetInterior(entry)) root.add(streetApproach(site, entry))
  }
  addRoomDetails()
  return root
}

export function makeEtaTower(site: Building) {
  const root = new THREE.Group()
  root.position.copy(worldPoint(site.center, foundationHeight(site.center)))
  const tower = buildTower(true)
  tower.scale.setScalar(0.72)
  clearEtaPassage(tower, root.position)
  const chamber = buildPlayableChamber()
  root.add(
    markAtlasModel(tower, '11', '76', '77', '84', '86'),
    markAtlasModel(chamber, '32'),
    markAtlasModel(buildEtaStair(), '32'),
  )
  return { root }
}
