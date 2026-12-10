import * as THREE from 'three'
import { box } from '../props'

type Point3 = [number, number, number]
type Point2 = [number, number]

const mineral = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.88 })

function at(geometry: THREE.BufferGeometry, material: THREE.Material, position: Point3) {
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.set(...position)
  return mesh
}

function slab(outline: Point2[], depth: number, material: THREE.Material) {
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)))
  const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  return at(geometry, material, [0, -depth, 0])
}

function gable(size: Point3, material: THREE.Material, position: Point3) {
  const [width, rise, depth] = size
  const profile = new THREE.Shape([
    new THREE.Vector2(-width / 2, 0),
    new THREE.Vector2(0, rise),
    new THREE.Vector2(width / 2, 0),
  ])
  const geometry = new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled: false })
  geometry.translate(0, 0, -depth / 2)
  return at(geometry, material, position)
}

function arch(size: Point2, material: THREE.Material, position: Point3) {
  const [radius, rise] = size
  const profile = new THREE.Shape()
  profile.moveTo(-radius, 0)
  profile.lineTo(radius, 0)
  profile.lineTo(radius, rise)
  profile.absarc(0, rise, radius, 0, Math.PI, false)
  profile.closePath()
  return at(new THREE.ShapeGeometry(profile, 10), material, position)
}

function repeatedBoxes(dimensions: Point3, material: THREE.Material, positions: Point3[]) {
  const mesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(...dimensions),
    material,
    positions.length,
  )
  const transform = new THREE.Matrix4()
  positions.forEach(([x, y, z], index) => {
    mesh.setMatrixAt(index, transform.makeTranslation(x, y, z))
  })
  return mesh
}

export function buildPier() {
  const root = new THREE.Group()
  const mortar = mineral('#a39683')
  const slate = mineral('#818b8b')
  const paving = ['#e1d1b3', '#dac8ac', '#eddfc7'].map((color) => new THREE.Color(color))
  const tilePositions: Point3[] = []
  root.add(box([9.7, 0.9, 20], mortar, [0, -0.5, 6.2]))
  for (let row = 0; row < 20; row++) {
    for (let column = 0; column < 8; column++) {
      tilePositions.push([(column - 3.5) * 1.21, -0.04, row - 3.3])
    }
  }
  const tiles = repeatedBoxes([1.197, 0.08, 0.98], mineral('#ffffff'), tilePositions)
  tilePositions.forEach(([_x, _y, z], index) =>
    tiles.setColorAt(index, paving[(Math.round(z + 3.3) * 5 + (index % 8)) % 3]),
  )
  root.add(tiles)
  const posts: Point3[] = []
  for (const x of [-4.56, 4.56]) {
    for (const z of [-2, 0, 2, 4, 6, 8, 10, 12, 14, 16]) {
      posts.push([x, 0.51, z])
    }
    for (const y of [0.4, 0.89]) root.add(box([0.07, 0.07, 18.2], slate, [x, y, 7]))
  }
  root.add(repeatedBoxes([0.13, 1.02, 0.14], slate, posts))
  root.add(box([10.3, 0.13, 0.58], mineral('#eddfc7'), [0, 0.035, -3.49]))
  return root
}

export function buildPortTerminal() {
  const root = new THREE.Group()
  const plaster = mineral('#e8d9c2')
  const stone = mineral('#f4e7d1')
  const shade = mineral('#342f35')
  const roof = mineral('#a86760')
  const steel = mineral('#5d6267')
  root.add(box([8.4, 3.38, 4.7], plaster, [0, 1.69, -1.65]))
  root.add(box([8.7, 0.32, 4.98], stone, [0, 0.16, -1.65]))
  root.add(box([9.06, 0.2, 5.15], roof, [0, 3.4, -1.64]))
  root.add(gable([8.95, 1.43, 5.05], roof, [0, 3.48, -1.64]))
  root.add(gable([8.3, 1.24, 0.14], stone, [0, 3.48, 0.92]))
  root.add(at(new THREE.CircleGeometry(0.13, 16), steel, [0, 4.15, 1]))
  root.add(arch([0.9, 1.72], stone, [0, 0, 0.79]))
  root.add(arch([0.72, 1.67], shade, [0, 0.02, 0.805]))
  for (const x of [-2.64, 2.64]) {
    root.add(arch([0.62, 1.2], stone, [x, 0.84, 0.79]))
    root.add(arch([0.48, 1.12], shade, [x, 0.93, 0.81]))
    root.add(box([1.34, 0.13, 0.22], stone, [x, 0.82, 0.74]))
    root.add(box([0.08, 0.93, 0.05], steel, [x, 1.45, 0.829]))
  }
  for (const x of [-3.88, 3.88]) {
    root.add(box([0.29, 3.12, 0.25], stone, [x, 1.69, 0.73]))
  }
  for (const y of [0.68, 2.82, 3.08]) root.add(box([8.24, 0.09, 0.13], stone, [0, y, 0.74]))
  root.position.z = -3.7
  return root
}

export const portFrontage = Array.from({ length: 8 }, (_, index) => ({
  x: -24 + index * 3.25,
  z: -17 + Math.cos(index * 0.55) * 2.1,
  height: 3.4 + ((index * 7) % 4) * 0.88,
}))

export function buildPortSkyline() {
  const root = new THREE.Group()
  const masonry = mineral('#d0b9a2')
  const frame = mineral('#e5d1b1')
  const window = mineral('#5c6366')
  const red = mineral('#955a54')
  const ochre = mineral('#bf8a68')
  const roof = mineral('#775762')
  const lintels: Point3[] = []
  const panes: Point3[] = []
  root.add(
    box([1.48, 8.3, 1.45], frame, [-6.25, 4.15, -12.7]),
    box([1.8, 0.28, 1.8], masonry, [-6.25, 8.32, -12.7]),
    at(new THREE.ConeGeometry(1.02, 1.2, 4), frame, [-6.25, 9.02, -12.7]),
  )
  for (let level = 1; level <= 4; level++) {
    root.add(arch([0.13, 0.29], window, [-6.25, level * 1.7, -11.96]))
  }
  for (const [index, { x, z, height }] of portFrontage.entries()) {
    root.add(box([3.15, height, 3.6], index % 2 ? masonry : ochre, [x, height / 2, z]))
    root.add(gable([3.32, 1.02, 3.82], index % 3 ? red : roof, [x, height, z]))
    for (let level = 1; level < height; level += 1.04) {
      for (const offset of [-0.88, 0, 0.88]) {
        lintels.push([x + offset, level, z + 1.81])
        panes.push([x + offset, level, z + 1.88])
      }
    }
  }
  root.add(
    repeatedBoxes([0.41, 0.58, 0.1], frame, lintels),
    repeatedBoxes([0.27, 0.41, 0.08], window, panes),
  )
  return root
}

export function buildVessel() {
  const root = new THREE.Group()
  const wood = mineral('#6b4040')
  const gunwale = mineral('#ab7858')
  const mast = mineral('#695153')
  const deck = mineral('#a57861')
  root.add(
    slab(
      [
        [-6.9, 0],
        [-4.4, 1.07],
        [3.7, 1.18],
        [5.42, 0.56],
        [5.42, -0.56],
        [3.7, -1.18],
        [-4.4, -1.07],
      ],
      0.93,
      wood,
    ),
  )
  root.add(
    slab(
      [
        [-6.35, 0],
        [-4.25, 0.96],
        [3.65, 1.07],
        [5.33, 0.5],
        [5.33, -0.5],
        [3.65, -1.07],
        [-4.25, -0.96],
      ],
      0.12,
      deck,
    ),
  )
  root.add(box([2.4, 0.59, 1.71], wood, [3.98, 0.28, 0]))
  root.add(box([2.66, 0.1, 1.84], gunwale, [3.98, 0.59, 0]))
  const rigging: number[] = []
  for (const [x, height] of [
    [-3.85, 6.5],
    [-0.93, 8.1],
    [2.4, 6.8],
  ]) {
    root.add(at(new THREE.CylinderGeometry(0.042, 0.11, height, 8), mast, [x, height / 2, 0]))
    const yard = box([0.12, 0.12, 2.7], mast, [x, height * 0.76, 0])
    yard.rotation.x = 0.17
    root.add(yard)
    for (const anchor of [-1.03, 1.03]) rigging.push(x, height * 0.84, 0, x + 1.12, 0, anchor)
    rigging.push(x, height, 0, -6.68, 0.12, 0)
  }
  const cables = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(rigging, 3),
  )
  root.add(new THREE.LineSegments(cables, new THREE.LineBasicMaterial({ color: '#6f6159' })))
  root.rotation.y = -0.24
  root.position.set(12.2, 0.33, -8.6)
  return root
}

function bay(onTerrain = false) {
  const root = new THREE.Group()
  if (!onTerrain) {
    const sea = at(
      new THREE.CylinderGeometry(30, 30, 0.8, 64),
      mineral('#4598b3'),
      [0, -1.05, -2.7],
    )
    sea.scale.z = 0.79
    root.add(sea)
    root.add(
      slab(
        [
          [-28, -9],
          [-21, -22],
          [-4, -25],
          [9, -23],
          [21, -16],
          [26, -11],
          [23, -7],
          [19, -10],
          [13, -13],
          [4, -12],
          [-4, -11],
          [-9, -9],
          [-9, -4],
          [-14, -3],
          [-21, -5],
        ],
        0.91,
        mineral('#bdac8a'),
      ),
    )
    root.add(
      slab(
        [
          [-26, -11],
          [-20, -21],
          [-4, -23],
          [9, -21],
          [21, -15],
          [24, -11],
          [22, -10],
          [18, -12],
          [12, -15],
          [3, -14],
          [-7, -13],
          [-12, -11],
          [-15, -8],
          [-22, -7],
        ],
        0.05,
        mineral('#8d9b6b'),
      ),
    )
  }
  const ripples: number[] = []
  for (let index = 0; index < 74; index++) {
    const x = ((index * 131) % 101) / 2 - 25
    const z = ((index * 43) % 91) / 3 - 10
    if ((x * x) / 841 + (z + 2.7) ** 2 / 500 > 0.92 || (Math.abs(x) < 5.2 && z > -4 && z < 17))
      continue
    ripples.push(x, -0.628, z, x + 0.65 + (index % 4) * 0.21, -0.628, z + 0.018)
  }
  const waves = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(ripples, 3),
  )
  root.add(
    new THREE.LineSegments(
      waves,
      new THREE.LineBasicMaterial({ color: '#9dc7ca', transparent: true, opacity: 0.61 }),
    ),
  )
  return root
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Port de sortie'
  // La silhouette du quai suit la vue axiale de 2011. Le raccord de la rive
  // et l’implantation du front urbain au fond restent des choix de maquette.
  root.add(bay(), buildPortSkyline(), buildPier(), buildPortTerminal(), buildVessel())
  return root
}

export function buildBayRipples() {
  const root = bay(true)
  root.name = 'Clapot de la baie occidentale'
  return root
}
