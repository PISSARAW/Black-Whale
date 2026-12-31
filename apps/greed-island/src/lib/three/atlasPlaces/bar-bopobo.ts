import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = [number, number, number]

const stone = '#4d6170'
const timber = '#3a261f'
const darkWood = '#55372a'
const roof = '#303f50'
const brass = '#9b6b42'

function mountSection(kit: Kit, start: number, name: string) {
  const section = new THREE.Group()
  section.name = name
  section.add(...kit.root.children.slice(start))
  kit.root.add(section)
}

// Épisodes 67–68 de 2011. La coupe réunit la façade, le seuil et la salle sur un seul socle.
export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Bar de Bopobo'
  streetAndFloor(kit)
  facade(kit)
  kit.root.add(buildTavernRoom())
  return kit.root
}

export function buildTavernFront() {
  const kit = atlasKit()
  facade(kit)
  return kit.root
}

export function buildTavernRoom(onTerrain = false) {
  const kit = atlasKit()
  kit.root.name = 'Salle et cercle de défi du bar de Bopobo'
  if (onTerrain) {
    streetAndFloor(kit, true)
    mountSection(kit, 0, 'Plancher du bar')
  }
  room(kit)
  kit.root.add(buildBopoboChallenge())
  return kit.root
}

export function buildBopoboStreet() {
  const kit = atlasKit()
  kit.root.name = 'Rue pavée devant le bar de Bopobo'
  streetAndFloor(kit, false, true)
  threshold(kit)
  return kit.root
}

function streetAndFloor({ box }: Kit, roomOnly = false, streetOnly = false) {
  if (!roomOnly) {
    if (!streetOnly) box('#343e46', [11.8, 0.4, 9.5], [0, -0.24, 0.1])
    box('#59646c', [11.62, 0.1, 2.45], [0, -0.02, 3.53])
    const paving = ['#64737c', '#73818a', '#596672', '#697987']
    for (let row = 0; row < 6; row++) {
      for (let column = 0; column < 18; column++) {
        const offset = (row % 2) * 0.28
        box(
          paving[(row * 3 + column) % paving.length],
          [0.6, 0.06, 0.36],
          [-5.47 + column * 0.625 + offset, 0.05, 2.57 + row * 0.4],
        )
      }
    }
  }
  if (streetOnly) return
  box('#3a2925', [10.45, 0.22, 6.83], [-0.08, 0.09, -0.93])

  function layInteriorPlanks() {
    const planks = ['#895743', '#724636', '#96624a', '#825240', '#78513c']
    for (let column = 0; column < 39; column++) {
      const x = -5.15 + column * 0.267
      const joints = [-4.3, -2.35 + (column % 4) * 0.25, 0.06 + (column % 3) * 0.31, 2.5]
      for (let index = 0; index < 3; index++) {
        const start = joints[index]
        const end = joints[index + 1]
        box(
          planks[(column * 3 + index) % planks.length],
          [0.257, 0.07, end - start - 0.016],
          [x, 0.22, (start + end) / 2],
        )
      }
    }
  }
  layInteriorPlanks()
  if (roomOnly) return
  threshold({ box })
}

function threshold({ box }: Pick<Kit, 'box'>) {
  box('#849099', [3.25, 0.16, 0.55], [-3.02, 0.16, 2.58])
  for (const x of [-4.1, -3.02, -1.94]) box('#a2acaf', [1.035, 0.045, 0.48], [x, 0.254, 2.59])
}

function facade(kit: Kit) {
  const { box, mesh } = kit
  const entrance = -3.04
  const spring = 2.17
  mesh(
    'maçonnerie du seuil',
    () => {
      const shape = new THREE.Shape()
        .moveTo(-5.3, 0.21)
        .lineTo(entrance - 0.94, 0.21)
        .lineTo(entrance - 0.94, spring)
        .absarc(entrance, spring, 0.94, Math.PI, 0, true)
        .lineTo(entrance + 0.94, 0.21)
        .lineTo(-0.88, 0.21)
        .lineTo(-0.88, 4.12)
        .lineTo(-5.3, 4.12)
        .closePath()
      return new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false })
    },
    { color: stone, at: [0, 0, 2.09] },
  )

  for (const x of [-4.68, -1.48]) {
    box('#364751', [1.22, 0.49, 0.43], [x, 0.45, 2.26])
    for (let row = 0; row < 8; row++) {
      const y = 0.81 + row * 0.4
      const offset = (row % 2) * 0.16
      for (const shift of [-0.35, 0.22]) {
        const facing = ['#586d79', '#627684', '#526672'][(row + (shift > 0 ? 1 : 0)) % 3]
        box(facing, [0.51, 0.35, 0.05], [x + shift + offset, y, 2.47])
      }
    }
  }
  for (const x of [entrance - 1.04, entrance + 1.04]) {
    for (let row = 0; row < 5; row++) box('#81939b', [0.2, 0.37, 0.17], [x, 0.4 + row * 0.39, 2.5])
  }
  for (let index = 0; index < 11; index++) {
    const angle = ((index + 0.5) * Math.PI) / 11
    box(
      index === 5 ? '#a9aaa0' : '#87999f',
      [0.28, index === 5 ? 0.29 : 0.225, 0.17],
      [entrance + Math.cos(angle) * 1.044, spring + Math.sin(angle) * 1.044, 2.5],
    ).rotation.z = angle - Math.PI / 2
  }
  doorLeaf(kit, entrance - 0.91, -1)
  doorLeaf(kit, entrance + 0.91, 1)

  box('#415461', [0.4, 3.9, 6.7], [-5.13, 2.16, -1.17])
  box(stone, [2.55, 4.87, 2.48], [-3.99, 2.64, -2.95])
  roofGable(kit, [4.57, 2.05, 2.17], [-3.08, 4.11, 1.42])
  roofGable(kit, [2.72, 1.92, 3.02], [-4.01, 5.07, -2.89])
  archWindow(kit, [-3.08, 4.18, 2.523], 0.32)
  archWindow(kit, [-3.99, 4.79, -1.698], 0.25)
  lantern(kit, [-1.46, 2.79, 2.72])
  lantern(kit, [-4.75, 2.71, 2.72])
}

function doorLeaf({ root, box }: Kit, hinge: number, side: number) {
  const leaf = new THREE.Group()
  leaf.position.set(hinge, 0, 2.37)
  leaf.rotation.y = side * 0.91
  root.add(leaf)
  const center = -side * 0.4
  leaf.add(box(timber, [0.8, 1.93, 0.12], [center, 1.25, 0]))
  for (const y of [0.82, 1.65]) {
    leaf.add(box('#9a6948', [0.64, 0.69, 0.04], [center, y, 0.068]))
    leaf.add(box('#66432f', [0.52, 0.57, 0.047], [center, y, 0.086]))
  }
  leaf.add(box(brass, [0.11, 0.07, 0.08], [-side * 0.67, 1.23, 0.098]))
}

function roofGable({ box, gable }: Kit, [width, rise, depth]: Point, [x, y, z]: Point) {
  gable(stone, [width - 0.2, rise, depth - 0.11], [x, y, z])
  const slope = Math.hypot(width / 2, rise)
  const pitch = Math.atan2(rise, width / 2)
  const ridge = y + rise
  for (const side of [-1, 1]) {
    box(
      roof,
      [slope + 0.33, 0.17, depth + 0.26],
      [x + (side * width) / 4, y + rise / 2, z],
    ).rotation.z = -side * pitch
    for (let index = 0; index < 7; index++) {
      const fraction = (index + 1) / 8
      box(
        ['#415368', '#4a5d71'][index % 2],
        [0.065, 0.067, depth + 0.29],
        [x + (side * width * fraction) / 2, ridge - rise * fraction + 0.095, z],
      )
    }
    box(
      '#526677',
      [slope + 0.31, 0.12, 0.08],
      [x + (side * width) / 4, y + rise / 2 - 0.03, z + depth / 2 + 0.14],
    ).rotation.z = -side * pitch
  }
  box('#5a6b7b', [0.2, 0.13, depth + 0.33], [x, ridge + 0.06, z])
}

function archWindow({ box, mesh }: Kit, [x, sill, z]: Point, radius: number) {
  const spring = sill + 0.83
  const arch = (r: number, base: number) => {
    const shape = new THREE.Shape()
      .moveTo(-r, base)
      .lineTo(r, base)
      .lineTo(r, 0)
      .absarc(0, 0, r, 0, Math.PI, false)
      .closePath()
    return new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false })
  }
  mesh(`cadre de baie ${radius}`, () => arch(radius + 0.14, -0.91), {
    color: '#81919a',
    at: [x, spring, z],
  })
  const glass = mesh(`baie cintrée ${radius}`, () => arch(radius, -0.83), {
    color: '#e29446',
    at: [x, spring, z + 0.038],
  })
  glass.material.emissive.set('#b06126')
  glass.material.emissiveIntensity = 0.46
  box(timber, [0.048, 0.83 + radius, 0.048], [x, spring - (0.83 - radius) / 2, z + 0.08])
  box(timber, [radius * 2, 0.042, 0.048], [x, spring - 0.26, z + 0.08])
  box('#9aa8ad', [radius * 2 + 0.39, 0.09, 0.22], [x, sill - 0.02, z + 0.062])
}

function room(kit: Kit) {
  const { box } = kit
  const wallsStart = kit.root.children.length
  box('#7a574c', [10.42, 3.15, 0.35], [0, 1.82, -4.18])
  box('#543c36', [10.35, 1.02, 0.08], [0, 0.78, -3.964])
  box(timber, [10.5, 0.21, 0.24], [0, 3.28, -3.93])
  for (const x of [-4.94, -2.65, -0.32, 2.5, 4.99]) box(timber, [0.24, 3.1, 0.26], [x, 1.82, -3.93])
  box('#4f392e', [0.32, 0.72, 6.5], [5.06, 0.61, -0.89])
  box('#a08069', [0.39, 0.11, 6.54], [5.06, 0.99, -0.89])
  box(timber, [0.27, 2.58, 0.28], [-4.86, 1.55, 0.64])
  box(timber, [0.25, 2.58, 0.27], [-1.02, 1.55, 0.64])
  box(timber, [4.11, 0.22, 0.23], [-2.94, 2.88, 0.64])

  mountSection(kit, wallsStart, 'Murs, poutres et banquette murale')
  const counterStart = kit.root.children.length
  counter(kit)
  mountSection(kit, counterStart, 'Comptoir, bouteilles et tabourets')

  for (const [index, [x, z]] of [
    [-3.95, -0.85],
    [4.07, -0.37],
  ].entries()) {
    const tableStart = kit.root.children.length
    tavernTable(kit, [x, 0.255, z])
    mountSection(kit, tableStart, `Table du bar ${index + 1}`)
  }
  const fittingsStart = kit.root.children.length
  for (const x of [-4.42, -1.03, 4.59]) lantern(kit, [x, 2.68, -3.77])
  bottle(kit, [-1.77, 0.26, 1.45], 2)
  bottle(kit, [3.3, 0.26, 1.71], 4)
  mountSection(kit, fittingsStart, 'Lanternes et bouteilles de la salle')
}

function counter(kit: Kit) {
  const { box, tube } = kit
  const x = 1.15
  box(timber, [5.2, 1.11, 0.73], [x, 0.81, -2.56])
  for (let index = 0; index < 12; index++)
    box('#754b35', [0.37, 0.79, 0.04], [-1.23 + index * 0.431, 0.81, -2.18])
  box('#a77a57', [5.47, 0.15, 0.99], [x, 1.38, -2.55])
  box(brass, [4.97, 0.04, 0.055], [x, 0.52, -2.14])
  box('#4b352d', [4.1, 1.91, 0.1], [1.09, 2.08, -3.912])
  for (const y of [1.42, 1.99, 2.57]) {
    box('#9a704e', [4.28, 0.1, 0.38], [1.09, y, -3.76])
    for (let index = 0; index < 11; index++)
      bottle(kit, [-0.77 + index * 0.38, y + 0.05, -3.67], index + Math.round(y * 10))
  }
  for (const seat of [-0.57, 0.55, 1.67, 2.79]) {
    tube({ color: timber, top: 0.09, bottom: 0.14, height: 0.46, at: [seat, 0.49, -1.7], sides: 8 })
    tube({
      color: '#8e6245',
      top: 0.22,
      bottom: 0.21,
      height: 0.13,
      at: [seat, 0.78, -1.7],
      sides: 10,
    })
  }
  bottle(kit, [2.9, 1.455, -2.61], 1)
  tube({
    color: '#c1a17f',
    top: 0.09,
    bottom: 0.075,
    height: 0.15,
    at: [2.57, 1.53, -2.46],
    sides: 8,
  })
}

function tavernTable(kit: Kit, [x, floor, z]: Point) {
  const { box, tube } = kit
  tube({
    color: '#9f6b49',
    top: 0.52,
    bottom: 0.52,
    height: 0.13,
    at: [x, floor + 0.69, z],
    sides: 12,
  })
  tube({
    color: darkWood,
    top: 0.1,
    bottom: 0.18,
    height: 0.61,
    at: [x, floor + 0.31, z],
    sides: 8,
  })
  for (const side of [-1, 1]) {
    const seat = z + side * 0.78
    box(darkWood, [0.38, 0.1, 0.35], [x, floor + 0.35, seat])
    for (const legX of [-0.14, 0.14]) {
      box(timber, [0.055, 0.34, 0.055], [x + legX, floor + 0.17, seat - side * 0.13])
      box(timber, [0.058, 0.66, 0.055], [x + legX, floor + 0.33, seat + side * 0.14])
    }
    box('#946345', [0.37, 0.15, 0.06], [x, floor + 0.6, seat + side * 0.14])
  }
  bottle(kit, [x - 0.1, floor + 0.755, z + 0.08], 0)
  tube({
    color: '#bc9c74',
    top: 0.085,
    bottom: 0.073,
    height: 0.16,
    at: [x + 0.25, floor + 0.835, z - 0.06],
    sides: 8,
  })
}

function bottle({ box, tube }: Kit, [x, y, z]: Point, variant: number) {
  const color = ['#51674a', '#6d4932', '#436463', '#806842'][variant % 4]
  const height = 0.2 + (variant % 3) * 0.035
  tube({ color, top: 0.076, bottom: 0.084, height, at: [x, y + height / 2, z], sides: 8 })
  tube({ color, top: 0.036, bottom: 0.076, height: 0.06, at: [x, y + height + 0.03, z], sides: 8 })
  tube({
    color,
    top: 0.034,
    bottom: 0.034,
    height: 0.095,
    at: [x, y + height + 0.104, z],
    sides: 8,
  })
  tube({
    color: '#b68b5e',
    top: 0.035,
    bottom: 0.035,
    height: 0.03,
    at: [x, y + height + 0.163, z],
    sides: 8,
  })
  box('#c1a685', [0.095, 0.07, 0.018], [x, y + 0.095, z + 0.075])
}

function lantern({ root, box, ovoid }: Kit, [x, y, z]: Point) {
  box(timber, [0.25, 0.071, 0.28], [x, y + 0.26, z - 0.085])
  const flame = ovoid('#ffbf65', [0.095, 0.167, 0.093], { at: [x, y, z] })
  flame.material.emissive.set('#f39742')
  flame.material.emissiveIntensity = 0.83
  for (const side of [-1, 1]) {
    box(timber, [0.26, 0.055, 0.23], [x, y + side * 0.192, z])
    box(timber, [0.025, 0.4, 0.024], [x + side * 0.099, y, z + 0.087])
  }
  const light = new THREE.PointLight('#ff9f45', 2.3, 3.2)
  light.position.set(x, y, z + 0.18)
  root.add(light)
}

function challengeCircle({ root, mesh, ovoid }: Kit) {
  const centerX = 0.86
  const centerZ = 0.43
  const radius = 1.56
  const ring = mesh('cercle de feu', () => new THREE.TorusGeometry(radius, 0.035, 7, 64), {
    color: '#ff9d38',
    at: [centerX, 0.277, centerZ],
  })
  ring.rotation.x = -Math.PI / 2
  ring.material.emissive.set('#ff7222')
  ring.material.emissiveIntensity = 1.03
  for (let index = 0; index < 39; index++) {
    const angle = (index * 2 * Math.PI) / 39
    const height = 0.038 + ((index * 17) % 13) * 0.006
    const x = centerX + radius * Math.cos(angle)
    const z = centerZ + radius * Math.sin(angle)
    const flame = ovoid('#ffd26d', [0.039, height, 0.034], {
      at: [x, 0.283 + height / 2, z],
      angular: true,
    })
    flame.rotation.z = Math.cos(angle) * 0.29
    flame.material.emissive.set('#f88825')
    flame.material.emissiveIntensity = 0.79
  }
  const light = new THREE.PointLight('#ff7132', 4.1, 4.6)
  light.position.set(centerX, 0.55, centerZ)
  root.add(light)
}

export function buildBopoboChallenge() {
  const kit = atlasKit()
  kit.root.name = 'Cercle du défi de Bopobo'
  challengeCircle(kit)
  return kit.root
}
