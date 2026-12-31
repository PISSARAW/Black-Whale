import * as THREE from 'three'
import {
  antokibaExchange as antokiba,
  masadoraExchange as masadora,
} from '@black-whale/island-kit/exchangeInteriors'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { Building } from '../worldBuildings'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildAntokibaExchangeFittings } from './atlasPlaces/comptoir-antokiba'
import { buildExchangeBoard, buildExchangeMap } from './atlasPlaces/comptoir-masadora'
import { interiorPortal } from './interiorPortals'
import { buildingFoundationHeight, groundHeight } from './terrainSurface'

type Kit = ReturnType<typeof atlasKit>
type At = [number, number, number]

const limestone = '#c9ae8b'
const wine = '#8d4b44'
const dark = '#473640'
const pink = '#bc346d'
const rose = '#b58589'
export const antokibaExchangeWall = new THREE.MeshStandardMaterial({
  color: '#dacbb4',
  roughness: 0.9,
})
export const antokibaExchangeTrim = new THREE.MeshStandardMaterial({
  color: limestone,
  roughness: 0.9,
})
export const masadoraExchangeWall = new THREE.MeshStandardMaterial({
  color: '#ad5b79',
  roughness: 0.88,
})
export const masadoraExchangeTrim = new THREE.MeshStandardMaterial({
  color: '#edbb55',
  roughness: 0.82,
})

function roomFloor(kit: Kit, profile: { width: number; depth: number; colors: readonly string[] }) {
  const { width, depth, colors } = profile
  const dx = (width - 0.19) / 12
  const dz = (depth - 0.17) / 12
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 12; col++) {
      const color = colors[(row * 2 + col) % colors.length]
      kit.box(color, [dx - 0.014, 0.025, dz - 0.014], [(col - 5.5) * dx, 0.078, (row - 5.5) * dz])
    }
  }
}

function apron(kit: Kit, site: Building, checked: boolean) {
  const depth = site.size[2] / 2
  const base = buildingFoundationHeight(site)
  const paving = checked ? ['#efdec7', '#615360'] : ['#a89277', '#c4b197', '#b6a48b']
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 10; column++) {
      const x = (column - 4.5) * 0.44
      const z = depth + 0.12 + row * 0.343
      const y = groundHeight(offset(site.center, x, z)) - base
      kit.box(paving[(row + column) % paving.length], [0.423, 0.105, 0.331], [x, y - 0.028, z])
    }
  }
}

function light(kit: Kit, [x, y, z]: At, intensity: number) {
  const lamp = new THREE.PointLight('#ffe3b6', intensity, 7.2, 1.65)
  lamp.position.set(x, y, z)
  kit.root.add(lamp)
}

function antokibaFront(kit: Kit) {
  const z = antokiba.depth / 2
  for (const y of [3.15, 3.46]) kit.box(wine, [7.56, 0.11, 0.065], [0, y, z + 0.139])
  for (const x of [-2.49, 2.49]) {
    kit.box(wine, [1.73, 0.69, 0.14], [x, 0.406, z + 0.155])
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        kit.box(
          row % 2 ? '#a86952' : '#9a594a',
          [0.37, 0.14, 0.04],
          [x - 0.6 + col * 0.392, 0.16 + row * 0.16, z + 0.238],
        )
      }
    }
    kit.box('#594737', [1.72, 1.44, 0.09], [x, 1.5, z + 0.16])
    kit.box('#acb4a1', [1.55, 1.24, 0.05], [x, 1.5, z + 0.224])
    kit.box('#d9c9ad', [1.77, 0.075, 0.25], [x, 0.79, z + 0.19])
    kit.box('#594737', [0.06, 1.26, 0.06], [x, 1.5, z + 0.257])
    kit.box('#594737', [1.56, 0.046, 0.06], [x, 1.68, z + 0.257])
  }
}

function antokibaAisle(kit: Kit) {
  const { aisle, ceiling } = antokiba
  kit.root.add(
    interiorPortal(aisle, { ceiling, wall: antokibaExchangeWall, trim: antokibaExchangeTrim }),
  )
  for (const side of [-1, 1]) {
    for (let index = 0; index < 5; index++) {
      kit.box(
        index % 2 ? '#a45b50' : wine,
        [0.11, 2.51, 0.15],
        [side * (1.21 + index * 0.087), 1.29, aisle.z + 0.24 + (index % 2) * 0.029],
      )
    }
    kit.box('#ab8358', [0.53, 0.04, 0.13], [side * 1.37, 1.12, aisle.z + 0.33])
  }
  for (const z of [1.86, -1.11]) {
    kit.box('#654a38', [7.35, 0.19, 0.13], [0, ceiling - 0.11, z])
    kit.tube({
      color: '#8e704f',
      top: 0.028,
      bottom: 0.028,
      height: 0.36,
      at: [0, ceiling - 0.24, z],
      sides: 8,
    })
    kit.tube({
      color: '#bd9c69',
      top: 0.14,
      bottom: 0.245,
      height: 0.12,
      at: [0, ceiling - 0.45, z],
      sides: 12,
    })
    kit
      .ovoid('#f6dca3', [0.096, 0.058, 0.096], { at: [0, ceiling - 0.524, z] })
      .material.emissive.set('#9c6833')
    light(kit, [0, ceiling - 0.65, z], z < 0 ? 13 : 11)
  }
}

function antokibaFittings(kit: Kit) {
  const { cases, mapWall, desk } = buildAntokibaExchangeFittings()
  const plan = antokiba.cases
  cases.scale.x = plan.xScale
  cases.position.set(-plan.sourceCenter * plan.xScale, 0.08, plan.zShift)
  const board = new THREE.Group()
  mapWall.position.set(2.84, 0, 2.985)
  board.add(mapWall)
  board.rotation.y = Math.PI / 2
  board.scale.set(0.73, 0.97, 0.9)
  board.position.set(-antokiba.width / 2 + 0.245, 0.08, 1.91)
  desk.scale.z = 0.77
  desk.position.set(-2.68, 0.08, -1.18)
  kit.root.add(cases, board, desk)
}

export function buildLiveAntokibaExchange(site: Building) {
  const kit = atlasKit()
  antokibaFront(kit)
  antokibaAisle(kit)
  antokibaFittings(kit)
  apron(kit, site, false)
  roomFloor(kit, { ...antokiba, colors: ['#c5b496', '#d2c2a5', '#d9c9ae', '#cbbb9e'] })
  return kit.root
}

function masadoraFront(kit: Kit) {
  const front = masadora.depth / 2
  kit.box('#e2a35d', [6.45, 0.08, 0.22], [0, 3.51, front + 0.17])
  for (const side of [-1, 1]) {
    kit.box(pink, [1.79, 3.59, 0.2], [side * 2.23, 1.81, front + 0.15])
    kit.box('#922959', [1.69, 0.74, 0.2], [side * 2.26, 0.384, front + 0.222])
    for (const [x, y, radius] of [
      [1.54, 1.43, 0.156],
      [1.93, 1.75, 0.177],
      [2.4, 1.22, 0.135],
      [2.74, 0.82, 0.143],
    ]) {
      kit.ovoid('#efb99d', [radius, radius, 0.058], { at: [side * x, y, front + 0.268] })
    }
    kit.tube({
      color: '#8c5569',
      top: 0.33,
      bottom: 0.25,
      height: 0.31,
      at: [side * 2.77, 0.2, front + 0.56],
      sides: 12,
    })
    kit.ovoid('#617951', [0.42, 0.45, 0.36], {
      at: [side * 2.77, 0.62, front + 0.56],
      angular: true,
    })
    kit.ovoid('#d97482', [0.22, 0.22, 0.22], { at: [side * 2.1, 0.25, front + 0.5] })
  }
}

export function buildMasadoraExchangeRoof() {
  const kit = atlasKit()
  const roof = kit.mesh(
    'coupole',
    () => new THREE.SphereGeometry(1, 32, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    { color: pink, at: [0, masadora.ceiling, 0] },
  )
  roof.scale.set(masadora.width / 2 + 0.16, 2.14, masadora.depth / 2 + 0.18)
  roof.castShadow = true
  const edging = kit.tube({
    color: '#d27e7f',
    top: 1,
    bottom: 1,
    height: 0.11,
    at: [0, masadora.ceiling + 0.02, 0],
    sides: 36,
  })
  edging.scale.set(masadora.width / 2 + 0.23, 1, masadora.depth / 2 + 0.24)
  for (const side of [-1, 1]) {
    const ring = kit.mesh('anneau du dôme', () => new THREE.TorusGeometry(0.62, 0.15, 12, 32), {
      color: '#e2a35d',
      at: [side * 1.52, masadora.ceiling + 1.72, 1.52],
    })
    ring.rotation.set(0.08, side * -0.17, 0)
    ring.castShadow = true
  }
  return kit.root
}

function masadoraCounter(kit: Kit) {
  const desk = masadora.counter
  kit.box('#795748', [desk.width - 0.13, 0.85, desk.depth - 0.13], [desk.x, 0.505, desk.z])
  kit.box(dark, [desk.width, 0.132, desk.depth], [desk.x, desk.height - 0.066, desk.z])
  for (let column = 0; column < 5; column++) {
    const x = (column - 2) * 0.72
    kit.box('#a2785f', [0.65, 0.52, 0.045], [x, 0.535, desk.z + 0.412])
    kit.box('#89654f', [0.57, 0.4, 0.025], [x, 0.535, desk.z + 0.443])
  }
  const board = buildExchangeBoard()
  board.position.set(0, 2.1, -3.155)
  kit.root.add(board)
  const map = buildExchangeMap()
  map.scale.setScalar(0.67)
  map.position.set(0.72, 1.37, desk.z)
  map.rotation.x = -1.02
  kit.root.add(map)
  kit.box('#6a5145', [1.17, 0.048, 0.52], [0.72, 1.103, desk.z + 0.035])
  for (const x of [0.2, 1.24])
    kit.box('#725847', [0.061, 0.32, 0.067], [x, 1.245, desk.z - 0.1]).rotation.x = 0.34
  kit.box('#cbbb9a', [0.62, 0.025, 0.37], [-1.04, 1.096, desk.z + 0.045]).rotation.y = -0.13
}

function masadoraRoom(kit: Kit) {
  for (const x of [-3.02, 3.02]) {
    kit.box('#844d64', [0.122, 0.38, 6.29], [x, 0.268, 0])
    kit.box('#ecd1ac', [0.1, 0.085, 6.28], [x, 2.53, 0])
  }
  kit.box(rose, [6.08, 3.31, 0.079], [0, 1.72, -3.176])
  kit.box('#dda98e', [6.09, 0.105, 0.305], [0, 3.39, -3.08])
  for (const x of [-2.85, 2.85]) kit.box('#c18d85', [0.26, 3.32, 0.37], [x, 1.715, -3.0])
  kit.box('#64495d', [3.08, 0.116, 1.1], [0, 2.99, 2.73])
  kit
    .tube({
      color: '#ead0aa',
      top: 0.45,
      bottom: 0.52,
      height: 0.11,
      at: [0, 3.38, -0.45],
      sides: 22,
    })
    .material.emissive.set('#936441')
  light(kit, [0, 3.28, -0.25], 15)
  light(kit, [0.54, 2.55, -1.3], 8.5)
}

export function buildLiveMasadoraExchange(site: Building) {
  const kit = atlasKit()
  masadoraFront(kit)
  masadoraRoom(kit)
  masadoraCounter(kit)
  apron(kit, site, true)
  roomFloor(kit, { ...masadora, colors: ['#d3c3b2', '#cdb8a8', '#c3ada0', '#ddc9b9'] })
  return kit.root
}
