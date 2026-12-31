import * as THREE from 'three'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { Building } from '../worldBuildings'
import { fishShop, princessHall, princessStepHeight } from '@black-whale/island-kit/streetInteriors'
import { foundationHeight, groundHeight } from './terrainSurface'
import { pavedApproach } from './pavedApproach'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildPrincessReference } from './atlasPlaces/approche-aiai'
import { buildFishFloorMarks, buildFishFurnishings } from './atlasPlaces/poissonnerie-soufrabi'

type Kit = ReturnType<typeof atlasKit>

const oak = '#624335'
const pale = '#d5c8b0'
const stone = '#b5a895'
const brass = '#bd9d65'
const slate = '#6e646b'

export const fishWall = new THREE.MeshStandardMaterial({ color: '#b28c67', roughness: 0.94 })
export const princessWall = new THREE.MeshStandardMaterial({ color: '#d3bca4', roughness: 0.92 })

export function streetApproach(site: Building, entry: string) {
  const mansion = entry === princessHall.entry
  const road = mansion
    ? new THREE.QuadraticBezierCurve(
        new THREE.Vector2(0, 5.34),
        new THREE.Vector2(0.35, 7.12),
        new THREE.Vector2(8, 3.8),
      )
    : new THREE.QuadraticBezierCurve(
        new THREE.Vector2(0, 4.25),
        new THREE.Vector2(-1.6, 4.72),
        new THREE.Vector2(-12.15, 7),
      )
  return pavedApproach(site, road)
}

function fishFront(kit: Kit) {
  const { box } = kit
  const front = fishShop.depth / 2
  const awning = ['#d3c7ac', '#527b82']
  for (let index = 0; index < 17; index++) {
    const x = (index - 8) * 0.287
    box(awning[index % 2], [0.287, 0.055, 1.24], [x, 2.45, front + 0.55]).rotation.x = 0.22
    box(awning[index % 2], [0.285, 0.17, 0.044], [x, 2.253, front + 1.16])
  }
  box(oak, [4.93, 0.075, 0.095], [0, 2.31, front + 1.15])
  box('#9e9c85', [5.18, 0.35, 0.73], [0, -0.104, front + 0.24])
  for (const x of [-1.56, -0.52, 0.52, 1.56]) {
    box('#a2a795', [1.01, 0.046, 0.37], [x, -0.084, front + 0.74])
  }

  for (const side of [-1, 1]) {
    const x = side * 2.28
    box(oak, [1.53, 1.11, 0.09], [x, 1.44, front + 0.13])
    box('#c9a373', [1.34, 0.91, 0.07], [x, 1.44, front + 0.19])
    for (let board = -2; board <= 2; board++)
      box('#795b46', [1.32, 0.031, 0.03], [x, 1.44 + board * 0.18, front + 0.231])
    box('#7a7761', [1.66, 0.11, 0.21], [x, 0.88, front + 0.21])
    box(oak, [0.135, 0.23, 1.02], [side * 2.41, 2.44, front + 0.41]).rotation.x = 0.24
  }
}

function fishFloor(kit: Kit) {
  const tiles = ['#ac8c68', '#b08d67', '#a48160', '#b79671']
  for (let row = 0; row < 12; row++) {
    for (let column = 0; column < 10; column++) {
      const x = (column - 4.5) * 0.738
      const z = (row - 5.5) * 0.535
      kit.box(tiles[(row * 3 + column) % 4], [0.721, 0.021, 0.519], [x, 0.079, z])
    }
  }
  for (const z of [-2.54, -0.42, 1.55, 3.11]) {
    kit.box(oak, [7.4, 0.18, 0.17], [0, 3.04, z])
  }
}

export function buildLiveFishShop() {
  const kit = atlasKit()
  fishFront(kit)
  fishFloor(kit)
  const fittings = buildFishFurnishings()
  fittings.position.set(0, 0.089, fishShop.displayZ)
  const marks = buildFishFloorMarks()
  marks.position.y = 0.09
  kit.root.add(fittings, marks)
  return kit.root
}

export function buildPrincessRoof() {
  const { roof, tower } = buildPrincessReference()
  const group = new THREE.Group()
  roof.scale.set(0.9, 0.96, 2.35)
  roof.position.set(0, princessHall.ceiling - 3.08 * roof.scale.y, 0.96 * roof.scale.z)
  tower.scale.set(0.86, 0.61, 0.98)
  tower.position.set(-0.41, princessHall.ceiling - 0.81 * tower.scale.y, 0.17)
  group.add(roof, tower)
  return group
}

function princessFront(kit: Kit, site: Building) {
  const { steps, portal, pavers, visitors } = buildPrincessReference()
  const front = princessHall.depth / 2
  const stairs = princessHall.stairs
  const base = foundationHeight(site.center)
  steps.scale.set(stairs.width / 6.6, stairs.rise / 0.164, stairs.tread / 0.46)
  steps.position.set(0, 0.075 - 0.82 * steps.scale.y, front + stairs.tread - 2.11 * steps.scale.z)

  const [shutter, ...facade] = portal.children
  // Map both sides of the stone entrance to the native doorway.
  const sourceLeft = -1.925
  const sourceRight = -0.375
  const opening = princessHall.doorway / 2
  function facadeX(x: number) {
    if (x < sourceLeft) return -opening + (x - sourceLeft) * 1.21
    if (x > sourceRight) return opening + (x - sourceRight) * 0.62
    return (x + 1.15) * (opening / 0.775)
  }
  for (const piece of facade) {
    const bounds = new THREE.Box3().setFromObject(piece)
    const left = facadeX(bounds.min.x)
    const right = facadeX(bounds.max.x)
    piece.position.set(
      (left + right) / 2,
      (piece.position.y - 0.82) * 1.37 + 0.075,
      front + 0.22 + (piece.position.z - 0.7) * 0.12,
    )
    piece.scale.set((right - left) / (bounds.max.x - bounds.min.x), 1.37, 0.12)
  }
  shutter.position.set(-3.59, 1.38, -1.12)
  shutter.rotation.y = Math.PI / 2
  shutter.scale.y = 1.3

  for (const slab of pavers.children) {
    const x = slab.position.x * 0.85
    const z = front + 1.41 + slab.position.z * 0.48
    slab.position.set(x, groundHeight(offset(site.center, x, z)) - base + 0.018, z)
    slab.scale.set(0.85, 1, 0.48)
  }

  for (const [index, visitor] of [
    [-2.27, 5.37],
    [2.28, 5.41],
    [1.32, 4.93],
  ].entries()) {
    const [x, z] = visitor
    const limbs = visitors.children.slice(index * 5, (index + 1) * 5)
    const origin = limbs[2].position.clone()
    const ground = princessStepHeight(x, z) ?? groundHeight(offset(site.center, x, z)) - base
    for (const limb of limbs) {
      limb.position.x += x - origin.x
      limb.position.y += ground + 0.42 - origin.y
      limb.position.z += z - origin.z
    }
  }
  kit.root.add(pavers, steps, portal, visitors)
}

function princessHallway({ box }: Kit) {
  const { x, z, width, height } = princessHall.passage
  const ceiling = princessHall.ceiling
  box(pale, [width + 0.034, ceiling - height, 0.23], [x, (height + ceiling) / 2, z])
  box(stone, [width + 0.35, 0.21, 0.4], [x, height + 0.06, z])
  box(stone, [width + 0.22, 0.035, 0.39], [x, 0.097, z])
  for (const side of [-1, 1]) {
    box(pale, [0.18, height, 0.38], [x + side * (width / 2 + 0.07), height / 2, z])
    box(slate, [0.25, 0.17, 0.45], [x + side * (width / 2 + 0.07), 0.14, z])
    box(stone, [0.079, 0.48, 7.94], [side * 3.64, 0.33, 0])
  }

  // Lower vestibule ceiling, with the taller reading room visible beyond its lintel.
  box('#b7a598', [7.39, 0.13, 2.68], [0, 3.01, 2.83])
  for (const z of [1.84, 3.06, 3.93]) box('#706060', [7.38, 0.13, 0.2], [0, 2.91, z])
  const tiles = ['#b2a69a', '#bfb0a2', '#c4b8aa', '#aea297']
  for (let row = 0; row < 13; row++) {
    for (let column = 0; column < 10; column++) {
      const x = (column - 4.5) * 0.734
      box(tiles[(row + column * 3) % 4], [0.716, 0.025, 0.615], [x, 0.079, (row - 6) * 0.632])
    }
  }
}

function princessRoom(kit: Kit) {
  const { box, tube } = kit
  const desk = princessHall.writingDesk
  const bench = princessHall.bench
  box(oak, [desk.width, 0.12, desk.depth], [desk.x, 0.85, desk.z])
  for (const d of [-0.69, 0.69]) {
    box('#805e49', [0.17, 0.73, 0.66], [desk.x + d, 0.45, desk.z])
  }
  box('#eee0bb', [0.45, 0.024, 0.32], [desk.x - 0.34, 0.925, desk.z + 0.04]).rotation.y = -0.22
  box('#b9996e', [0.34, 0.024, 0.27], [desk.x + 0.09, 0.923, desk.z - 0.1]).rotation.y = 0.1
  tube({
    color: '#4f5559',
    top: 0.054,
    bottom: 0.07,
    height: 0.095,
    at: [desk.x + 0.49, 0.958, desk.z + 0.03],
    sides: 8,
  })
  box('#7e6256', [bench.width, 0.11, bench.depth], [bench.x, 0.59, bench.z])
  for (const end of [-0.68, 0.68]) {
    box(oak, [0.52, 0.45, 0.16], [bench.x, 0.31, bench.z + end])
  }
  box('#a08a6d', [2.16, 1.59, 0.07], [0.57, 2.21, -4.025])
  box('#b99c76', [1.89, 1.35, 0.075], [0.57, 2.21, -3.985])
  for (const [x, y, turn] of [
    [0.08, 2.29, -0.1],
    [0.64, 2.33, 0.06],
    [1.12, 2.08, -0.07],
  ]) {
    box('#e7d4a9', [0.29, 0.39, 0.019], [x, y, -3.94]).rotation.z = turn
    box(brass, [0.035, 0.031, 0.032], [x, y + 0.15, -3.923])
  }
  for (const x of [-2.27, 2.65]) {
    box('#71605d', [0.67, 1.91, 0.064], [x, 2.83, -4.03])
    box('#d7b78d', [0.49, 1.74, 0.067], [x, 2.83, -3.985]).material.emissive.set('#705237')
    box(slate, [0.048, 1.74, 0.078], [x, 2.83, -3.961])
    box(pale, [0.79, 0.12, 0.19], [x, 1.81, -3.953])
  }
  const lamp = new THREE.PointLight('#ffe3b5', 11, 6.4, 1.55)
  lamp.position.set(0, 3.32, -1.75)
  const entryLight = new THREE.PointLight('#ffdec2', 4.2, 4)
  entryLight.position.set(-1.07, 2.68, 2.96)
  kit.root.add(lamp, entryLight)
}

export function buildLivePrincessHall(site: Building) {
  const kit = atlasKit()
  kit.box(stone, [7.6, 1.87, 8.31], [0, -0.934, -0.03])
  princessFront(kit, site)
  princessHallway(kit)
  princessRoom(kit)
  return kit.root
}
