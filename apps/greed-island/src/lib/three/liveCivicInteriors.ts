import * as THREE from 'three'
import { commonHouse as house, portOffice as office } from '@black-whale/island-kit/civicInteriors'
import type { Building } from '../worldBuildings'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { pavedApproach } from './pavedApproach'

type Kit = ReturnType<typeof atlasKit>
type At = [number, number, number]

const ink = '#403b38'
const oak = '#6d4b37'
const wood = '#986d50'
const pewter = '#887869'
const stone = '#c9baa1'
const marine = '#49646e'
const trim = '#ad9d83'
const paper = '#eddeba'
const floor = 0.075

export const houseWall = new THREE.MeshStandardMaterial({ color: '#765f58', roughness: 0.94 })
export const officeWall = new THREE.MeshStandardMaterial({ color: '#d3c4ac', roughness: 0.92 })
export const officeTrim = new THREE.MeshStandardMaterial({ color: trim, roughness: 0.91 })

function lamp(kit: Kit, [x, y, z]: At, intensity: number) {
  kit.tube({ color: ink, top: 0.026, bottom: 0.026, height: 0.26, at: [x, y + 0.25, z], sides: 8 })
  kit.tube({ color: pewter, top: 0.1, bottom: 0.18, height: 0.12, at: [x, y + 0.07, z], sides: 8 })
  kit.ovoid('#f4bf79', [0.09, 0.1, 0.09], { at: [x, y - 0.02, z] }).material.emissive.set('#aa5d2d')
  const light = new THREE.PointLight('#ffd29e', intensity, 7.5, 1.65)
  light.position.set(x, y - 0.16, z)
  kit.root.add(light)
}

function houseExterior(kit: Kit) {
  const { box } = kit
  const front = house.depth / 2
  for (const side of [-1, 1]) {
    const x = (side * (house.width + house.doorway)) / 4
    for (let row = 0; row < 12; row++)
      box(
        row % 3 ? '#6d6360' : '#837269',
        [(house.width - house.doorway) / 2, 0.23, 0.062],
        [x, 0.261 + row * 0.249, front + 0.13],
      )
    box('#554b46', [0.21, 3.13, 0.35], [side * 3.34, 1.62, front + 0.06])
    box('#624e44', [0.17, 2.45, 0.4], [side * 0.92, 1.24, front + 0.04])
    const leaf = new THREE.Group()
    leaf.position.set(side * 0.86, 0, front - 0.04)
    leaf.rotation.y = side * 1.38
    kit.root.add(leaf)
    leaf.add(box(oak, [0.63, 2.08, 0.07], [side * -0.317, 1.12, 0]))
    for (const dx of [-0.18, 0, 0.18])
      leaf.add(box(wood, [0.04, 1.96, 0.03], [side * -0.317 + dx, 1.12, 0.046]))
  }
  box('#4d494f', [7.28, 0.17, 0.81], [0, 3.17, front + 0.22]).castShadow = true
  box('#685247', [1.93, 0.17, 0.63], [0, -0.012, front + 0.22])
}

function houseSurfaces(kit: Kit) {
  const tiles = ['#a47552', '#997052', '#aa7b5a', '#8f674b']
  for (let col = 0; col < 20; col++) {
    const x = (col - 9.5) * 0.341
    const seam = -1.02 + (col % 4) * 0.3
    for (const [low, high] of [
      [-3.59, seam],
      [seam + 0.018, 3.59],
    ])
      kit.box(
        tiles[(col + (low > -3 ? 1 : 0)) % tiles.length],
        [0.327, 0.024, high - low],
        [x, 0.08, (high + low) / 2],
      )
  }
  for (const z of [-2.49, -0.61, 1.37, 3.14]) {
    kit.box('#4e382f', [6.79, 0.23, 0.26], [0, 3.11, z])
    for (const x of [-3.34, 3.34]) kit.box('#574037', [0.16, 2.88, 0.17], [x, 1.51, z])
  }
  for (const side of [-1, 1]) kit.box('#674a3a', [0.094, 0.71, 6.99], [side * 3.34, 0.43, 0])
  for (const x of [-2.19, 0, 2.19]) houseWindow(kit, x)
}

function houseWindow(kit: Kit, x: number) {
  const z = -house.depth / 2 + 0.144
  kit.box('#65493e', [1.71, 1.01, 0.084], [x, 1.98, z])
  kit.box('#afc6c8', [1.51, 0.83, 0.038], [x, 1.98, z + 0.05]).material.emissive.set('#3d515a')
  for (const dx of [-0.49, -0.245, 0, 0.245, 0.49])
    kit.box('#7e6856', [0.039, 0.86, 0.046], [x + dx, 1.98, z + 0.081])
  for (const y of [1.74, 1.98, 2.22]) kit.box('#7e6856', [1.51, 0.035, 0.046], [x, y, z + 0.081])
  kit.box('#6d5144', [1.76, 0.075, 0.2], [x, 1.455, z + 0.09])
}

function houseBed(kit: Kit) {
  const { x, z, width, depth } = house.bed
  kit.box('#5e4436', [width, 0.19, depth], [x, 0.203, z])
  kit.box('#dfd2c5', [width - 0.08, 0.13, depth - 0.08], [x, 0.36, z])
  kit.box('#f5e9dd', [width * 0.69, 0.123, 0.445], [x, 0.468, z - depth / 2 + 0.39])
  const tileWidth = (width - 0.13) / 5
  const tileDepth = (depth - 0.69) / 7
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 5; col++) {
      const color = (row + col) % 2 ? '#f0dff0' : '#8e719e'
      kit.box(
        color,
        [tileWidth + 0.001, 0.04, tileDepth + 0.001],
        [x + (col - 2) * tileWidth, 0.442, z + 0.28 + (row - 3) * tileDepth],
      )
    }
  }
}

function furniture(
  kit: Kit,
  item: { x: number; z: number; width: number; depth: number; height: number },
) {
  const { x, z, width, depth, height } = item
  kit.box(oak, [width, 0.11, depth], [x, height - 0.04, z])
  for (const side of [-1, 1]) {
    kit.box(
      '#694d3d',
      [width - 0.09, height - 0.11, 0.11],
      [x, floor + (height - 0.11) / 2, z + side * (depth / 2 - 0.085)],
    )
  }
}

function houseFurnishings(kit: Kit) {
  houseBed(kit)
  furniture(kit, house.bench)
  const { x, z, width, depth, height } = house.chest
  kit.box('#73503b', [width, height - 0.055, depth], [x, floor + (height - 0.055) / 2, z])
  kit.box(wood, [width + 0.06, 0.1, depth + 0.05], [x, height + 0.028, z])
  kit.box('#bb996c', [0.029, 0.122, 0.156], [x + width / 2 + 0.01, height - 0.06, z])
  kit.box('#6f5344', [2.78, 0.022, 2.38], [-0.55, 0.101, -0.1])
  for (const jar of house.jars) {
    kit.tube({
      color: '#8e6752',
      top: jar.radius,
      bottom: jar.radius * 0.71,
      height: 0.32,
      at: [jar.x, 0.24, jar.z],
      sides: 11,
    })
    kit.tube({
      color: '#61463b',
      top: jar.radius * 0.77,
      bottom: jar.radius,
      height: 0.062,
      at: [jar.x, 0.425, jar.z],
      sides: 12,
    })
    kit.tube({
      color: '#876750',
      top: jar.radius * 0.78,
      bottom: jar.radius * 0.85,
      height: 0.029,
      at: [jar.x, 0.471, jar.z],
      sides: 12,
    })
  }
  lamp(kit, [-0.76, 2.82, -0.78], 14)
  lamp(kit, [1.76, 2.82, 1.25], 7)
}

const earthPaving = ['#85745f', '#9d8b72', '#9d8870'].map((color) => new THREE.Color(color))

export function buildLiveCommonHouse(site: Building) {
  const kit = atlasKit()
  houseExterior(kit)
  houseSurfaces(kit)
  houseFurnishings(kit)
  const approach = new THREE.CubicBezierCurve(
    new THREE.Vector2(0, house.depth / 2 + 0.43),
    new THREE.Vector2(0, 5.12),
    new THREE.Vector2(1.3, 5.65),
    new THREE.Vector2(1.25, 8),
  )
  kit.root.add(pavedApproach(site, approach, earthPaving))
  return kit.root
}

function officeFacade(kit: Kit) {
  const { box, gable, tube } = kit
  const z = office.depth / 2
  for (const x of [-2.94, -1.2, 1.2, 2.94]) {
    tube({
      color: stone,
      top: 0.099,
      bottom: 0.142,
      height: 2.81,
      at: [x, 1.51, z + 0.49],
      sides: 14,
    })
    for (const y of [0.104, 2.92]) box(trim, [0.33, 0.14, 0.33], [x, y, z + 0.49])
  }
  for (const x of [-2.06, 2.06]) {
    box('#817960', [1.17, 1.42, 0.101], [x, 1.74, z + 0.131])
    box('#7f9c9b', [0.95, 1.21, 0.07], [x, 1.74, z + 0.187])
    box(marine, [0.055, 1.24, 0.074], [x, 1.74, z + 0.226])
    box(marine, [0.98, 0.044, 0.074], [x, 1.73, z + 0.226])
    box(trim, [1.27, 0.079, 0.25], [x, 0.98, z + 0.198])
  }
  box(stone, [6.49, 0.14, 0.67], [0, 0.004, z + 0.35])
  box(marine, [6.73, 0.19, 1.04], [0, 3.08, z + 0.33]).castShadow = true
  gable(stone, [6.3, 0.71, 0.14], [0, 3.18, z + 0.797])
  gable(marine, [6.52, 0.76, 0.1], [0, 3.19, z + 0.749])
}

function officeFloor(kit: Kit) {
  const colors = ['#c5bba4', '#baaf99', '#cec1aa', '#c4b49f']
  for (let row = 0; row < 10; row++) {
    for (let col = 0; col < 10; col++) {
      const x = (col - 4.5) * 0.644
      kit.box(
        colors[(row * 3 + col) % colors.length],
        [0.63, 0.025, 0.637],
        [x, 0.08, (row - 4.5) * 0.651],
      )
    }
  }
  for (const side of [-1, 1]) {
    kit.box('#839094', [0.075, 0.73, 6.22], [side * 3.16, 0.43, 0])
    kit.box('#685e50', [0.095, 0.09, 6.25], [side * 3.16, 0.811, 0])
  }
  kit.box('#839094', [6.35, 0.69, 0.072], [0, 0.41, -3.155])
  kit.box('#665b50', [6.31, 0.13, 0.24], [0, 3.25, 1.74])
  kit.box('#6e7879', [2.18, 0.038, 0.81], [0, 0.096, 2.65])
}

function ledger(kit: Kit, at: At) {
  const leaf = new THREE.Group()
  leaf.position.set(...at)
  leaf.rotation.y = -0.13
  kit.root.add(leaf)
  leaf.add(kit.box('#735448', [0.574, 0.036, 0.372], [0, 0, 0]))
  for (const side of [-1, 1]) {
    leaf.add(kit.box(paper, [0.259, 0.021, 0.336], [side * 0.142, 0.026, 0]))
    for (let row = 0; row < 4; row++)
      leaf.add(
        kit.box(
          '#a9916c',
          [0.18 - (row % 2) * 0.056, 0.008, 0.018],
          [side * 0.142, 0.039, row * 0.054 - 0.088],
        ),
      )
  }
}

function officeDesk(kit: Kit) {
  const { x, z, width, depth, height } = office.counter
  kit.box('#755040', [width - 0.15, 0.9, depth - 0.11], [x, 0.51, z])
  kit.box('#483a35', [width, 0.113, depth], [x, height - 0.056, z])
  for (let index = 0; index < 5; index++) {
    const panel = x + (index - 2) * 0.66
    kit.box('#a88b65', [0.59, 0.59, 0.043], [panel, 0.543, z + depth / 2 - 0.03])
    kit.box('#82664e', [0.485, 0.484, 0.05], [panel, 0.543, z + depth / 2 - 0.012])
  }
  ledger(kit, [x - 0.47, height + 0.022, z + 0.11])
  for (let index = 0; index < 3; index++)
    kit.box(
      paper,
      [0.27, 0.015, 0.141],
      [x + 0.65 + index * 0.029, height + 0.012 + index * 0.012, z + 0.141],
    ).rotation.y = -0.19 + index * 0.11
  kit.tube({
    color: '#607477',
    top: 0.075,
    bottom: 0.071,
    height: 0.08,
    at: [x + 1.04, height + 0.039, z - 0.046],
    sides: 11,
  })
  kit.box('#765a40', [0.027, 0.216, 0.022], [x + 1.04, height + 0.158, z - 0.047]).rotation.z = 0.27
}

function harborChart(kit: Kit) {
  const z = -3.15
  kit.box('#605247', [2.71, 1.55, 0.082], [0, 2.08, z])
  kit.box('#b1b8a0', [2.56, 1.4, 0.069], [0, 2.08, z + 0.035])
  const coast = new THREE.Shape()
    .moveTo(-1.27, -0.69)
    .lineTo(-0.6, -0.69)
    .lineTo(-0.37, -0.44)
    .lineTo(-0.53, -0.24)
    .lineTo(-0.17, -0.08)
    .lineTo(-0.06, 0.23)
    .lineTo(0.52, 0.33)
    .lineTo(0.67, 0.68)
    .lineTo(-1.27, 0.68)
    .closePath()
  kit.mesh('bord de la baie', () => new THREE.ShapeGeometry(coast), {
    color: '#cfbc8f',
    at: [0, 2.08, z + 0.077],
  })
  for (const [x, y, angle] of [
    [0.38, 2.01, 0.44],
    [0.66, 2.14, 0.41],
    [0.95, 2.24, 0.28],
  ])
    kit.box('#7a918e', [0.18, 0.021, 0.012], [x, y, z + 0.083]).rotation.z = angle
  kit.mesh('repère de quai', () => new THREE.TorusGeometry(0.075, 0.011, 5, 22), {
    color: '#a96f58',
    at: [-0.085, 2.179, z + 0.09],
  })
}

function officeFurnishings(kit: Kit) {
  for (const cab of office.cabinets) {
    kit.box('#66524a', [cab.width, cab.height, cab.depth], [cab.x, floor + cab.height / 2, cab.z])
    for (const y of [0.34, 0.71, 1.08]) {
      kit.box('#93775e', [cab.width - 0.11, 0.28, 0.04], [cab.x, y + 0.07, cab.z + 0.184])
      kit.box('#b9a480', [0.14, 0.037, 0.049], [cab.x, y + 0.075, cab.z + 0.22])
    }
  }
  const { bench } = office
  furniture(kit, bench)
  officeDesk(kit)
  harborChart(kit)
  lamp(kit, [0, 3.1, -0.22], 14)
  lamp(kit, [0, 3.1, 2.22], 8)
}

export function buildLivePortOffice(site: Building) {
  const kit = atlasKit()
  officeFacade(kit)
  officeFloor(kit)
  officeFurnishings(kit)
  const approach = new THREE.CubicBezierCurve(
    new THREE.Vector2(0, office.depth / 2 + 0.58),
    new THREE.Vector2(-0.75, 4.8),
    new THREE.Vector2(-4.81, 3.1),
    new THREE.Vector2(-9.33, 2.92),
  )
  kit.root.add(pavedApproach(site, approach))
  return kit.root
}
