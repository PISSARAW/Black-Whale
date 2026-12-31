import * as THREE from 'three'
import { amandine, wigAndPen } from '@black-whale/island-kit/antokibaInteriors'
import { offset } from '@black-whale/island-kit/placeLayout'
import type { Building } from '../worldBuildings'
import { buildAmandineFront } from './atlasPlaces/amandine'
import { buildWigAndPenFront } from './atlasPlaces/wig-and-pen'
import { buildingFoundationHeight, groundHeight } from './terrainSurface'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type At = [number, number, number]

const ink = '#463b34'
const oak = '#6e4c35'
const cream = '#e5d6b9'
const ochre = '#916953'
const violet = '#655259'
const papers = ['#d3bd95', '#e7dab9', '#cbc6a5', '#e3cca7']

export const wigWall = new THREE.MeshStandardMaterial({ color: '#667663', roughness: 0.9 })
export const wigTrim = new THREE.MeshStandardMaterial({ color: '#ae9b7c', roughness: 0.93 })
export const amandineWall = new THREE.MeshStandardMaterial({ color: '#d3b99f', roughness: 0.91 })
export const amandineTrim = new THREE.MeshStandardMaterial({ color: '#75645d', roughness: 0.91 })

function pool(kit: Kit, at: At, intensity: number) {
  const light = new THREE.PointLight('#ffdfae', intensity, 5.2, 1.65)
  light.position.set(...at)
  kit.root.add(light)
}

function mountPavement({
  pavement,
  site,
  offsetX,
  scaleX,
  offsetZ,
  scaleZ,
}: {
  pavement: THREE.Group
  site: Building
  offsetX: number
  scaleX: number
  offsetZ: number
  scaleZ: number
}) {
  const foundation = buildingFoundationHeight(site)
  for (const tile of pavement.children) {
    const x = (tile.position.x - offsetX) * scaleX
    const z = offsetZ + tile.position.z * scaleZ
    const ground = groundHeight(offset(site.center, x, z)) - foundation
    tile.position.set(x, ground + tile.position.y + 0.021, z)
    tile.scale.set(scaleX, 1, scaleZ)
  }
}

function wigFront({ root }: Kit, site: Building) {
  const front = wigAndPen.depth / 2
  const { pavement, display, entrance, window, cornice } = buildWigAndPenFront()
  mountPavement({
    pavement,
    site,
    offsetX: 0.22,
    scaleX: 0.54,
    offsetZ: front + 0.17,
    scaleZ: 0.71,
  })
  display.scale.set(0.3, 0.68, 0.56)
  display.position.set(-1.36, 0.082, front + 0.18)
  entrance.scale.set(0.86, 0.77, 0.41)
  entrance.position.set(-2.72 * 0.86, 0.074, front + 0.14)

  const shutter = new THREE.Group()
  shutter.name = 'Volet du porche de Wig & Pen'
  shutter.add(...entrance.children.slice(1, 14))
  shutter.rotation.y = Math.PI / 2
  shutter.scale.set(0.59, 0.72, 0.72)
  shutter.position.set(0.91, 0.075, front + 1.05 - 2.72 * 0.59)
  window.scale.set(0.78, 0.72, 0.53)
  window.position.set(-1.75, 0.075, front + 0.27)
  cornice.scale.set(0.54, 0.68, 0.7)
  cornice.position.z = front + 0.14
  root.add(pavement, display, entrance, shutter, window, cornice)
}

function wigFloor(kit: Kit) {
  const planks = ['#9b795a', '#a48364', '#907252', '#aa8865']
  for (let index = 0; index < 19; index++) {
    const x = (index - 9) * 0.294
    const seam = -0.55 + (index % 4) * 0.37
    for (const [low, high] of [
      [-2.92, seam],
      [seam + 0.014, 2.94],
    ]) {
      kit.box(
        planks[(index + (low > -2 ? 1 : 0)) % planks.length],
        [0.283, 0.024, high - low],
        [x, 0.082, (low + high) / 2],
      )
    }
  }
  kit.box('#7e725d', [1.54, 0.024, 0.76], [0, 0.1, 2.52])
  for (const z of [-2.57, -0.67, 1.15, 2.62]) {
    kit.box(ink, [5.48, 0.21, 0.16], [0, 3.22, z])
  }
}

function paper(kit: Kit, [x, y, z]: At, index: number) {
  const width = 0.23 + (index % 3) * 0.04
  const height = 0.29 + (index % 4) * 0.025
  const tilt = ((index % 5) - 2) * 0.055
  kit.box(papers[index % papers.length], [width, height, 0.018], [x, y, z]).rotation.z = tilt
  kit.box('#8a7256', [0.023, 0.023, 0.026], [x, y + height * 0.38, z + 0.012])
  for (let line = 0; line < 3; line++) {
    kit.box(
      '#a28e71',
      [width * (line === 2 ? 0.39 : 0.66), 0.012, 0.015],
      [x, y + 0.061 - line * 0.055, z + 0.014],
    ).rotation.z = tilt
  }
}

function wigNotices(kit: Kit) {
  for (const x of [-1.23, 1.23]) {
    const z = -2.8
    kit.box(ink, [2.26, 1.64, 0.1], [x, 1.91, z])
    kit.box('#9b7d59', [2.12, 1.48, 0.104], [x, 1.91, z + 0.014])
    for (const row of [0, 1, 2]) {
      for (let col = 0; col < 5; col++) {
        const y = 1.44 + row * 0.445 + (col % 2) * 0.052
        paper(kit, [x - 0.83 + col * 0.416, y, z + 0.08], row * 5 + col)
      }
    }
  }
  kit.box(ink, [4.94, 0.12, 0.24], [0, 1.02, -2.71])
}

function wigFurniture(kit: Kit) {
  const { writingTable: table, cabinet } = wigAndPen
  kit.box(oak, [table.width, 0.1, table.depth], [table.x, 0.84, table.z])
  for (const dx of [-0.55, 0.55]) {
    kit.box(ink, [0.095, 0.73, 0.56], [table.x + dx, 0.44, table.z])
  }
  kit.box('#ddca9e', [0.38, 0.035, 0.29], [table.x - 0.21, 0.905, table.z]).rotation.y = -0.12
  kit.tube({
    color: '#3e4843',
    top: 0.055,
    bottom: 0.068,
    height: 0.085,
    at: [table.x + 0.36, 0.93, table.z - 0.09],
    sides: 9,
  })
  kit.box('#cbbb92', [0.041, 0.224, 0.021], [table.x + 0.38, 1.044, table.z - 0.09]).rotation.z =
    -0.43
  kit.box(oak, [cabinet.width, 1.07, cabinet.depth], [cabinet.x, 0.62, cabinet.z])
  const drawer = cabinet.x + cabinet.width / 2
  for (const y of [0.31, 0.64, 0.96]) {
    for (const dz of [-0.41, 0.41]) {
      kit.box('#aa8863', [0.045, 0.247, 0.734], [drawer, y, cabinet.z + dz])
      kit.box('#bca177', [0.063, 0.047, 0.104], [drawer + 0.027, y, cabinet.z + dz])
    }
  }
  for (const z of [-1.42, 0.65]) {
    kit.tube({ color: ink, top: 0.025, bottom: 0.025, height: 0.32, at: [0.08, 3.12, z], sides: 8 })
    kit.tube({
      color: '#d2ae6d',
      top: 0.095,
      bottom: 0.187,
      height: 0.12,
      at: [0.08, 2.9, z],
      sides: 10,
    })
    kit
      .ovoid(cream, [0.065, 0.069, 0.065], { at: [0.08, 2.827, z] })
      .material.emissive.set('#cc9853')
    pool(kit, [0.08, 2.75, z], z < 0 ? 9 : 5.2)
  }
}

export function buildLiveWigAndPen(site: Building) {
  const kit = atlasKit()
  wigFront(kit, site)
  wigFloor(kit)
  wigNotices(kit)
  wigFurniture(kit)
  return kit.root
}

function amandineFront({ root }: Kit, site: Building) {
  const front = amandine.depth / 2
  const { wall, bay, porch, pavement, neighbor, terrace } = buildAmandineFront()
  mountPavement({
    pavement,
    site,
    offsetX: 0.38,
    scaleX: 0.62,
    offsetZ: front - 0.05,
    scaleZ: 0.68,
  })

  wall.scale.set(0.43, 0.79, 0.18)
  wall.position.set(-0.88, 0.075, front + 0.18)
  bay.scale.set(0.43, 0.79, 0.66)
  bay.position.set(-0.88, 0.075, front + 0.33)
  porch.scale.set(0.84, 0.76, 0.4)
  porch.position.set(-1.69 * porch.scale.x, 0.075, front + 0.28)
  const shutter = porch.children[28]
  shutter.rotation.y = Math.PI / 2
  shutter.position.set(2.82, 1.74, -1.03)
  shutter.scale.x = 0.68
  const cornice = porch.children.at(-1)!
  cornice.position.x = 1.69
  cornice.scale.x = 0.9
  neighbor.scale.set(0.61, 0.75, 0.39)
  neighbor.position.set(1.33, 0, front - 0.05)
  terrace.scale.set(0.75, 0.84, 0.76)
  terrace.position.set(0.8, 0, front + 0.11)
  const foundation = buildingFoundationHeight(site)
  for (const group of [neighbor, terrace]) {
    const point = offset(site.center, group.position.x + 4.8 * group.scale.x, group.position.z)
    group.position.y = groundHeight(point) - foundation
  }
  root.add(wall, bay, porch, pavement, neighbor, terrace)
}

function amandinePassage(kit: Kit) {
  const { passage, ceiling } = amandine
  kit.box(
    '#a69384',
    [passage.width + 0.042, ceiling - passage.height, 0.23],
    [passage.x, (ceiling + passage.height) / 2, passage.z],
  )
  kit.box(violet, [passage.width + 0.26, 0.21, 0.41], [passage.x, passage.height + 0.05, passage.z])
  for (const side of [-1, 1]) {
    const x = passage.x + side * (passage.width / 2 + 0.075)
    kit.box('#a68e7d', [0.17, passage.height, 0.39], [x, passage.height / 2, passage.z])
  }
  kit.box('#806b68', [2.07, 0.14, 1.51], [0.055, 2.59, 2.45])
  const stone = ['#a99891', '#b9a79a', '#ad9c97']
  for (let row = 0; row < 3; row++) {
    for (let col = -1; col <= 1; col++) {
      kit.box(
        stone[(row + col + 1) % 3],
        [0.56, 0.024, 0.527],
        [col * 0.58, 0.086, 3.01 - row * 0.544],
      )
    }
  }
  const rug = kit.box('#82666b', [1.37, 0.026, 2.66], [0.19, 0.092, -0.04])
  rug.receiveShadow = true
  for (const x of [-0.43, 0.81]) kit.box('#c0a08a', [0.039, 0.02, 2.56], [x, 0.109, -0.04])
  for (const z of [-1.26, 1.18]) kit.box('#c0a08a', [1.27, 0.02, 0.034], [0.19, 0.109, z])
}

function coveredTable(kit: Kit, fixture: typeof amandine.display | typeof amandine.counter) {
  const { x, z, width, depth, height } = fixture
  const y = height - 0.13
  kit.box(ochre, [width, 0.11, depth], [x, y, z])
  for (const side of [-1, 1]) {
    kit.box(
      violet,
      [0.11, height - 0.21, depth - 0.13],
      [x + side * (width / 2 - 0.11), (height - 0.21) / 2 + 0.075, z],
    )
  }
  kit.box('#b7a08a', [width - 0.19, 0.029, depth * 0.49], [x, y + 0.065, z - 0.065])
}

function amandineDisplay(kit: Kit) {
  const { display, counter, cabinet } = amandine
  coveredTable(kit, display)
  coveredTable(kit, counter)
  kit.box(violet, [cabinet.width, 1.3, cabinet.depth], [cabinet.x, 0.735, cabinet.z])
  for (const index of [-1, 0, 1]) {
    const x = cabinet.x + index * 0.85
    kit.box('#8f756e', [0.75, 0.81, 0.032], [x, 0.731, cabinet.z + 0.249])
    kit.box('#c2a485', [0.096, 0.052, 0.064], [x + 0.21, 0.89, cabinet.z + 0.269])
  }
  for (const [index, color] of ['#986e6f', '#aca179', '#6f7473'].entries()) {
    kit.box(
      color,
      [0.54 - index * 0.075, 0.043, 0.34],
      [display.x - 0.08, 0.9 + index * 0.043, display.z + 0.26],
    )
  }
  kit.ovoid('#c0ac91', [0.119, 0.133, 0.119], { at: [display.x + 0.07, 1.0, display.z - 0.38] })
  kit.tube({
    color: '#ac987e',
    top: 0.075,
    bottom: 0.059,
    height: 0.107,
    at: [display.x + 0.07, 1.14, display.z - 0.38],
    sides: 12,
  })
  kit.box(cream, [0.4, 0.038, 0.21], [counter.x + 0.19, 0.969, counter.z - 0.01])
  kit.box('#80665c', [0.58, 0.29, 0.31], [cabinet.x + 0.61, 1.537, cabinet.z])
  kit.box('#bb9c78', [0.61, 0.063, 0.34], [cabinet.x + 0.61, 1.697, cabinet.z])
}

function amandineLight(kit: Kit) {
  for (const x of [-1.98, 1.49]) {
    kit.box(violet, [0.84, 1.21, 0.065], [x, 2.48, -3.155])
    kit.box('#e0c397', [0.63, 1.03, 0.069], [x, 2.48, -3.11]).material.emissive.set('#735942')
    for (const side of [-1, 1]) {
      kit.box(violet, [0.028, 0.99, 0.05], [x + side * 0.07, 2.48, -3.063]).rotation.z = side * 0.45
    }
    kit.box('#b59b88', [0.93, 0.085, 0.24], [x, 1.86, -3.12])
  }
  kit.tube({
    color: violet,
    top: 0.021,
    bottom: 0.021,
    height: 0.37,
    at: [-0.55, 3.29, -1.02],
    sides: 8,
  })
  kit.tube({
    color: '#9a7766',
    top: 0.104,
    bottom: 0.26,
    height: 0.16,
    at: [-0.55, 3.02, -1.02],
    sides: 10,
  })
  pool(kit, [-0.55, 2.94, -1.02], 9.5)
  pool(kit, [1.02, 2.72, -2.64], 5.6)
}

export function buildLiveAmandine(site: Building) {
  const kit = atlasKit()
  amandineFront(kit, site)
  amandinePassage(kit)
  amandineDisplay(kit)
  amandineLight(kit)
  return kit.root
}
