import { Box3, Mesh, Plane, Vector3, type Group, type Object3D } from 'three'
import { castleStairs, limeiroCastle } from '@black-whale/island-kit/grandInteriors'
import { groundPoint } from '@black-whale/island-kit/geography'
import { atlasRoomDisplay } from '@black-whale/island-kit/atlasRoomLayout'
import type { InteriorRoom } from '../worldBuildings'
import { buildTavernFront } from './atlasPlaces/bar-bopobo'
import { build as buildSpells } from './atlasPlaces/boutique-sorts-masadora'
import { build as buildCaveau } from './atlasPlaces/caveau-riquewihr'
import {
  buildCastleStairs,
  buildExterior,
} from '@black-whale/island-kit/three/atlasPlaces/chateau-limeiro'
import { build as buildGym } from '@black-whale/island-kit/three/atlasPlaces/phare-razor'
import { atlasSection, fitAtlasPiece, markAtlasModel } from './atlasPlacement'
import { foundationHeight } from './terrainSurface'

function namedRoom(model: Group, name: string) {
  const room = model.getObjectByName(name)
  if (!room) throw new Error(`Missing room: ${name}`)
  room.removeFromParent()
  room.position.set(0, 0, 0)
  return room as Group
}

const freestandingDisplays: Record<string, () => Group> = {
  '34': () => atlasSection(buildCaveau(), [-7.65, 0.07, -5.75, 2.45, 3.45, 1.15]),
}

function cabinet(room: InteriorRoom) {
  switch (room.entry) {
    case '50':
      return atlasSection(
        namedRoom(buildSpells(), 'Rayons et vente des cartes de sort'),
        [-10, 0.055, -10, 10, 4.5, 8],
      )
    default:
      return freestandingDisplays[room.entry]?.()
  }
}

export function addAtlasCastleExterior(root: Group) {
  const { width, depth, ceiling, doorway, doorHeight } = limeiroCastle
  const source = buildExterior()
  const keep = fitAtlasPiece(namedRoom(source, 'Donjon, ailes et tours'), [
    width * 1.06,
    5.45,
    depth,
  ])
  keep.position.y = ceiling - 0.03

  const platform = fitAtlasPiece(namedRoom(source, 'Terrasses de soutènement'), [
    width + 5.4,
    1.25,
    depth + 2.4,
  ])
  platform.position.set(0, -1.32, -0.75)

  const trim = fitAtlasPiece(namedRoom(source, 'Soubassement et frises'), [
    width + 0.18,
    0.74,
    depth + 0.1,
  ])
  trim.position.y = -0.69

  const entrance = namedRoom(source, 'Portail et jardinières')
  const portal = fitAtlasPiece(entrance, [5.65, 4.65, 0.97], 5.5)
  portal.position.z = depth / 2 + 0.18 - (entrance.position.z + 1.52) * portal.scale.z
  clearDoorway({ root, front: portal, doorWidth: doorway, doorHeight })

  const grounds = namedRoom(source, 'Arbres et rochers des terrasses')
  const clusters = new Map<object, Object3D[]>()
  for (const part of grounds.children) {
    const key = part.userData.vegetation ?? part
    const cluster = clusters.get(key)
    if (cluster) cluster.push(part)
    else clusters.set(key, [part])
  }
  for (const cluster of clusters.values()) {
    const bounds = new Box3()
    for (const part of cluster) bounds.expandByObject(part)
    const center = bounds.getCenter(new Vector3())
    const z = center.z * 1.32
    let x = center.x * 1.22
    if (Math.abs(x) < width / 2 + 0.85 && z > -(depth / 2) - 0.8) {
      x = Math.sign(x) * (width / 2 + 0.95 + Math.abs(center.x) * 0.11)
    }
    const at = groundPoint(root.position.x + x, root.position.z + z)
    for (const part of cluster) {
      part.position.x += x - center.x
      part.position.y += foundationHeight(at) - root.position.y - bounds.min.y
      part.position.z += z - center.z
    }
  }

  for (const part of [keep, platform, trim, portal, grounds, atlasCastleStairs()]) {
    root.add(markAtlasModel(part, '85'))
  }
}

export function atlasFurniture(root: Group, room: InteriorRoom) {
  const source = cabinet(room)
  if (!source) return false
  const display = atlasRoomDisplay(room.width, room.depth)
  const model = fitAtlasPiece(source, [display.width, 2.18, display.depth])
  model.position.set(room.x, 0.08, room.z + display.z)
  root.add(markAtlasModel(model, room.entry))
  return true
}

const storefronts: Record<string, { build: () => Group; face: number; height: number }> = {
  '34': {
    build: () => namedRoom(buildCaveau(), 'Façade et enseigne du Caveau de Riquewihr'),
    face: 1.48,
    height: 4.3,
  },
  '50': { build: () => namedRoom(buildSpells(), 'Seuil côté parvis'), face: 2.45, height: 3.65 },

  '64': { build: buildTavernFront, face: 2.45, height: 3.64 },
  '67': {
    build: () => namedRoom(buildGym(), 'Façade et ouvrages fortifiés de Razor'),
    face: 3.17,
    height: 5.18,
  },
}

export function atlasShopfront(
  root: Group,
  entry: string,
  {
    size: [width, depth],
    doorWidth,
    doorHeight = 2.32,
  }: {
    size: [number, number]
    doorWidth: number
    doorHeight?: number
  },
) {
  const storefront = storefronts[entry]
  if (!storefront) return
  const source = storefront.build()
  source.position.set(0, 0, 0)
  const front = fitAtlasPiece(source, [width * 1.04, storefront.height, 0.91], 0)
  front.position.z = depth / 2 + 0.18 - (source.position.z + storefront.face) * front.scale.z

  clearDoorway({ root, front, doorWidth, doorHeight })
  root.add(markAtlasModel(front, entry))
}

function clearDoorway({
  root,
  front,
  doorWidth,
  doorHeight,
}: {
  root: Group
  front: Group
  doorWidth: number
  doorHeight: number
}) {
  // Keep the full façade and open the doorway that aligns with the live floor plan.
  const halfDoor = doorWidth / 2 + 0.02
  const opening = [
    new Plane(new Vector3(-1, 0, 0), root.position.x - halfDoor),
    new Plane(new Vector3(1, 0, 0), -root.position.x - halfDoor),
    new Plane(new Vector3(0, 1, 0), -root.position.y - doorHeight),
  ]
  front.traverse((part) => {
    if (!(part instanceof Mesh)) return
    const materials = Array.isArray(part.material) ? part.material : [part.material]
    for (const material of materials) {
      material.clippingPlanes = opening
      material.clipIntersection = true
      material.clipShadows = true
    }
  })
}

function atlasCastleStairs() {
  const stairs = buildCastleStairs()
  stairs.scale.set(1, castleStairs.rise / 0.303, castleStairs.tread / 0.68)
  stairs.position.set(0, -5.48 * stairs.scale.y, castleStairs.start - 2.44 * stairs.scale.z)
  return stairs
}
