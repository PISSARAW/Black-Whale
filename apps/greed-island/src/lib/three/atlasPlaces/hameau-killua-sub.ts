import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

export const stiltHutLayout = [
  { x: 4.12, z: 0.1, scale: 1, angle: 0.16, door: '#cfab56' },
  { x: -5.3, z: -2.72, scale: 0.88, angle: 0.29, door: '#a85542' },
  { x: 4.7, z: -6.44, scale: 0.68, angle: 0.23, door: '#567887' },
]

const thatch = ['#867053', '#97805f', '#77664f', '#a28b67', '#91816c', '#7f705c']
const boards = ['#bfaa81', '#b8a47f', '#c4b38c', '#ac9874', '#bdaa87']
const timber = '#654934'
const darkTimber = '#503c2f'
const deckY = 2.1
const wallTop = 3.93
const wallX = 1.57
const frontZ = 1.18
const deckZ = 1.58

function relief(x: number, z: number) {
  return 0.09 * Math.sin(x * 0.58) + 0.12 * Math.cos(z * 0.57 + x * 0.17)
}

function coloredFaces() {
  const positions: number[] = []
  const colors: number[] = []

  function triangle(points: readonly Point[], color: THREE.Color) {
    for (const point of points) {
      positions.push(...point)
      colors.push(color.r, color.g, color.b)
    }
  }

  function mesh(side: THREE.Side = THREE.FrontSide) {
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    shape.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    shape.computeVertexNormals()
    return new THREE.Mesh(
      shape,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side }),
    )
  }

  return { triangle, mesh }
}

function beam(
  { box }: Kit,
  ends: readonly [Point, Point],
  style: { color: string; width: number },
) {
  const a = new THREE.Vector3(...ends[0])
  const b = new THREE.Vector3(...ends[1])
  const direction = b.clone().sub(a)
  const middle = a.addScaledVector(direction, 0.5)
  const piece = box(
    style.color,
    [style.width, direction.length(), style.width],
    [middle.x, middle.y, middle.z],
  )
  piece.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize())
}

function thatchedRoof(kit: Kit) {
  const levels = [
    [0, 2.68],
    [0.23, 2.49],
    [0.53, 2.15],
    [1.01, 1.61],
    [1.53, 1.02],
    [2.05, 0.48],
    [2.45, 0.11],
  ]
  const segments = 46
  const { triangle, mesh } = coloredFaces()
  const profile = levels.map(([height, radius], ring) =>
    Array.from({ length: segments }, (_, index): Point => {
      const angle = (index / segments) * Math.PI * 2 + ring * 0.031
      const ripple = 1 + Math.cos(index * 2.63) * 0.019 + Math.sin(index * 3.46) * 0.018
      const drift = ring * 0.019
      return [
        Math.sin(angle) * radius * ripple + drift,
        wallTop - 0.09 + height + Math.sin(index * 2.28 + ring * 0.39) * 0.055,
        Math.cos(angle) * radius * ripple,
      ]
    }),
  )

  for (let index = 0; index < segments; index++) {
    const next = (index + 1) % segments
    for (let ring = 1; ring < profile.length; ring++) {
      const lower = profile[ring - 1]
      const upper = profile[ring]
      const color = new THREE.Color(thatch[(index * 7 + (ring % 2)) % thatch.length])
      triangle([lower[index], lower[next], upper[index]], color)
      triangle(
        [lower[next], upper[next], upper[index]],
        color.multiplyScalar(ring === 1 ? 0.87 : 0.95),
      )
    }
    triangle(
      [[0, wallTop - 0.04, 0], profile[0][next], profile[0][index]],
      new THREE.Color('#665742'),
    )
  }
  kit.root.add(mesh())
  kit.tube({
    color: '#8e7657',
    top: 0.104,
    bottom: 0.143,
    height: 0.36,
    at: [0.115, 6.25, 0],
    sides: 8,
  })
  for (const y of [6.24, 6.34]) {
    kit.tube({
      color: '#5b4938',
      top: 0.135,
      bottom: 0.143,
      height: 0.053,
      at: [0.115, y, 0],
      sides: 8,
    })
  }
}

function framing(kit: Kit) {
  const { box } = kit
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      beam(
        kit,
        [
          [x * 1.91, -0.17, z * 1.49],
          [x * 1.35, 2.17, z * 1.05],
        ],
        { color: timber, width: 0.18 },
      )
      box(timber, [0.135, wallTop - deckY, 0.15], [x * wallX, (wallTop + deckY) / 2, z * frontZ])
    }
    beam(
      kit,
      [
        [x * 1.69, 0.77, -1.35],
        [x * 1.35, 1.89, 1.15],
      ],
      { color: darkTimber, width: 0.11 },
    )
  }

  box(darkTimber, [3.65, 0.14, 3.3], [0, deckY - 0.18, 0.08])
  box('#6e7652', [3.75, 0.15, 3.4], [0, deckY - 0.04, 0.08])
  for (let plank = -5; plank <= 5; plank++) {
    box(
      boards[(plank + 5) % boards.length],
      [0.31, 0.06, 3.26],
      [plank * 0.328, deckY + 0.035, 0.08],
    )
  }
}

// Board lengths leave the front door and two windows open.
function frontPanels(row: number) {
  if (row >= 7) return [[-1.54, 1.54]]
  if (row < 3 || row > 5)
    return [
      [-1.54, -0.44],
      [0.44, 1.54],
    ]
  return [
    [-1.54, -1.29],
    [-0.74, -0.44],
    [0.44, 0.74],
    [1.29, 1.54],
  ]
}

function cladding(kit: Kit, door: string) {
  const { box } = kit
  const boardsHeight = (wallTop - deckY - 0.08) / 9
  box('#312720', [3.12, 1.76, 2.31], [0, 3.04, 0])

  for (let row = 0; row < 9; row++) {
    const color = boards[row % boards.length]
    const y = deckY + 0.08 + (row + 0.5) * boardsHeight
    box(color, [3.12, boardsHeight - 0.012, 0.085], [0, y, -frontZ])
    for (const side of [-1, 1]) {
      box(color, [0.081, boardsHeight - 0.012, 2.35], [side * wallX, y, 0])
    }

    for (const [left, right] of frontPanels(row)) {
      box(color, [right - left, boardsHeight - 0.012, 0.09], [(left + right) / 2, y, frontZ])
    }
  }

  for (const x of [-1.015, 1.015]) {
    box(timber, [0.65, 0.08, 0.16], [x, 2.74, 1.18])
    box(timber, [0.65, 0.075, 0.12], [x, 3.37, 1.18])
    for (const edge of [-0.3, 0.3]) box(timber, [0.064, 0.63, 0.12], [x + edge, 3.055, 1.18])
  }

  box(door, [0.77, 1.36, 0.055], [0, 2.84, 1.174])
  for (const x of [-0.19, 0, 0.19]) {
    box('#684e36', [0.009, 1.34, 0.014], [x, 2.84, 1.202])
  }
  for (const x of [-0.424, 0.424]) {
    box(timber, [0.085, 1.45, 0.13], [x, 2.87, 1.206])
  }
  box(timber, [0.95, 0.084, 0.13], [0, 3.58, 1.206])
  box('#463727', [0.105, 0.064, 0.046], [0.245, 2.81, 1.219])
}

function ladder(kit: Kit) {
  const footZ = 2.49
  for (const x of [-0.39, 0.39]) {
    beam(
      kit,
      [
        [x, -0.14, footZ],
        [x, deckY + 0.03, deckZ],
      ],
      { color: timber, width: 0.12 },
    )
  }
  for (let rung = 1; rung <= 7; rung++) {
    const t = rung / 8
    kit.box(
      '#96754f',
      [0.73, 0.079, 0.137],
      [0, THREE.MathUtils.lerp(-0.14, deckY + 0.03, t), THREE.MathUtils.lerp(footZ, deckZ, t)],
    )
  }
}

function hut(layout: (typeof stiltHutLayout)[number]) {
  const kit = atlasKit()
  const { x, z, scale, angle, door } = layout
  kit.root.name = 'Hutte sur pilotis'
  kit.root.position.set(x, relief(x, z), z)
  kit.root.rotation.y = angle
  kit.root.scale.setScalar(scale)
  framing(kit)
  cladding(kit, door)
  thatchedRoof(kit)
  ladder(kit)
  return kit.root
}

function meadow() {
  const { triangle, mesh } = coloredFaces()
  const greens = ['#6c7d4b', '#788654', '#687b4a', '#7c8854', '#728350']
  const earth = ['#b2a581', '#aaa27a', '#b5aa88', '#a7a47c', '#b7ac89']
  const skirts = ['#6b634d', '#655d48', '#736650']
  const slices = 42
  const center: Point = [-0.45, relief(-0.45, 3.1), 3.1]
  const rings = [0.18, 0.34, 0.53, 0.62, 0.75, 0.88, 1].map((factor) =>
    Array.from({ length: slices }, (_, index): Point => {
      const angle = (index / slices) * Math.PI * 2
      const edge = 1 + 0.05 * Math.sin(angle * 5 + 0.27) + 0.04 * Math.sin(angle * 9)
      const x = center[0] * (1 - factor) + Math.sin(angle) * 13.6 * factor * edge
      const z = center[2] * (1 - factor) + Math.cos(angle) * 9.5 * factor * edge
      return [x, relief(x, z), z]
    }),
  )

  for (let index = 0; index < slices; index++) {
    const next = (index + 1) % slices
    const grass = new THREE.Color(greens[(index * 7) % greens.length])
    const soil = new THREE.Color(earth[(index * 7) % earth.length])
    triangle([center, rings[0][index], rings[0][next]], soil)
    for (let ring = 1; ring < rings.length; ring++) {
      const inside = rings[ring - 1]
      const outside = rings[ring]
      const tone = ring < 3 || (ring === 3 && index % 4 === 1) ? soil : grass
      triangle([inside[index], outside[index], outside[next]], tone)
      triangle([outside[next], inside[next], inside[index]], tone.clone().multiplyScalar(0.97))
    }
    const perimeter = rings[rings.length - 1]
    const a = perimeter[index]
    const b = perimeter[next]
    const floorA: Point = [a[0], -0.59, a[2]]
    const floorB: Point = [b[0], -0.59, b[2]]
    const cut = new THREE.Color(skirts[index % skirts.length])
    triangle([a, floorA, floorB], cut)
    triangle([a, floorB, b], cut)
  }
  return mesh()
}

function grass() {
  const { triangle, mesh } = coloredFaces()
  for (let index = 0; index < 174; index++) {
    const angle = index * 2.39996
    const radius = 0.5 + (0.39 * ((index * 53) % 173)) / 173
    const x = Math.sin(angle) * radius * 13.2
    const z = Math.cos(angle) * radius * 8.84
    const y = relief(x, z) - 0.1
    const shade = new THREE.Color(['#819151', '#6c814c', '#8d995a', '#627747'][index % 4])
    for (let blade = -1; blade <= 1; blade++) {
      const offset = blade * 0.096
      const tall = 0.19 + ((index + blade * 4 + 8) % 11) * 0.014
      triangle(
        [
          [x + offset - 0.047, y, z + offset],
          [x + offset + 0.048, y, z + offset + 0.033],
          [x + offset * 1.7 + 0.072, y + tall, z + offset + 0.058],
        ],
        shade,
      )
    }
  }
  return mesh(THREE.DoubleSide)
}

function woods(kit: Kit) {
  const leaves = ['#4f6744', '#5a734b', '#607b4d', '#70845a', '#556c46']
  for (const [index, [x, z, height]] of [
    [-9.9, 3.85, 6.65],
    [11.25, -1.33, 6.02],
    [-9.5, -2.35, 5.2],
    [-7.8, -5.3, 4.73],
    [-6.0, -6.74, 4.6],
    [-3.61, -8.13, 5.23],
    [-1.3, -8.64, 4.6],
    [1.45, -8.53, 4.9],
    [4.27, -8.44, 5.1],
    [6.75, -7.43, 4.98],
    [8.36, -5.58, 5.28],
    [10.44, -3.58, 5.25],
  ].entries()) {
    const y = relief(x, z) - 0.055
    kit.tree([x, y, z], height, leaves[index % leaves.length])
    kit.ovoid(leaves[(index + 2) % leaves.length], [height * 0.28, height * 0.2, height * 0.22], {
      at: [x - height * 0.17, y + height * 0.78, z + height * 0.091],
      angular: true,
    })
  }
}

export function buildHuts() {
  return stiltHutLayout.map(hut)
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Hameau sur pilotis du duel de Killua et Sub'
  if (!onTerrain) kit.root.add(meadow(), ...buildHuts())
  kit.root.add(grass())
  woods(kit)
  return kit.root
}
