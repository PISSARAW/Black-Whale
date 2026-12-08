import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'
import { buildChurch } from './church'

const stone = 0xb5a58e
const trim = 0xd3c0a3
const mortar = 0x7d6e5c
const iron = 0x544d42
const weatheredWood = 0x78604a
const soil = 0x8d7b64
const dust = 0xa99980
const gateZ = 4.65
const stoneColours = [0x9a8b76, 0xa3947e, 0xaa9b83, 0xb5a489, 0xa0917b, 0x948873]

function noise(index: number, salt: number) {
  const value = Math.sin((index + 17) * 123.718 + salt * 313.73) * 43758.5453
  return value - Math.floor(value)
}

function wornPaving(into: BanquetDetailBuilder) {
  into.box([41, 0.26, 34], { at: [0, -0.164, 6], colour: soil })
  into.polygon(
    [
      [-4.9, -9],
      [4.9, -9],
      [5.18, 3.9],
      [4.35, 7.3],
      [3.58, 18.5],
      [-2.7, 23],
      [-4.7, 11],
      [-6.6, 3.8],
    ],
    { at: [0, -0.016, 0], colour: dust },
  )
  into.polygon(
    [
      [-17.5, 1.1],
      [-7.3, 0.55],
      [-4.3, 5.3],
      [2, 6],
      [8.6, 2.85],
      [17.8, 2.4],
      [20.4, 6.35],
      [6.2, 7.3],
      [0, 9.4],
      [-7.9, 8.35],
      [-19.5, 6.0],
    ],
    { at: [0, -0.018, 0], colour: 0xa4947d },
  )

  for (let row = 0; row < 31; row++) {
    const z = -8.45 + row * 0.494
    for (let column = 0; column < 16; column++) {
      const index = row * 16 + column
      const x = (column - 7.5) * 0.48 + (row % 2) * 0.22
      const trimEdge = Math.abs(x) > 2.05 && noise(index, 4) < 0.25
      const brokenStone = noise(index, 1) < 0.06
      if (trimEdge || brokenStone) continue
      into.box([0.436 + noise(index, 5) * 0.036, 0.015, 0.457 + noise(index, 7) * 0.021], {
        at: [x + (noise(index, 2) - 0.5) * 0.025, -0.0075, z],
        rotation: [0, (noise(index, 3) - 0.5) * 0.055, 0],
        colour: stoneColours[index % stoneColours.length],
      })
    }
  }

  for (let i = 0; i < 180; i++) {
    const x = (noise(i, 1) - 0.5) * 40
    const z = -9.5 + noise(i, 4) * 31
    if (Math.abs(x) < 4.25 && z < 7.1) continue
    const size = 0.045 + noise(i, 0) * 0.21
    into.sphere([size, size * 0.28, size * 0.64], {
      at: [x, -0.016, z],
      colour: stoneColours[i % 6],
    })
  }
}

function retainingWall(into: BanquetDetailBuilder, { x, length }: { x: number; length: number }) {
  const base = 0.64
  into.box([length, base, 0.37], { at: [x, base / 2, gateZ], colour: mortar })
  into.box([length + 0.05, 0.09, 0.49], { at: [x, base + 0.045, gateZ], colour: trim })
  const blockCount = Math.ceil(length / 0.67)
  const width = length / blockCount
  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < blockCount; column++) {
      const centre = x - length / 2 + (column + 0.5) * width
      const y = 0.11 + row * 0.21
      const colour = stoneColours[(row + column * 5 + Math.round(Math.abs(x))) % 6]
      for (const z of [gateZ - 0.19, gateZ + 0.19]) {
        into.box([width - 0.024, 0.184, 0.026], { at: [centre, y, z], colour })
      }
    }
  }
  into.box([length, 0.041, 0.055], { at: [x, 1.27, gateZ], colour: iron })
  for (let i = 0; i < blockCount * 2; i++) {
    const q = (i + 0.5) / (blockCount * 2)
    const p = x + (q - 0.5) * length
    into.box([0.031, 0.59, 0.035], { at: [p, 0.986, gateZ], colour: iron })
    into.cylinder(
      { radius: 0.007, bottom: 0.035, height: 0.09, sides: 4 },
      { at: [p, 1.32, gateZ], colour: iron },
    )
  }
}

function pier(into: BanquetDetailBuilder, x: number) {
  into.box([0.87, 0.14, 0.87], { at: [x, 0.07, gateZ], colour: stone })
  for (let i = 0; i < 7; i++) {
    const offset = i === 6 ? 0.12 : 0
    into.box([0.72 + offset, 0.267, 0.72 + offset], {
      at: [x, 0.277 + 0.276 * i, gateZ],
      colour: i === 6 ? trim : stoneColours[(i + 2) % 6],
    })
  }
  const cap = new THREE.CylinderGeometry(0.39, 0.62, 0.19, 4)
  into.add(cap, { at: [x, 2.14, gateZ], rotation: [0, Math.PI / 4, 0], colour: trim })
  into.sphere([0.13, 0.148, 0.13], { at: [x, 2.39, gateZ], colour: stone })
}

function gateLeaf(side: number) {
  const into = new BanquetDetailBuilder(THREE)
  const width = 1.98
  for (const y of [0.19, 0.84, 1.56]) {
    into.box([width, 0.044, 0.043], { at: [(side * width) / 2, y, 0], colour: iron })
  }
  for (let i = 0; i < 10; i++) {
    const x = i * 0.213
    const height = 1.52 + Math.sin((i / 9) * Math.PI) * 0.21
    into.box([0.032, height, 0.044], { at: [side * x, height / 2 + 0.16, 0], colour: iron })
    into.cylinder(
      { radius: 0.006, bottom: 0.041, height: 0.088, sides: 4 },
      { at: [side * x, height + 0.19, 0], colour: iron },
    )
    into.ring({ radius: 0.066, tube: 0.011 }, { at: [side * (x + 0.106), 1.446, 0], colour: iron })
  }
  const leaf = into.finish(
    side > 0 ? 'church-approach-gate-leaf-left' : 'church-approach-gate-leaf-right',
  )
  leaf.position.set(-side * 1.97, 0, gateZ)
  leaf.rotation.y = side * 1.31
  return leaf
}

function bench(into: BanquetDetailBuilder, { x, z }: { x: number; z: number }) {
  for (const dx of [-0.73, 0.73]) {
    into.box([0.23, 0.37, 0.41], { at: [x + dx, 0.185, z], colour: stone })
    into.box([0.058, 0.42, 0.065], { at: [x + dx, 0.58, z - 0.19], colour: iron })
  }
  for (const dz of [-0.15, 0, 0.15]) {
    into.box([2.02, 0.075, 0.138], { at: [x, 0.412, z + dz], colour: weatheredWood })
  }
  into.box([2.02, 0.177, 0.061], { at: [x, 0.81, z - 0.22], colour: weatheredWood })
}

function noticeboard(into: BanquetDetailBuilder, at: Point3) {
  const [x, , z] = at
  for (const dx of [-0.49, 0.49]) {
    into.box([0.098, 1.72, 0.14], { at: [x + dx, 0.86, z], colour: weatheredWood })
  }
  into.box([1.13, 0.72, 0.056], { at: [x, 1.35, z + 0.034], colour: 0x615342 })
  into.box([1.29, 0.074, 0.24], { at: [x, 1.75, z + 0.022], colour: trim })
  for (const [dx, dy, colour] of [
    [-0.28, 1.36, 0xcbb388],
    [0.05, 1.43, 0xd0bb90],
    [0.32, 1.31, 0xaba58e],
  ]) {
    into.box([0.24, 0.32, 0.003], {
      at: [x + dx, dy, z + 0.066],
      rotation: [0, 0, -dx / 4],
      colour,
    })
  }
}

function planters(into: BanquetDetailBuilder) {
  for (const at of [
    [-5.5, 0, -5.7],
    [5.4, 0, -4.85],
    [8.5, 0, 0.75],
  ] as Point3[]) {
    const [x, , z] = at
    into.cylinder(
      { radius: 0.37, bottom: 0.28, height: 0.42, sides: 10 },
      { at: [x, 0.21, z], colour: 0x8f684e },
    )
    into.cylinder(
      { radius: 0.385, height: 0.065, sides: 10 },
      { at: [x, 0.395, z], colour: 0xa48164 },
    )
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2
      const offset = 0.13 + noise(i, x) * 0.18
      into.sphere([0.13, 0.13, 0.15], {
        at: [x + Math.sin(angle) * offset, 0.45 + noise(i, z) * 0.34, z + Math.cos(angle) * offset],
        colour: [0x77764f, 0x6a6b45, 0x898255][i % 3],
      })
    }
  }
}

interface House {
  x: number
  z: number
  width: number
  height: number
  depth: number
  tone: number
  roof: number
}

function leanRoof(into: BanquetDetailBuilder, { x, z, width, height, depth, roof }: House) {
  const angle = 0.13
  into.box([width + 0.54, 0.14, depth + 0.68], {
    at: [x, height + 0.21, z],
    rotation: [angle, 0, 0],
    colour: roof,
  })
  for (let i = 0; i <= 12; i++) {
    const px = x + (width + 0.44) * (i / 12 - 0.5)
    into.box([0.036, 0.047, depth + 0.66], {
      at: [px, height + 0.29, z],
      rotation: [angle, 0, 0],
      colour: i % 4 === 1 ? 0x8d7463 : 0x706459,
    })
  }
}

function house(into: BanquetDetailBuilder, data: House) {
  const { x, z, width, height, depth, tone } = data
  const frontZ = z + depth / 2
  into.box([width, height, depth], { at: [x, height / 2, z], colour: tone })
  leanRoof(into, data)
  for (const proportion of [-0.32, 0.06, 0.32]) {
    const sideX = x + width * proportion
    const y = proportion === -0.32 ? 0.84 : 1.34
    const windowHeight = proportion === -0.32 ? 1.68 : 0.55
    into.box([0.72, windowHeight, 0.08], { at: [sideX, y, frontZ], colour: weatheredWood })
    into.box([0.59, windowHeight - 0.12, 0.09], {
      at: [sideX, y, frontZ + 0.016],
      colour: 0x514b41,
    })
  }
  for (const dx of [-0.49, -0.15, 0.49]) {
    into.box([0.075, height, 0.055], {
      at: [x + width * dx, height / 2, frontZ + 0.05],
      colour: weatheredWood,
    })
  }
  into.box([width, 0.078, 0.07], { at: [x, height - 0.21, frontZ + 0.05], colour: stone })
}

function neighborhoodEdge(into: BanquetDetailBuilder) {
  const houses: House[] = [
    { x: -12.8, z: -5.5, width: 4, height: 3.4, depth: 4, tone: 0x9c876b, roof: 0x6f6256 },
    { x: -16.9, z: -3.2, width: 4, height: 2.32, depth: 3.4, tone: 0x928476, roof: 0x705543 },
    { x: 11.6, z: -4.9, width: 3.7, height: 2.66, depth: 4.8, tone: 0xa88d70, roof: 0x816352 },
    { x: 15.7, z: -2.94, width: 4.28, height: 3.38, depth: 4.05, tone: 0x9b8980, roof: 0x766359 },
    { x: 18.9, z: -5.37, width: 3.28, height: 2.54, depth: 4.03, tone: 0xa19076, roof: 0x63564d },
  ]
  houses.forEach((unit) => house(into, unit))
  for (const x of [-14.45, 9.9, 10.77, 14.4, 17.46]) {
    into.box([0.49, 0.04, 0.57], { at: [x, 0.02, 0.8], colour: trim })
    into.box([0.46, 0.27, 0.41], { at: [x, 0.182, 0.8], colour: weatheredWood })
  }
}

export function buildChurchHamlet() {
  const hamlet = new THREE.Group()
  hamlet.name = 'meteor-city-church-hamlet'
  for (const side of [-1, 1]) {
    for (let index = 0; index < 5; index++) {
      const into = new BanquetDetailBuilder(THREE)
      house(into, {
        x: 0,
        z: 0,
        width: 1.9 + 0.65 * noise(index, side),
        depth: 1.55 + 0.61 * noise(index, side + 4),
        height: 1.63 + 0.47 * noise(index, side + 3),
        tone: [0x9c876b, 0x82735e, 0xa5957a][(index + side + 3) % 3],
        roof: [0x706459, 0x89715c, 0x5c635e][(index + side + 2) % 3],
      })
      const hut = into.finish('hamlet-house')
      hut.position.set(side * (4.38 + 0.46 * noise(index, side + 1)), 0, 7.64 + 2.61 * index)
      hut.rotation.y = -side * (Math.PI / 2 - 0.14 + 0.28 * noise(index, side + 2))
      hamlet.add(hut)
    }
  }
  const verge = new BanquetDetailBuilder(THREE)
  for (const side of [-1, 1]) {
    for (let index = 0; index < 21; index++) {
      const z = 6.65 + index * 0.604
      const x = side * (2.31 + 0.31 * noise(index, side))
      verge.box([0.12, 0.38, 0.13], { at: [x, 0.17, z], colour: weatheredWood })
      verge.box([0.16, 0.075, 0.52], { at: [x, 0.23, z + 0.28], colour: index % 4 ? mortar : soil })
    }
  }
  hamlet.add(verge.finish('hamlet-road-verge'))
  return hamlet
}

function marker(name: string, point: Point3) {
  const mark = new THREE.Object3D()
  mark.name = 'church-approach-mark-' + name
  mark.position.set(...point)
  return mark
}

/** Continuous stage from the neighborhood road, past the gate, to the church threshold. */
export function buildChurchApproach(withArch = false): THREE.Group {
  const landscape = new BanquetDetailBuilder(THREE)
  wornPaving(landscape)
  neighborhoodEdge(landscape)
  const streetFurniture = new BanquetDetailBuilder(THREE)
  for (const side of [-1, 1]) {
    retainingWall(streetFurniture, { x: side * 7.15, length: 9.52 })
    pier(streetFurniture, side * 2.4)
    bench(streetFurniture, { x: side * 5.48, z: 2.56 })
  }
  noticeboard(streetFurniture, [-3.23, 0, 3.82])
  planters(streetFurniture)
  if (withArch) {
    for (let index = 0; index < 19; index++) {
      const angle = index * Math.PI / 18
      streetFurniture.box([0.40, 0.39, 0.50], {
        at: [2.4 * Math.cos(angle), 2.31 + 1.58 * Math.sin(angle), gateZ],
        rotation: [0, 0, Math.atan2(1.58 * Math.cos(angle), -2.4 * Math.sin(angle))],
        colour: index === 9 ? trim : stoneColours[index % stoneColours.length],
      })
    }
  }

  const church = buildChurch()
  church.position.z = -17.7
  const scene = new THREE.Group()
  scene.name = 'meteor-city-church-approach'
  scene.add(
    landscape.finish('church-approach-ground-and-neighborhood'),
    streetFurniture.finish('church-approach-courtyard-furnishings'),
    church,
    gateLeaf(-1),
    gateLeaf(1),
    marker('welcome', [-1.45, 0, 2.75]),
    marker('children-exit', [-0.5, 0, -2.05]),
    marker('uvo-group', [1.35, 0, 1.8]),
    marker('side-path', [8.5, 0, 3.45]),
  )
  return scene
}
