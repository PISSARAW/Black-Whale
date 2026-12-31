import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

const limestone = '#d8c5a5'
const trim = '#eedcc0'
const roof = '#906257'
const iron = '#536068'
const graphite = '#313e50'
const silver = '#9bafba'
const cyan = '#77dce6'

const cutStart = 2.77
const cutSpan = 3.42

function extrude(shape: THREE.Shape, depth: number) {
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 18 })
}

function arch(radius: number, spring: number, depth: number) {
  const shape = new THREE.Shape()
    .moveTo(-radius, 0)
    .lineTo(radius, 0)
    .lineTo(radius, spring)
    .absarc(0, spring, radius, 0, Math.PI, false)
    .closePath()
  return extrude(shape, depth)
}

export function buildQuay(onTerrain = false) {
  const { root, mesh, box, tube } = atlasKit()
  root.name = 'Quai dallé et garde-corps'
  if (!onTerrain) box('#45848d', [15.1, 0.46, 11.6], [0, -0.8, 0])

  const bank = [
    [-7.55, -5.8],
    [4.1, -5.8],
    [4.56, -3.3],
    [4.78, -0.95],
    [4.76, 1.35],
    [4.53, 3.6],
    [4.02, 5.8],
    [-7.55, 5.8],
  ]
  const outline = new THREE.Shape(bank.map(([x, z]) => new THREE.Vector2(x, z)))
  mesh('quay base', () => extrude(outline, 0.89).rotateX(Math.PI / 2), {
    color: '#a28f79',
    at: [0, -0.015, 0],
  })

  function paveQuay() {
    const rows = 14
    const columns = 10
    const tiles = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1.153, 0.055, 0.793),
      new THREE.MeshStandardMaterial({ roughness: 0.88 }),
      rows * columns,
    )
    const paving = ['#d3c09e', '#e3d0af', '#ceba97', '#dac5a3'].map(
      (color) => new THREE.Color(color),
    )
    const position = new THREE.Matrix4()
    let tileIndex = 0
    for (let row = 0; row < rows; row++) {
      const z = -5.36 + row * 0.82
      for (let column = 0; column < columns; column++) {
        const x = -6.94 + column * 1.18
        if (column === columns - 1 && (row < 2 || row > rows - 3)) continue
        tiles.setMatrixAt(tileIndex, position.makeTranslation(x, 0.012, z))
        tiles.setColorAt(tileIndex, paving[(row * 3 + column * 7) % paving.length])
        tileIndex++
      }
    }
    tiles.count = tileIndex
    root.add(tiles)
  }
  paveQuay()
  for (let index = 1; index < bank.length - 2; index++) {
    const [x, z] = bank[index]
    const [nextX, nextZ] = bank[index + 1]
    const length = Math.hypot(nextX - x, nextZ - z)
    const angle = -Math.atan2(nextZ - z, nextX - x)
    for (let joint = 0; joint < 4; joint++) {
      const portion = (joint + 0.5) / 4
      box(
        limestone,
        [length / 4 - 0.025, 0.39, 0.31],
        [THREE.MathUtils.lerp(x, nextX, portion), -0.19, THREE.MathUtils.lerp(z, nextZ, portion)],
      ).rotation.y = angle
    }
    box(trim, [length + 0.04, 0.11, 0.35], [(x + nextX) / 2, 0.04, (z + nextZ) / 2]).rotation.y =
      angle
    for (const y of [0.39, 0.84]) {
      box(iron, [length + 0.02, 0.066, 0.06], [(x + nextX) / 2, y, (z + nextZ) / 2]).rotation.y =
        angle
    }
    for (const portion of [0, 0.5]) {
      tube({
        color: iron,
        top: 0.064,
        bottom: 0.083,
        height: 0.82,
        at: [
          THREE.MathUtils.lerp(x, nextX, portion),
          0.47,
          THREE.MathUtils.lerp(z, nextZ, portion),
        ],
        sides: 8,
      })
    }
  }
  tube({ color: iron, top: 0.064, bottom: 0.083, height: 0.82, at: [4.02, 0.47, 5.8], sides: 8 })
  if (!onTerrain) root.add(buildElenaRipples())
  return root
}

export function buildElenaRipples() {
  const { root, box } = atlasKit()
  root.name = 'Clapot du bassin du bureau du port'
  for (let index = 0; index < 19; index++) {
    const x = 5.03 + ((index * 13) % 17) / 9
    const z = -5.35 + ((index * 41) % 101) / 9.7
    box('#6fa6a7', [0.25 + (index % 4) * 0.11, 0.008, 0.024], [x, -0.566, z])
  }
  return root
}

export function pavilion() {
  const { root, mesh, box, gable, tube } = atlasKit()
  root.name = 'Pavillon du quai · affectation ouverte'
  root.position.set(-4.1, 0.04, 0.65)
  // La silhouette du quai reprend le pavillon de 2011. Le bureau n’a pas d’emplacement établi.
  box(trim, [4.15, 0.15, 2.65], [0, 0.075, 0.03])
  box(limestone, [3.8, 2.25, 2.1], [0, 1.24, -0.1])
  box(roof, [4.13, 0.16, 2.42], [0, 2.39, -0.1])
  gable(roof, [4.1, 0.83, 2.36], [0, 2.43, -0.1])
  gable(trim, [3.72, 0.64, 0.12], [0, 2.46, 1.11])
  mesh('portico stone', () => arch(0.65, 1.17, 0.17), { color: trim, at: [0, 0.15, 0.94] })
  mesh('portico shadow', () => arch(0.48, 1.14, 0.02), { color: '#3b3e45', at: [0, 0.16, 1.115] })
  for (const x of [-1.22, 1.22]) {
    mesh('side opening stone', () => arch(0.39, 0.64, 0.09), { color: trim, at: [x, 0.66, 0.96] })
    mesh('side opening shadow', () => arch(0.29, 0.59, 0.02), {
      color: '#59646a',
      at: [x, 0.72, 1.056],
    })
    box(iron, [0.045, 0.82, 0.03], [x, 1.14, 1.09])
    box(trim, [0.9, 0.085, 0.17], [x, 0.67, 1.02])
  }
  for (const x of [-1.77, -0.76, 0.76, 1.77]) {
    tube({
      color: limestone,
      top: 0.093,
      bottom: 0.126,
      height: 2.02,
      at: [x, 1.24, 1.16],
      sides: 12,
    })
    for (const y of [0.22, 2.27]) box(trim, [0.29, 0.11, 0.28], [x, y, 1.16])
  }
  box(trim, [1.43, 0.085, 0.36], [0, 0.08, 1.49])
  return root
}

export function sailboat() {
  const { root, mesh, box, ovoid } = atlasKit()
  root.name = 'Voilier dans le bassin'
  root.position.set(6.15, -0.52, -2.65)
  root.rotation.y = -0.21
  ovoid('#6e4a43', [0.54, 0.23, 1.58], { at: [0, 0.104, 0] })
  ovoid('#b58565', [0.51, 0.095, 1.51], { at: [0, 0.288, 0] })
  box('#77604d', [0.06, 2.55, 0.06], [0, 1.55, -0.18])
  const sail = new THREE.Shape()
    .moveTo(0, 0)
    .quadraticCurveTo(0.16, 1.12, 0.08, 2.12)
    .quadraticCurveTo(0.8, 1.14, 1.22, 0.18)
    .closePath()
  mesh('sail', () => extrude(sail, 0.018).rotateY(-1.04), {
    color: '#e9d8b8',
    at: [0.01, 0.52, -0.16],
  })
  box('#8d6951', [0.05, 0.05, 1.15], [0, 0.59, 0.35])
  return root
}

function shellSector({
  inner,
  outer,
  height,
  playable = false,
}: {
  inner: number
  outer: number
  height: number
  playable?: boolean
}) {
  const start = playable ? Math.PI / 2 + 0.275 : cutStart
  const end = playable ? Math.PI / 2 + Math.PI * 2 - 0.275 : cutStart + cutSpan
  const shape = new THREE.Shape()
    .absarc(0, 0, outer, start, end, false)
    .absarc(0, 0, inner, end, start, true)
    .closePath()
  return extrude(shape, height)
    .rotateX(Math.PI / 2)
    .translate(0, height, 0)
}

function terminal(playable = false) {
  const { root, mesh, box, tube, ovoid } = atlasKit()
  root.name = 'Tour d’Elena · coupe du terminal'
  root.position.set(1.05, 0.04, -2.23)
  // La coupe rapproche le quai et le terminal. La hauteur de la salle et le raccord restent ouverts.
  const base = tube({
    color: limestone,
    top: 3.04,
    bottom: 3.31,
    height: 0.36,
    at: [0, 0.18, 0],
    sides: 48,
  })
  base.name = 'Soubassement de la tour d’Elena'
  const slab = tube({
    color: graphite,
    top: 2.89,
    bottom: 2.89,
    height: 0.15,
    at: [0, 0.41, 0],
    sides: 64,
  })
  slab.name = 'Dalle du terminal d’Elena'
  const wallsStart = root.children.length
  mesh('tower walls', () => shellSector({ inner: 2.83, outer: 3.04, height: 3.71, playable }), {
    color: limestone,
    at: [0, 0.29, 0],
  })
  mesh('terminal lining', () => shellSector({ inner: 2.76, outer: 2.86, height: 3.06, playable }), {
    color: graphite,
    at: [0, 0.48, 0],
  })
  for (const y of [0.53, 3.01, 3.49]) {
    mesh('terminal band', () => shellSector({ inner: 2.7, outer: 2.82, height: 0.08, playable }), {
      color: silver,
      at: [0, y, 0],
    })
  }
  const walls = new THREE.Group()
  walls.name = 'Mur, parement et trois anneaux du terminal'
  walls.add(...root.children.slice(wallsStart))
  root.add(walls)
  const roofStart = root.children.length
  for (const [bottom, top, height, y] of [
    [3.28, 2.56, 0.45, 4.19],
    [2.67, 1.31, 0.99, 4.88],
    [1.41, 0.12, 1.48, 6.08],
  ]) {
    mesh(
      `roof course ${height}`,
      () =>
        new THREE.CylinderGeometry(
          top,
          bottom,
          height,
          40,
          1,
          false,
          Math.PI / 2 - cutStart - cutSpan,
          cutSpan,
        ),
      { color: roof, at: [0, y, 0] },
    )
  }
  tube({
    color: '#b58c69',
    top: 0.027,
    bottom: 0.115,
    height: 0.43,
    at: [-0.025, 7.01, -0.06],
    sides: 10,
  })

  const towerRoof = new THREE.Group()
  towerRoof.name = 'Toiture de la tour d’Elena'
  towerRoof.add(...root.children.slice(roofStart))
  root.add(towerRoof)

  const friezeStart = root.children.length

  function decorateFrieze() {
    for (let column = 0; column < 13; column++) {
      const angle = cutStart + ((column + 0.5) * cutSpan) / 13
      const x = 2.746 * Math.cos(angle)
      const z = 2.746 * Math.sin(angle)
      const rotation = -angle + Math.PI / 2
      box('#596a79', [0.63, 0.18, 0.036], [x, 3.24, z]).rotation.y = rotation
      box(column % 3 ? silver : cyan, [0.335, 0.039, 0.04], [x, 3.24, z]).rotation.y = rotation
      for (let band = 0; band < 2; band++) {
        const y = 0.87 + band * 1.13
        const offset = (column + band) % 2 ? 0.18 : -0.18
        box(silver, [0.4, 0.052, 0.035], [x, y, z]).rotation.y = rotation
        box(
          silver,
          [0.052, 0.53, 0.035],
          [x - Math.sin(angle) * offset, y + 0.24, z + Math.cos(angle) * offset],
        ).rotation.y = rotation
        box('#708493', [0.23, 0.047, 0.033], [x, y + 0.76, z]).rotation.y = rotation
      }
    }
    for (let course = 0; course < 4; course++) {
      const count = 10
      for (let index = 0; index < count; index++) {
        const angle = cutStart + ((index + 0.35 + (course % 2) * 0.3) * cutSpan) / count
        const panel = box(
          '#ad9985',
          [0.26, 0.26, 0.038],
          [3.042 * Math.cos(angle), 0.79 + course * 0.79, 3.042 * Math.sin(angle)],
        )
        panel.rotation.set(0, -angle + Math.PI / 2, Math.PI / 4, 'YXZ')
      }
    }
  }
  decorateFrieze()
  const frieze = new THREE.Group()
  frieze.name = 'Frises du terminal et losanges en façade'
  frieze.add(...root.children.slice(friezeStart))
  root.add(frieze)

  const floorStart = root.children.length
  const diskZ = 0.32
  tube({
    color: '#627383',
    top: 0.91,
    bottom: 0.95,
    height: 0.096,
    at: [0, 0.53, diskZ],
    sides: 48,
  })
  const rings = [0.21, 0.48, 0.73, 1.47, 2.13]

  function inlayFloorDisk() {
    for (const [index, radius] of rings.entries()) {
      mesh(
        `floor ring ${radius}`,
        () =>
          new THREE.TorusGeometry(radius, index < 3 ? 0.025 : 0.017, 6, 48).rotateX(-Math.PI / 2),
        {
          color: index === 0 ? cyan : silver,
          at: [0, index < 3 ? 0.58 : 0.49, index < 3 ? diskZ : 0],
        },
      )
    }
    for (let index = 0; index < 12; index++) {
      const angle = (index * Math.PI) / 6
      box(
        silver,
        [0.55, 0.012, 0.025],
        [2.43 * Math.cos(angle), 0.487, 2.43 * Math.sin(angle)],
      ).rotation.y = -angle
    }
  }
  inlayFloorDisk()
  const floor = new THREE.Group()
  floor.name = 'Disque et anneaux du sol'
  floor.add(...root.children.slice(floorStart))

  // Le vantail et son escalier restent lisibles sur le côté de la salle.
  const door = atlasKit()
  door.root.name = 'Vantail scellé et marches'
  door.root.position.set(-1.89, 1.01, -1.28)
  door.root.rotation.y = Math.PI / 3.9
  door.mesh('door surround', () => arch(0.64, 1.06, 0.16), { color: '#b2bdbe', at: [0, 0, 0] })
  door.mesh('door leaf', () => arch(0.49, 1.03, 0.03), { color: '#3e4c59', at: [0, 0.045, 0.17] })
  door.mesh('door seal', () => new THREE.TorusGeometry(0.32, 0.029, 6, 30), {
    color: silver,
    at: [0, 0.86, 0.215],
  })
  for (let index = 0; index < 12; index++) {
    const a = (index * Math.PI) / 6
    door.ovoid(trim, [0.027, 0.027, 0.012], {
      at: [0.257 * Math.cos(a), 0.86 + 0.257 * Math.sin(a), 0.22],
    })
  }
  for (let step = 0; step < 3; step++) {
    const height = 0.54 - step * 0.18
    door.box(silver, [1.31, height, 0.29], [0, height / 2 - 0.53, 0.24 + step * 0.27])
  }
  const consoleStart = root.children.length
  ovoid('#566773', [0.89, 0.43, 0.52], { at: [0.42, 0.85, -1.07] })
  ovoid('#b0c1c6', [0.94, 0.12, 0.55], { at: [0.42, 1.17, -1.05] })
  tube({
    color: cyan,
    top: 0.122,
    bottom: 0.148,
    height: 0.058,
    at: [0.87, 1.281, -0.84],
    sides: 20,
  })
  tube({
    color: '#36525b',
    top: 0.064,
    bottom: 0.064,
    height: 0.019,
    at: [0.87, 1.316, -0.84],
    sides: 20,
  })
  ovoid('#748591', [0.27, 0.38, 0.19], { at: [0.41, 0.91, -1.68] })
  const consolePieces = new THREE.Group()
  consolePieces.name = 'Console du terminal'
  consolePieces.add(...root.children.slice(consoleStart))

  const displayStart = root.children.length
  box('#596a79', [0.64, 1.85, 0.16], [0, 1.43, -2.45])
  box('#253140', [0.49, 1.53, 0.06], [0, 1.47, -2.34])
  for (let row = 0; row < 6; row++) {
    box(
      row === 2 ? cyan : silver,
      [0.31 - (row % 3) * 0.06, 0.035, 0.03],
      [0, 1.08 + row * 0.17, -2.295],
    )
  }
  const display = new THREE.Group()
  display.name = 'Grand panneau mural'
  display.add(...root.children.slice(displayStart))

  const screenStart = root.children.length
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.39, 0.033),
    new THREE.MeshStandardMaterial({
      color: cyan,
      emissive: '#347d96',
      emissiveIntensity: 0.72,
      transparent: true,
      opacity: 0.71,
    }),
  )
  screen.position.set(0.26, 1.57, -1.14)
  screen.rotation.x = -0.17
  root.add(screen)
  for (let line = 0; line < 3; line++) {
    box('#e4f0e5', [0.31 - line * 0.045, 0.018, 0.015], [0.22, 1.49 + line * 0.073, -1.105])
  }
  consolePieces.add(...root.children.slice(screenStart))
  const room = new THREE.Group()
  room.name = 'Terminal d’Elena'
  room.add(floor, door.root, consolePieces, display)
  root.add(room)
  return root
}

export function buildElenaTerminal(playable = false) {
  return terminal(playable)
}

export function build(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'Bureau du port, quai et tour d’Elena'
  root.add(buildQuay(), pavilion(), terminal(), sailboat())
  return root
}
