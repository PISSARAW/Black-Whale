import * as THREE from 'three'
import { atlasKit } from '../atlasKit'
import { buildCastleStairs } from '../limeiroCastleStairs'

export { buildCastleStairs }

type Point = readonly [number, number]
type Band = { y: number; scale: number; color: string }

const limestone = '#d7aca0'
const trim = '#ebcbb0'
const blueRoof = '#48647e'
const stone = '#b7a08a'
const warmWood = '#704333'
const brass = '#c49055'
const green = '#40594d'

function placeSection(root: THREE.Group, start: number, name: string) {
  const section = new THREE.Group()
  section.name = name
  section.add(...root.children.slice(start))
  root.add(section)
}

function slab(outline: readonly Point[], bands: readonly Band[]) {
  const { root, mesh } = atlasKit()
  for (const [level, upper] of bands.entries()) {
    const lower = bands[level - 1]
    const positions = outline.flatMap(([x, z]) => [x * upper.scale, upper.y, z * upper.scale])
    const indices = []
    const count = outline.length
    if (lower) {
      positions.push(...outline.flatMap(([x, z]) => [x * lower.scale, lower.y, z * lower.scale]))
      for (let i = 0; i < count; i++) {
        const next = (i + 1) % count
        indices.push(i, next, i + count, next, next + count, i + count)
      }
    }
    if (level === bands.length - 1) {
      for (let i = 1; i < count - 1; i++) indices.push(0, i + 1, i)
    }
    if (indices.length) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
      geometry.setIndex(indices)
      geometry.computeVertexNormals()
      mesh(`slab-${level}`, () => geometry, { color: upper.color, at: [0, 0, 0] })
    }
  }
  return root
}

export function buildExterior() {
  const { root, mesh, box, gable, tube, tree, ovoid } = atlasKit()
  const terrace = slab(
    [
      [-7.8, -9.9],
      [6.8, -9.9],
      [8.4, -7.6],
      [8.6, -1.6],
      [7.6, 1.8],
      [-7.7, 1.8],
      [-9.6, -0.5],
      [-9.6, -7.1],
    ],
    [
      { y: 0.53, scale: 1.16, color: stone },
      { y: 2.45, scale: 1.08, color: '#887961' },
      { y: 4.25, scale: 1, color: '#a69a73' },
      { y: 4.46, scale: 0.98, color: '#7c8251' },
    ],
  )
  terrace.name = 'Terrasses de soutènement'
  root.add(terrace)

  function arch({
    color,
    width,
    height,
    x,
    sill,
    z,
  }: {
    color: string
    width: number
    height: number
    x: number
    sill: number
    z: number
  }) {
    return mesh(
      `arch-${width},${height}`,
      () => {
        const radius = width / 2
        const rise = height - radius
        const profile = new THREE.Shape()
          .moveTo(-radius, 0)
          .lineTo(radius, 0)
          .lineTo(radius, rise)
          .absarc(0, rise, radius, 0, Math.PI, false)
          .closePath()
        return new THREE.ExtrudeGeometry(profile, {
          depth: 0.1,
          bevelEnabled: false,
          curveSegments: 8,
        })
      },
      { color, at: [x, sill, z] },
    )
  }

  function window({ x, y, z, lit }: { x: number; y: number; z: number; lit: boolean }) {
    arch({ color: trim, width: 0.91, height: 1.46, x, sill: y, z })
    arch({
      color: lit ? '#dba370' : '#4b4c58',
      width: 0.61,
      height: 1.21,
      x,
      sill: y + 0.09,
      z: z + 0.025,
    })
    box('#9e7b6f', [1.01, 0.11, 0.3], [x, y + 0.02, z + 0.07])
  }

  const foundationStart = root.children.length
  box('#c9b297', [16.4, 1.38, 11.2], [0, 4.71, -3.2])
  box(trim, [16.58, 0.23, 11.34], [0, 5.41, -3.2])
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 13; col++) {
      const x = (col - 6) * 1.16 + row * 0.54
      box('#ac927c', [0.026, 0.54, 0.022], [x, 4.46 + row * 0.55, 2.408])
    }
  }
  box('#ba9e83', [16.4, 0.05, 0.04], [0, 4.75, 2.41])

  placeSection(root, foundationStart, 'Soubassement et frises')
  const keepStart = root.children.length
  box(limestone, [12.4, 6.05, 7.9], [0, 8.55, -3.1])
  box(trim, [12.84, 0.22, 8.22], [0, 11.53, -3.1])
  box('#c09c8f', [12.84, 0.36, 8.22], [0, 11.79, -3.1])
  box('#b48b82', [12.5, 0.14, 8.02], [0, 8.96, -3.1])
  for (let i = -5; i <= 5; i++) {
    box(trim, [0.59, 0.63, 0.51], [i * 1.17, 12.15, 0.8])
    box(trim, [0.59, 0.63, 0.51], [i * 1.17, 12.15, -7.01])
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) box(trim, [0.47, 0.63, 0.6], [6.16 * side, 12.15, -0.16 - i * 1.21])
  }

  const bays = [-5, -3.36, -1.69, 0, 1.69, 3.36, 5]

  function finishKeep() {
    for (const [index, x] of bays.entries()) {
      window({ x, y: 9.5, z: 0.86, lit: index % 3 === 1 })
      if (Math.abs(x) > 2) window({ x, y: 6.66, z: 0.86, lit: index % 4 === 2 })
    }

    box('#c69e91', [7.85, 3.37, 5.75], [0, 12.48, -4.13])
    box(trim, [8.11, 0.22, 5.99], [0, 14.19, -4.13])
    const keepRoof = gable(blueRoof, [6.12, 1.65, 8.24], [0, 14.29, -4.13])
    keepRoof.rotation.y = Math.PI / 2
    for (const x of [-2.49, -0.83, 0.83, 2.49]) window({ x, y: 12.29, z: -1.25, lit: x > 0 })

    for (const side of [-1, 1]) {
      const wingX = 6.54 * side
      box('#c9a095', [2.91, 4.46, 6.92], [wingX, 7.73, -3.1])
      box(trim, [3.05, 0.19, 7.09], [wingX, 9.98, -3.1])
      gable(blueRoof, [3.31, 1.44, 7.26], [wingX, 10.08, -3.1])
      window({ x: wingX, y: 7.95, z: 0.37, lit: side > 0 })
      const wingWall = wingX + side * 1.46
      for (const z of [-5.62, -3.95, -2.29, -0.63]) {
        box(trim, [0.13, 1.16, 0.67], [wingWall, 8.53, z])
        box('#4b4c58', [0.12, 0.91, 0.43], [wingWall + side * 0.048, 8.53, z])
      }

      const turretX = side * 4.72
      const capY = side > 0 ? 14.72 : 15.26
      tube({
        color: limestone,
        top: 0.93,
        bottom: 1.06,
        height: capY - 5.5,
        at: [turretX, (5.5 + capY) / 2, -6.31],
        sides: 8,
      })
      tube({
        color: trim,
        top: 1.11,
        bottom: 0.96,
        height: 0.36,
        at: [turretX, capY - 0.09, -6.31],
        sides: 8,
      })
      tube({
        color: blueRoof,
        top: 0.045,
        bottom: 1.19,
        height: 2.72,
        at: [turretX, capY + 1.4, -6.31],
        sides: 8,
      })
      tube({
        color: brass,
        top: 0.035,
        bottom: 0.035,
        height: 0.42,
        at: [turretX, capY + 2.86, -6.31],
        sides: 6,
      })
      window({ x: turretX, y: 12.48, z: -5.42, lit: false })
    }
  }
  finishKeep()

  placeSection(root, keepStart, 'Donjon, ailes et tours')
  const portalStart = root.children.length
  box('#bb9284', [3.12, 3.19, 0.75], [0, 7.13, 1.04])
  arch({ color: trim, width: 2.79, height: 3.34, x: 0, sill: 5.53, z: 1.43 })
  arch({ color: '#463230', width: 2.19, height: 2.93, x: 0, sill: 5.53, z: 1.47 })
  arch({ color: warmWood, width: 1.95, height: 2.74, x: 0, sill: 5.59, z: 1.52 })
  box('#442d2b', [0.045, 2.72, 0.032], [0, 6.96, 1.64])
  for (const x of [-0.62, -0.32, 0.32, 0.62]) box('#53342c', [0.029, 2.19, 0.029], [x, 6.7, 1.63])
  for (const x of [-0.2, 0.2]) ovoid(brass, [0.065, 0.071, 0.04], { at: [x, 6.65, 1.67] })

  for (const side of [-1, 1]) {
    const x = side * 2.07
    tube({ color: '#9e6d55', top: 0.28, bottom: 0.19, height: 0.41, at: [x, 5.77, 1.94], sides: 8 })
    ovoid(green, [0.28, 0.51, 0.28], { at: [x, 6.18, 1.94], angular: true })
  }

  placeSection(root, portalStart, 'Portail et jardinières')
  root.add(buildCastleStairs())

  const gardensStart = root.children.length
  const trees = [
    [-9.3, 0.67, -1.7, 3.95],
    [-10.2, 0.67, -4.8, 4.1],
    [-9.94, 0.67, 1.8, 4.65],
    [-8.65, 0.67, 3.32, 4.05],
    [-6.25, 0.67, 3.55, 3.8],
    [-4.78, 0.67, 4.89, 3.1],
    [5.4, 0.67, 4, 3.35],
    [7.95, 0.67, 2.8, 4.2],
    [8.2, 0.67, -1.1, 3.95],
    [-8.9, 4.34, -6.8, 3.35],
    [8.03, 4.34, -5.5, 3.15],
    [-5.4, 4.34, -8.97, 3],
    [1.68, 4.34, -8.8, 3.68],
    [5.2, 4.34, -8.68, 3.09],
  ] as const
  trees.forEach(([x, y, z, height], i) =>
    tree([x, y, z], height, ['#385647', '#536446', '#67714a'][i % 3]),
  )
  for (const x of [-8.2, -6.8, -5.1, 4.2, 5.7, 7.15]) {
    const z = 2.64 + 0.6 * Math.cos(x * 2)
    ovoid('#747459', [1.04, 0.58, 0.76], { at: [x, 0.98, z], angular: true })
  }
  placeSection(root, gardensStart, 'Arbres et rochers des terrasses')
  return root
}

export function buildReceptionHall() {
  const { root, box, ovoid, tube } = atlasKit()
  const plaster = '#bd8d69'
  box(stone, [10.4, 0.35, 9.82], [0, 0.9, 0])
  box('#494c55', [10.14, 0.14, 9.58], [0, 1.07, 0])

  function layReceptionTiles() {
    for (let row = 0; row < 7; row++) {
      for (let col = 0; col < 7; col++) {
        const x = (col - 3) * 1.42
        const z = (row - 3) * 1.35
        const tile = box(
          col === 3 ? '#c29c77' : (row + col) % 2 === 0 ? '#868786' : '#a1978b',
          [1.36, 0.055, 1.29],
          [x, 1.15, z],
        )
        if (col === 3 || (row + col) % 3 === 0) {
          const inlay = box('#57505a', [0.48, 0.022, 0.48], [x, tile.position.y + 0.032, z])
          inlay.rotation.y = Math.PI / 4
        }
      }
    }
  }
  layReceptionTiles()
  box(plaster, [10.22, 4.75, 0.32], [0, 3.45, -4.68])
  box(plaster, [0.31, 3.78, 9.35], [-4.91, 2.97, 0]).name = 'Mur latéral de la galerie'
  for (const x of [-4.38, 0, 4.38]) box(green, [0.25, 4.75, 0.3], [x, 3.45, -4.42])
  box(brass, [10.22, 0.14, 0.18], [0, 5.72, -4.42])

  const deckY = 3.26
  box(warmWood, [9.62, 0.31, 1.2], [0, deckY - 0.15, -3.93])
  box(trim, [9.7, 0.13, 0.23], [0, deckY - 0.08, -3.3])
  box(warmWood, [9.7, 0.12, 0.13], [0, deckY + 0.72, -3.31])
  for (let i = 0; i < 22; i++)
    tube({
      color: brass,
      top: 0.036,
      bottom: 0.065,
      height: 0.68,
      at: [-4.65 + i * 0.44, deckY + 0.34, -3.31],
      sides: 6,
    })

  for (const side of [-1, 1]) {
    const x = side * 3.53
    for (let i = 0; i < 8; i++) {
      const top = 1.42 + i * 0.26
      const z = 0.78 - i * 0.52
      box('#946750', [2.15, top - 1.17, 0.52], [x, (top + 1.17) / 2, z])
      box(trim, [2.2, 0.08, 0.54], [x, top - 0.04, z])
      tube({
        color: brass,
        top: 0.039,
        bottom: 0.065,
        height: 0.7,
        at: [side * 2.51, top + 0.35, z],
        sides: 6,
      })
    }
    const rail = box(warmWood, [0.115, 0.115, 4.64], [side * 2.51, 3.15, -1.31])
    rail.rotation.x = Math.atan(0.26 / 0.52)

    box(brass, [1.48, 1.47, 0.12], [side * 2.17, 4.69, -4.45])
    box(side < 0 ? '#566573' : '#6e4f53', [1.21, 1.19, 0.12], [side * 2.17, 4.69, -4.34])
    box('#b19077', [0.67, 0.99, 0.62], [side * 3.76, 1.66, 3.66])
    tube({
      color: '#b2a079',
      top: 0.18,
      bottom: 0.15,
      height: 0.3,
      at: [side * 3.76, 2.28, 3.66],
      sides: 8,
    })
    ovoid('#c6b598', [0.23, 0.35, 0.2], { at: [side * 3.76, 2.47, 3.66] })
  }

  box(warmWood, [0.55, 0.47, 1.72], [-4.49, 1.4, 2.19]).name = 'Banc de la galerie'
  box('#694653', [0.62, 0.15, 1.78], [-4.49, 1.71, 2.19]).name = 'Assise du banc de la galerie'
  return root
}

export function buildDwunRoom() {
  const { root, box, ovoid, tube } = atlasKit()
  const shelving = '#745340'
  const books = ['#715350', '#566779', '#8e763d', '#a18664', '#686f53']
  box(stone, [8.65, 0.35, 7.4], [0, 0.9, 0])
  box('#9d5148', [8.39, 0.18, 7.16], [0, 1.1, 0])
  box('#66745a', [8.4, 3.63, 0.3], [0, 2.99, -3.53])
  box('#66745a', [0.29, 3.4, 7], [-4.06, 2.87, 0])
  box('#c8a07d', [8.6, 0.12, 0.36], [0, 4.81, -3.53])

  box('#b3936e', [1.44, 2.75, 0.12], [2.98, 2.56, -3.34])
  box('#4d4438', [1.17, 2.54, 0.13], [2.98, 2.48, -3.27])
  box(shelving, [1.1, 2.45, 0.16], [2.98, 2.43, -3.17])
  ovoid(brass, [0.06, 0.06, 0.04], { at: [3.34, 2.51, -3.07] })

  placeSection(root, 0, 'Dallage, lambris et porte du cabinet')
  const shelfStart = root.children.length
  for (const x of [-2.74, -0.7, 1.29]) {
    box('#554232', [1.82, 2.67, 0.15], [x, 2.54, -3.34])
    for (const edge of [-0.91, 0.91]) box(shelving, [0.12, 2.67, 0.57], [x + edge, 2.54, -3.17])
    for (let tier = 0; tier < 4; tier++) {
      const top = 1.27 + tier * 0.67
      box(shelving, [1.91, 0.1, 0.61], [x, top, -3.17])
      if (tier === 3) continue
      for (let i = 0; i < 6; i++) {
        const height = 0.34 + 0.06 * ((i * 3 + tier) % 4)
        const book = box(
          books[(i + tier) % books.length],
          [0.19, height, 0.33],
          [x - 0.68 + i * 0.24, top + 0.06 + height / 2, -3.05],
        )
        book.rotation.z = 0.09 * Math.cos(i * 3 + x)
      }
    }
  }

  const shelves = new THREE.Group()
  shelves.name = 'Bibliothèques de Dwun et List'
  shelves.add(...root.children.slice(shelfStart))
  root.add(shelves)

  const deskStart = root.children.length
  box(shelving, [0.82, 0.9, 2.86], [-3.37, 1.62, -0.38])
  box('#9b7656', [0.98, 0.13, 3.02], [-3.37, 2.13, -0.38])
  for (const z of [-1.25, -0.47, 0.45]) {
    box('#5a4338', [0.05, 0.31, 0.62], [-2.93, 1.8, z])
    box(brass, [0.085, 0.067, 0.16], [-2.89, 1.81, z])
  }

  const desk = new THREE.Group()
  desk.name = 'Bureau de Dwun et List'
  desk.add(...root.children.slice(deskStart))
  root.add(desk)

  // Clustered piles leave a winding route from the door to the open edge.
  const stacks = [
    [-2.65, 1.37, 7],
    [-1.56, 2.52, 4],
    [-0.15, 1.89, 8],
    [-1.21, -1.97, 6],
    [-0.15, -0.42, 4],
    [1.06, -1.57, 5],
    [2.55, 1.91, 6],
    [3.3, 2.66, 3],
  ] as const
  for (const [index, [x, z, count]] of stacks.entries()) {
    const start = root.children.length
    for (let i = 0; i < count; i++) {
      const width = 0.52 + 0.065 * (i % 4)
      const y = 1.23 + i * 0.12
      const spread = 0.08 * Math.cos(i * 1.65)
      const cover = box(books[i % books.length], [width, 0.116, 0.49], [x + spread, y, z])
      const pages = box('#d7bc91', [width - 0.08, 0.07, 0.015], [x + spread, y, z + 0.25])
      cover.rotation.y = 0.2 * Math.sin(i + x)
      pages.position.x += 0.25 * Math.sin(cover.rotation.y)
      pages.position.z = z + 0.25 * Math.cos(cover.rotation.y)
      pages.rotation.y = cover.rotation.y
    }
    placeSection(root, start, `Pile de livres ${index + 1}`)
  }
  const bags = [
    [-2.67, -1.63, 0.53],
    [-2.5, -0.52, 0.55],
    [-2.19, 0.43, 0.5],
    [-1.69, -0.9, 0.37],
    [0.22, 2.86, 0.47],
    [0.84, 2.37, 0.5],
    [2.87, 0.91, 0.64],
    [3.31, 0.12, 0.43],
    [2.68, -1, 0.38],
    [1.53, -2.35, 0.53],
  ] as const
  bags.forEach(([x, z, size], i) => {
    const start = root.children.length
    const bag = ovoid(i % 2 === 0 ? '#cfb89e' : '#b5a28c', [size, size * 0.79, size * 0.83], {
      at: [x, 1.19 + size * 0.63, z],
    })
    bag.rotation.z = 0.32 * Math.cos(i * 1.7)
    tube({
      color: '#a9947d',
      top: size * 0.14,
      bottom: size * 0.11,
      height: 0.16,
      at: [x, 1.15 + size * 1.41, z],
      sides: 6,
    })
    placeSection(root, start, `Sac du cabinet ${i + 1}`)
  })
  return root
}

export function build(): THREE.Group {
  const { root } = atlasKit()
  const terrain = slab(
    [
      [-16.95, -9.7],
      [-13, -13.6],
      [9.2, -13.35],
      [14.85, -9.4],
      [15.2, 7],
      [13.35, 12.9],
      [8.9, 14.8],
      [-10.9, 14.9],
      [-15.45, 11.35],
      [-17.2, 4.25],
    ],
    [
      { y: -0.95, scale: 0.96, color: '#626658' },
      { y: -0.35, scale: 1, color: '#6e6c58' },
      { y: 0.57, scale: 1, color: '#8b8266' },
      { y: 0.74, scale: 0.987, color: '#788259' },
    ],
  )
  const castle = buildExterior()
  castle.position.set(-5.95, 0, -0.57)
  root.add(terrain, castle)

  // Open vignettes are set on the lower terrace as independent rooms.
  const hall = buildReceptionHall()
  hall.position.set(8.35, 0, -4.82)
  const room = buildDwunRoom()
  room.position.set(8.88, 0, 5.38)
  root.add(hall, room)
  return root
}
