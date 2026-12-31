import * as THREE from 'three'
import {
  banquetGallery as gallery,
  banquetSeats,
  limeiroCastle as plan,
} from '@black-whale/island-kit/grandInteriors'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { build as buildChoiceAtlas } from './atlasPlaces/piece-choix-cartes'
import {
  buildDwunRoom,
  buildReceptionHall,
} from '@black-whale/island-kit/three/atlasPlaces/chateau-limeiro'
import { fitAtlasPiece, markAtlasModel } from './atlasPlacement'
import { interiorPortal } from './interiorPortals'

type Kit = ReturnType<typeof atlasKit>
const cream = '#d7bc99'
const chalk = '#b99877'
const bronze = '#be965c'
const green = '#425650'
const burgundy = '#7b3943'
const walnut = '#57403a'
const navy = '#3b484f'

export const castleWall = new THREE.MeshStandardMaterial({ color: '#b59a7d', roughness: 0.9 })
const doorTrim = new THREE.MeshStandardMaterial({ color: '#725947', roughness: 0.82 })

function inlaidFloor({ box }: Kit) {
  const across = 14
  const rows = 10
  const width = plan.width / across
  const depth = plan.depth / rows
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < across; column++) {
      const x = (column + 0.5) * width - plan.width / 2
      const z = (row + 0.5) * depth - plan.depth / 2
      const palette = ['#938a7c', '#a69a87', '#97928b']
      box(palette[(row * 2 + column) % 3], [width - 0.022, 0.032, depth - 0.022], [x, 0.075, z])
      if (Math.abs(x) < 3.05 && z > plan.choice.z)
        box(navy, [0.24, 0.009, 0.24], [x, 0.096, z]).rotation.y = Math.PI / 4
    }
  }
  box(navy, [2.28, 0.02, 7.94], [0, 0.105, 2.26])
  box(burgundy, [5.45, 0.02, 10.77], [6.15, 0.105, -0.5])
  box('#914d44', [5.54, 0.02, 7.95], [-6.15, 0.105, 1.99])
  box('#534349', [5.75, 0.02, 4.12], [0, 0.104, -4.43])
  for (const x of [-1.04, 1.04]) box(bronze, [0.033, 0.009, 7.9], [x, 0.119, 2.26])
}

function chandelier(kit: Kit, [x, y, z]: [number, number, number], ceiling: number) {
  const { root, box, mesh, tube } = kit
  tube({
    color: '#705338',
    top: 0.031,
    bottom: 0.031,
    height: ceiling - y,
    at: [x, (ceiling + y) / 2, z],
  })
  const crown = mesh('couronne du lustre', () => new THREE.TorusGeometry(0.61, 0.036, 8, 40), {
    color: bronze,
    at: [x, y, z],
  })
  crown.rotation.x = Math.PI / 2
  for (let index = 0; index < 8; index++) {
    const theta = (index * Math.PI) / 4
    const [cx, cz] = [x + Math.cos(theta) * 0.61, z + Math.sin(theta) * 0.61]
    tube({
      color: bronze,
      top: 0.074,
      bottom: 0.053,
      height: 0.035,
      at: [cx, y + 0.043, cz],
      sides: 12,
    })
    const candle = box('#fff0bc', [0.057, 0.15, 0.057], [cx, y + 0.126, cz])
    candle.material.emissive.set('#ffc477')
    candle.material.emissiveIntensity = 0.82
  }
  const glow = new THREE.PointLight('#ffd29b', 14, 8)
  glow.position.set(x, y - 0.15, z)
  root.add(glow)
}

function picture(kit: Kit, [x, y, z]: [number, number, number], angle = 0) {
  const frame = atlasKit()
  frame.box(bronze, [0.95, 1.11, 0.07], [0, 0, 0])
  frame.box('#7e6a56', [0.8, 0.963, 0.042], [0, 0, 0.043])
  frame.box('#91a29a', [0.71, 0.52, 0.02], [0, 0.15, 0.07])
  frame.box('#626d56', [0.71, 0.38, 0.024], [0, -0.29, 0.07])
  frame.ovoid('#dcc294', [0.09, 0.083, 0.01], { at: [0.14, 0.275, 0.085] })
  frame.gable('#687871', [0.49, 0.39, 0.018], [-0.11, -0.22, 0.088])
  frame.root.position.set(x, y, z)
  frame.root.rotation.y = angle
  kit.root.add(frame.root)
}

function entranceHall(kit: Kit) {
  const { box, tube, ovoid } = kit
  for (const side of [-1, 1]) {
    const x = side * 2.71
    for (const z of [-0.68, 4.36]) {
      box(chalk, [0.48, 0.96, 0.59], [x, 0.56, z])
      box(bronze, [0.5, 0.082, 0.63], [x, 1.049, z])
      tube({ color: cream, top: 0.15, bottom: 0.19, height: 0.35, at: [x, 1.265, z], sides: 14 })
      ovoid(cream, [0.16, 0.23, 0.14], { at: [x, 1.53, z] })
    }
    box(green, [0.14, 0.24, 8.53], [side * 2.98, 4.92, 2.14])
    picture(kit, [side * 2.957, 2.86, 4.01], (-side * Math.PI) / 2)
    picture(kit, [side * 2.957, 2.86, -0.31], (-side * Math.PI) / 2)
  }
  for (const z of [-0.24, 2.27, 4.78]) {
    box(green, [6.08, 0.28, 0.23], [0, 5.94, z])
    box(bronze, [6.09, 0.028, 0.27], [0, 5.787, z])
  }
  chandelier(kit, [0, 4.17, 3.25], plan.ceiling)
}

function studyFittings(kit: Kit) {
  const { box, root } = kit
  const ceiling = 3.62
  box(green, [6.02, 0.14, 9.11], [-6.14, ceiling, 2.005])
  const source = buildDwunRoom()
  for (const [label, fixture] of [
    ['Bibliothèques de Dwun et List', plan.shelf],
    ['Bureau de Dwun et List', plan.desk],
  ] as const) {
    const fixtureSource = source.getObjectByName(label)!
    const model = fitAtlasPiece(fixtureSource, [fixture.width, fixture.height, fixture.depth])
    model.position.set(fixture.x, 0.075, fixture.z)
    root.add(model)
  }
  const surfaces = source.getObjectByName('Dallage, lambris et porte du cabinet')!
  surfaces.scale.set(0.7, 0.93, 1.16)
  surfaces.position.set(-6.14, -1.02, 1.895)
  root.add(surfaces)
  for (const [index, pile] of plan.stacks.entries()) {
    const books = source.getObjectByName(`Pile de livres ${index + 1}`)!
    const model = fitAtlasPiece(books, [pile.width, pile.height, pile.depth])
    model.position.set(pile.x, 0.075, pile.z)
    root.add(model)
  }
  for (const [index, [x, z]] of plan.bags.entries()) {
    const bag = source.getObjectByName(`Sac du cabinet ${index + 1}`)!
    const model = fitAtlasPiece(bag, [0.45, 0.63, 0.45])
    model.position.set(x, 0.075, z)
    root.add(model)
  }
  const glow = new THREE.PointLight('#ffc584', 9, 5)
  glow.position.set(-7.2, 2.95, 0.9)
  root.add(glow)
}

function receptionHall(kit: Kit) {
  const source = buildReceptionHall()
  source.name = 'Salle de réception, doubles escaliers et galerie'
  const lateralWall = source.getObjectByName('Mur latéral de la galerie')!
  lateralWall.position.x = -lateralWall.position.x
  for (const name of ['Banc de la galerie', 'Assise du banc de la galerie']) {
    source.getObjectByName(name)!.position.x = 4.49
  }
  source.scale.set(gallery.widthScale, 1, gallery.depthScale)
  source.position.set(gallery.x, 0.133 - gallery.floor, gallery.z)
  const landing = atlasKit()
  for (const side of [-1, 1]) {
    landing.box(walnut, [2.15, 0.23, 0.23], [side * 3.53, 3.136, -3.225])
  }
  source.add(landing.root)
  kit.root.add(source)
  chandelier(kit, [5.89, 4.63, -2.65], plan.ceiling)
  chandelier(kit, [5.89, 4.63, 2.5], plan.ceiling)
}

function banquetTable({ box, tube, ovoid }: Kit) {
  const { x, z, width, depth, height } = plan.table
  box(walnut, [width, 0.116, depth], [x, height - 0.058, z])
  box('#ded1b2', [width - 0.048, 0.021, depth - 0.027], [x, height + 0.007, z])
  box(burgundy, [0.24, 0.016, depth], [x, height + 0.028, z])
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      box(walnut, [0.14, 0.72, 0.14], [x + side * 0.54, 0.43, z + end * 2.1])
  }
  for (const seat of banquetSeats) {
    box(walnut, [seat.width, 0.43, seat.depth], [seat.x, 0.29, seat.z])
    box(burgundy, [seat.width, 0.068, seat.depth], [seat.x, 0.525, seat.z])
    box(green, [0.076, 0.55, seat.depth], [seat.x + seat.side * 0.175, 0.78, seat.z])
    tube({
      color: cream,
      top: 0.138,
      bottom: 0.117,
      height: 0.02,
      at: [x + seat.side * 0.42, 0.844, seat.z],
      sides: 20,
    })
    tube({
      color: bronze,
      top: 0.041,
      bottom: 0.026,
      height: 0.11,
      at: [x + seat.side * 0.5, 0.9, seat.z - 0.2],
      sides: 12,
    })
  }
  for (const dz of [-1.65, 0, 1.65]) {
    tube({
      color: bronze,
      top: 0.103,
      bottom: 0.086,
      height: 0.15,
      at: [x, 0.914, z + dz],
      sides: 16,
    })
    ovoid('#d7ba70', [0.125, 0.08, 0.127], { at: [x, 1.02, z + dz] })
  }
}

function choiceRoom(kit: Kit) {
  const { box, root } = kit
  const fittings = buildChoiceAtlas()
  fittings.scale.set(0.7, 0.97, 0.725)
  fittings.position.set(0, -0.02, -4.43)
  root.add(markAtlasModel(fittings, '87'))
  for (const z of [-6.34, -2.39]) {
    box(chalk, [5.89, 0.095, 0.12], [0, 0.95, z])
    box(bronze, [5.9, 0.052, 0.11], [0, 3.06, z])
  }
  box('#b48f72', [6.1, 0.14, 4.29], [0, 3.48, -4.36])
  picture(kit, [1.73, 2.14, -6.42])
  chandelier(kit, [0.55, 2.72, -4.37], 3.48)
}

export function buildLiveCastle() {
  const kit = atlasKit()
  inlaidFloor(kit)
  entranceHall(kit)
  studyFittings(kit)
  receptionHall(kit)
  banquetTable(kit)
  choiceRoom(kit)
  for (const door of [plan.study, plan.banquet, plan.choice]) {
    kit.root.add(interiorPortal(door, { ceiling: plan.ceiling, wall: castleWall, trim: doorTrim }))
  }
  return kit.root
}
