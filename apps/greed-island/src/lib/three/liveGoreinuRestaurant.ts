import * as THREE from 'three'
import {
  goreinuRestaurant as restaurant,
  restaurantTableSize,
} from '@black-whale/island-kit/narrativeInteriors'
import type { Building } from '../worldBuildings'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { pavedApproach } from './pavedApproach'

type Kit = ReturnType<typeof atlasKit>
type At = [number, number, number]

const rose = '#995d71'
const cloth = '#d7c6b6'
const wood = '#372936'
const gold = '#a47a54'
const panel = '#49354a'
const pale = '#e9d8bd'
const ink = '#4f465c'

export const goreinuWall = new THREE.MeshStandardMaterial({ color: '#58404d', roughness: 0.94 })
export const goreinuTrim = new THREE.MeshStandardMaterial({ color: '#8d614d', roughness: 0.89 })

function lamp(kit: Kit, at: At, power: number) {
  const [x, y, z] = at
  kit.box('#594537', [1.32, 0.12, 0.48], [x, y, z])
  const glow = kit.box('#ffc989', [1.16, 0.055, 0.35], [x, y - 0.071, z])
  glow.material.emissive.set('#ffb365')
  glow.material.emissiveIntensity = 0.8
  const light = new THREE.PointLight('#ffe3b8', power, 8.5, 2)
  light.position.set(x, y - 0.17, z)
  kit.root.add(light)
}

function restaurantFloor(kit: Kit) {
  kit.box('#584651', [9.13, 0.026, 8.53], [0, 0.073, 0])
  for (let i = -8; i <= 8; i++) {
    kit.box('#7e6870', [0.018, 0.007, 8.53], [i * 0.51, 0.089, 0])
    kit.box('#7e6870', [9.13, 0.007, 0.018], [0, 0.09, i * 0.51])
  }
}

function diningWalls(kit: Kit) {
  const rear = -restaurant.depth / 2 + 0.13
  const side = restaurant.width / 2 - 0.245
  for (const y of [0.27, 0.83, 0.97, 2.92]) {
    kit.box(gold, [8.77, 0.035, 0.047], [0, y, rear + 0.12])
    for (const x of [-side, side]) kit.box(gold, [0.045, 0.035, 8.21], [x, y, 0])
  }
  for (const x of [-3.43, -1.74, 0, 1.74, 3.43]) {
    kit.box('#352b40', [1.34, 1.56, 0.045], [x, 1.9, rear + 0.05])
    kit.box('#764f5d', [0.11, 3.28, 0.16], [x - 0.81, 1.74, rear + 0.12])
  }
  for (const z of [-2.84, -0.91, 1.03, 2.95])
    for (const x of [-side, side]) {
      kit.box(panel, [0.055, 1.66, 1.39], [x, 1.97, z])
      kit.box('#764f5d', [0.165, 3.3, 0.105], [x, 1.74, z - 0.85])
    }
  for (const z of [-2.23, 0.62, 3.54]) kit.box(wood, [8.84, 0.13, 0.16], [0, 3.47, z])
  lamp(kit, [-1.6, 3.43, -0.14], 29)
  lamp(kit, [2.41, 3.43, -1.64], 22)
  lamp(kit, [0, 3.43, 3.12], 17)
}

function chair() {
  const kit = atlasKit()
  kit.box(rose, [0.53, 0.1, 0.49], [0, 0.52, 0])
  kit.box('#bc8b82', [0.56, 0.77, 0.105], [0, 0.93, 0.21])
  kit.box(rose, [0.46, 0.65, 0.02], [0, 0.93, 0.149])
  for (const x of [-0.202, 0.202])
    for (const z of [-0.155, 0.16]) {
      kit.box(wood, [0.063, 0.43, 0.069], [x, 0.285, z])
    }
  return kit.root
}

function placeSetting(kit: Kit, [x, y, z]: At, side: number) {
  kit.tube({ color: pale, top: 0.134, bottom: 0.103, height: 0.033, at: [x, y, z], sides: 14 })
  kit.tube({
    color: '#b99c94',
    top: 0.092,
    bottom: 0.092,
    height: 0.006,
    at: [x, y + 0.018, z],
    sides: 14,
  })
  kit.tube({
    color: '#cfaa92',
    top: 0.041,
    bottom: 0.029,
    height: 0.106,
    at: [x + 0.18, y + 0.054, z - side * 0.105],
    sides: 10,
  })
}

function table(kit: Kit, place: (typeof restaurant.tables)[number], seat: THREE.Group) {
  const { x, z, main } = place
  const { width, depth } = restaurantTableSize(main)
  const dx = width * 0.29
  for (const side of [-1, 1]) {
    for (const across of [-1, 1]) {
      const px = x + across * dx
      kit.box(wood, [0.12, 0.82, 0.12], [px, 0.47, z + side * depth * 0.32])
      placeSetting(kit, [px, 0.987, z + side * depth * 0.36], side)
      const instance = seat.clone()
      instance.position.set(px, 0, z + side * (depth / 2 + 0.215))
      instance.rotation.y = side > 0 ? 0 : Math.PI
      kit.root.add(instance)
    }
  }
  kit.box('#a78b89', [width - 0.08, 0.24, depth - 0.08], [x, 0.79, z])
  kit.box(cloth, [width, 0.114, depth], [x, 0.911, z])
  if (main) {
    kit.tube({
      color: '#9e8275',
      top: 0.55,
      bottom: 0.55,
      height: 0.056,
      at: [x, 0.99, z],
      sides: 24,
    })
    kit.tube({
      color: '#b29588',
      top: 0.51,
      bottom: 0.51,
      height: 0.017,
      at: [x, 1.023, z],
      sides: 24,
    })
    for (const [dx, dz, angle] of [
      [-0.42, 0.2, 0.34],
      [0.39, -0.13, -0.42],
    ]) {
      const book = new THREE.Group()
      book.position.set(x + dx, 1.056, z + dz)
      book.rotation.y = angle
      book.add(kit.box(ink, [0.4, 0.032, 0.29], [0, 0, 0]))
      book.add(kit.box(pale, [0.362, 0.014, 0.25], [0, 0.021, 0]))
      book.add(kit.box('#87717c', [0.02, 0.018, 0.25], [0, 0.032, 0]))
      kit.root.add(book)
    }
  }
}

function restaurantDivider(kit: Kit) {
  const { x, z, width, depth, height } = restaurant.divider
  for (const dx of [-1.36, -0.45, 0.45, 1.36]) {
    kit.box(rose, [0.12, height, depth], [x + dx, height / 2 + 0.08, z])
  }
  for (const y of [0.31, 0.59, 0.93]) kit.box(gold, [width, 0.065, depth], [x, y, z])
}

function restaurantFacade(kit: Kit) {
  const z = restaurant.depth / 2
  for (const side of [-1, 1]) {
    const x = side * 2.54
    kit.box('#554255', [1.68, 1.5, 0.098], [x, 1.99, z + 0.135])
    const panes = kit.box('#ce9861', [1.36, 1.22, 0.037], [x, 1.99, z + 0.196])
    panes.material.emissive.set('#d98e42')
    panes.material.emissiveIntensity = 0.35
    kit.box(wood, [1.41, 0.06, 0.045], [x, 1.99, z + 0.226])
    kit.box(wood, [0.048, 1.24, 0.05], [x, 1.99, z + 0.224])
    kit.box('#846552', [1.82, 0.09, 0.3], [x, 1.21, z + 0.19])
  }
  kit.box('#504055', [3.58, 0.16, 1.02], [0, 2.95, z + 0.44])
  kit.box(gold, [3.55, 0.075, 0.055], [0, 2.91, z + 0.961])
  kit.box('#8a6e63', [3.14, 0.15, 0.71], [0, -0.009, z + 0.38])
}

export function buildLiveGoreinuRestaurant(site: Building) {
  const kit = atlasKit()
  restaurantFloor(kit)
  diningWalls(kit)
  restaurantFacade(kit)
  restaurantDivider(kit)
  const seat = chair()
  for (const place of restaurant.tables) table(kit, place, seat)
  const approach = new THREE.CubicBezierCurve(
    new THREE.Vector2(0, 4.93),
    new THREE.Vector2(0.06, 6.15),
    new THREE.Vector2(-1.03, 7.79),
    new THREE.Vector2(-3.24, 8.7),
  )
  kit.root.add(pavedApproach(site, approach))
  return kit.root
}
