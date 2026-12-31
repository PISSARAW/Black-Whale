import * as THREE from 'three'
import { doriasCasino as plan } from '@black-whale/island-kit/grandInteriors'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildCasinoFinishes, buildCasinoFixtures, casinoSeat } from './atlasPlaces/casino-dorias'
import { interiorPortal } from './interiorPortals'

type Kit = ReturnType<typeof atlasKit>
const wine = '#79313d'
const garnet = '#532631'
const bronze = '#bd9252'
const walnut = '#3e2931'
const cream = '#bc9d7e'

export const casinoWall = new THREE.MeshStandardMaterial({ color: '#674046', roughness: 0.88 })
const portalTrim = new THREE.MeshStandardMaterial({ color: cream, roughness: 0.81 })

function carpet({ box }: Kit) {
  const runners = [
    { z: 4.9, depth: 2.65, color: '#642c41' },
    { z: -4.87, depth: 2.65, color: '#5e4439' },
  ]
  for (const { z, depth, color } of runners) {
    box(color, [3.62, 0.015, depth], [0, 0.115, z])
    for (const x of [-1.69, 1.69]) box(bronze, [0.026, 0.012, depth], [x, 0.125, z])
    for (const end of [-1, 1])
      box(bronze, [3.38, 0.012, 0.027], [0, 0.125, z + end * (depth / 2 - 0.12)])
  }
  box('#a36258', [0.26, 0.006, 0.26], [0, 0.13, 4.87]).rotation.y = Math.PI / 4
  box(garnet, [0.16, 0.009, 0.16], [0, 0.131, 4.87]).rotation.y = Math.PI / 4
}

function sourceSlotRoom(root: THREE.Group) {
  const source = buildCasinoFixtures()
  const left = plan.rows.length
  for (const [index, pair] of source.children.entries()) {
    const side = index < left ? -1 : 1
    const z = plan.rows[index % left]
    const [machine, stool] = pair.children
    machine.rotation.y = (-side * Math.PI) / 2
    machine.position.set(plan.machineX * side, 0.079, z)
    stool.position.set(plan.stoolX * side, 0.075, z)
  }
  source.name = 'Dix-huit machines et leurs tabourets'
  root.add(source)

  const finishes = buildCasinoFinishes()
  const center = (plan.lobby.z + plan.salon.z) / 2
  finishes.floor.scale.set((plan.width - 0.24) / 10.5, 1, (plan.lobby.z - plan.salon.z) / 8.65)
  finishes.floor.position.set(0, 0.097, center)
  finishes.structure.scale.set((plan.width - 0.4) / 10.5, 1, 0.59)
  // Mount the cutaway's closed end against the poker room's rear wall,
  // beyond both openings in the playable floor plan.
  finishes.structure.position.set(0, 0.075, -3.83)
  root.add(finishes.floor, finishes.structure)
}

function ceiling({ root, box, tube }: Kit) {
  for (const z of [-2.76, -0.72, 1.32, 3.15]) {
    box(garnet, [plan.width, 0.19, 0.18], [0, 4.34, z])
    box(bronze, [plan.width, 0.031, 0.23], [0, 4.24, z])
  }
  for (const [x, z, y] of [
    [0, 4.83, 3.3],
    [0, 0.62, 4.06],
    [0, -2.02, 4.06],
    [0, -5.17, 3.26],
  ]) {
    tube({ color: bronze, top: 0.04, bottom: 0.04, height: 0.55, at: [x, y + 0.26, z] })
    tube({ color: bronze, top: 0.19, bottom: 0.31, height: 0.18, at: [x, y, z], sides: 24 })
    const glass = tube({
      color: '#ffdb98',
      top: 0.245,
      bottom: 0.245,
      height: 0.042,
      at: [x, y - 0.08, z],
      sides: 24,
    })
    glass.material.emissive.set('#ffbf68')
    glass.material.emissiveIntensity = 1.28
    const light = new THREE.PointLight('#ffd18c', 13, 7)
    light.position.set(x, y - 0.18, z)
    root.add(light)
  }
  box(walnut, [plan.width - 0.1, 0.13, 2.49], [0, 3.7, 4.93])
  box(walnut, [plan.width - 0.1, 0.13, 2.71], [0, 3.64, -4.91])
}

function pokerRoom({ root, box, tube }: Kit) {
  const { x, z, width, depth } = plan.poker
  tube({ color: walnut, top: 0.17, bottom: 0.28, height: 0.68, at: [x, 0.42, z], sides: 14 })
  const rail = tube({
    color: bronze,
    top: width / 2,
    bottom: width / 2,
    height: 0.11,
    at: [x, 0.79, z],
    sides: 32,
  })
  rail.scale.z = depth / width
  const felt = tube({
    color: '#44614b',
    top: width / 2 - 0.08,
    bottom: width / 2 - 0.08,
    height: 0.032,
    at: [x, 0.853, z],
    sides: 32,
  })
  felt.scale.z = depth / width
  for (const [index, dx] of [-0.46, 0.06, 0.34].entries()) {
    const card = box('#e6cfa7', [0.085, 0.008, 0.14], [x + dx, 0.875, z + 0.08])
    card.rotation.y = (index - 1) * 0.32
    tube({
      color: wine,
      top: 0.037,
      bottom: 0.037,
      height: 0.027,
      at: [x + dx, 0.887, z - 0.13],
      sides: 14,
    })
  }
  const stool = casinoSeat()
  for (const seat of plan.pokerSeats) {
    const model = stool.clone()
    model.position.set(seat, 0.075, z)
    root.add(model)
  }
  const back = -plan.depth / 2 + 0.14
  for (const x of [-2.7, 0, 2.7]) {
    box(garnet, [1.32, 1.46, 0.09], [x, 2.18, back])
    box(bronze, [0.53, 0.53, 0.027], [x, 2.22, back + 0.06]).rotation.z = Math.PI / 4
    box('#a36157', [0.41, 0.41, 0.03], [x, 2.22, back + 0.078]).rotation.z = Math.PI / 4
  }
}

export function buildLiveCasino() {
  const kit = atlasKit()
  carpet(kit)
  ceiling(kit)
  sourceSlotRoom(kit.root)
  pokerRoom(kit)
  const surfaces = { ceiling: plan.ceiling, wall: casinoWall, trim: portalTrim }
  kit.root.add(interiorPortal(plan.lobby, surfaces), interiorPortal(plan.salon, surfaces))
  return kit.root
}
