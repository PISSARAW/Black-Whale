import * as THREE from 'three'
import { bopoboBar as bar } from '@black-whale/island-kit/harborInteriors'
import { buildBopoboStreet, buildTavernRoom } from './atlasPlaces/bar-bopobo'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { fitAtlasPiece } from './atlasPlacement'
import { interiorPortal } from './interiorPortals'

type Kit = ReturnType<typeof atlasKit>
type Position = [number, number, number]

const stone = '#4d6170'
const oak = '#422a23'
const brass = '#bd925e'
const amber = '#fec073'
export const barWall = new THREE.MeshStandardMaterial({ color: stone, roughness: 0.96 })
export const barTrim = new THREE.MeshStandardMaterial({ color: '#899aa1', roughness: 0.92 })

function lantern(kit: Kit, [x, y, z]: Position) {
  kit.box(oak, [0.24, 0.045, 0.23], [x, y - 0.14, z])
  kit.tube({ color: oak, top: 0.09, bottom: 0.16, height: 0.095, at: [x, y + 0.15, z], sides: 4 })
  kit.box(amber, [0.15, 0.24, 0.14], [x, y, z]).material.emissive.set('#ad5c25')
  for (const dx of [-0.078, 0.078]) {
    kit.box(oak, [0.018, 0.25, 0.018], [x + dx, y, z + 0.073])
  }
  const light = new THREE.PointLight('#ffc58b', 8, 5.3, 1.65)
  light.position.set(x, y - 0.09, z + 0.18)
  kit.root.add(light)
}

function mountTavernInterior(root: THREE.Group) {
  const source = buildTavernRoom(true)
  const floor = source.getObjectByName('Plancher du bar')!
  const walls = source.getObjectByName('Murs, poutres et banquette murale')!
  const fittings = source.getObjectByName('Lanternes et bouteilles de la salle')!
  for (const section of [floor, walls, fittings]) {
    section.scale.set(0.726, 1, 1.084)
    section.position.set(0, -0.163, 0.977)
    root.add(section)
  }
  // The cutaway's interior lintel becomes the side entry to the service aisle.
  for (const part of walls.children) {
    if (part.position.z === 0.64) part.position.x -= 0.6
  }
  const counter = source.getObjectByName('Comptoir, bouteilles et tabourets')!
  counter.scale.set(0.69, 0.91, 0.77)
  counter.position.set(bar.counter.x - 1.15 * 0.69, -0.15, bar.counter.z + 2.55 * 0.77)
  root.add(counter)
  for (const [index, { x, z }] of bar.tables.entries()) {
    const table = fitAtlasPiece(
      source.getObjectByName(`Table du bar ${index + 1}`)!,
      [0.99, 1.12, 1.78],
    )
    table.position.set(x, 0.075, z)
    root.add(table)
  }
  const challenge = source.getObjectByName('Cercle du défi de Bopobo')!
  const scale = bar.circle.radius / 1.56
  challenge.scale.setScalar(scale)
  challenge.position.set(
    bar.circle.x - 0.86 * scale,
    0.094 - 0.277 * scale,
    bar.circle.z - 0.43 * scale,
  )
  root.add(challenge)
}

function front(kit: Kit) {
  const z = bar.depth / 2
  for (const side of [-1, 1]) {
    kit.box('#654332', [0.59, 2.16, 0.12], [side * 1.14, 1.14, z - 0.13]).rotation.y = -side * 1.14
    for (const y of [0.76, 1.51]) {
      kit.box('#9b6749', [0.27, 0.55, 0.13], [side * 1.14, y, z - 0.13]).rotation.y = -side * 1.14
    }
    kit.box(brass, [0.08, 0.075, 0.19], [side * 1.05, 1.06, z - 0.05])
    lantern(kit, [side * 1.7, 2.48, z + 0.29])
    kit.box('#2e414e', [1.16, 0.94, 0.11], [side * 2.68, 1.87, z + 0.125])
    kit
      .box('#e29450', [0.85, 0.68, 0.034], [side * 2.68, 1.87, z + 0.19])
      .material.emissive.set('#8e421c')
    kit.box(oak, [0.055, 0.69, 0.07], [side * 2.68, 1.87, z + 0.217])
  }
  kit.box('#8d9ba0', [2.05, 0.13, 0.68], [0, -0.003, z + 0.3])
}

function sideGable(kit: Kit) {
  const { box, gable } = kit
  const x = -2.37
  const z = 2.92
  box(stone, [2.28, 1.31, 2.04], [x, 4.12, z])
  gable(stone, [2.28, 1.44, 2.04], [x, 4.77, z])
  for (const side of [-1, 1]) {
    const slope = box('#364c5c', [1.91, 0.14, 2.26], [x + side * 0.56, 5.51, z])
    slope.rotation.z = -side * Math.atan2(1.44, 1.14)
    slope.castShadow = true
  }
  kit
    .mesh('attic window', () => new THREE.CircleGeometry(0.26, 24), {
      color: '#d99253',
      at: [x, 5.01, z + 1.026],
    })
    .material.emissive.set('#865026')
  box(oak, [0.075, 0.53, 0.025], [x, 5.01, z + 1.041])
}

export function buildLiveBopobo() {
  const kit = atlasKit()
  mountTavernInterior(kit.root)
  front(kit)
  sideGable(kit)
  kit.root.add(
    interiorPortal(bar.passage, { ceiling: bar.ceiling, wall: barWall, trim: kit.surface(oak) }),
  )
  const street = buildBopoboStreet()
  street.scale.set(bar.width / 11.62, 1, 0.57)
  street.position.z = bar.depth / 2 - 2.4 * street.scale.z
  kit.root.add(street)
  return kit.root
}
