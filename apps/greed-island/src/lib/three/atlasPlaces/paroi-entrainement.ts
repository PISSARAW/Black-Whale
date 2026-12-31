import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = readonly [number, number, number]
type SceneKit = ReturnType<typeof atlasKit>

const origin = [0, 0, 0] as const
const layers: Point[][] = [
  [
    [-8.6, 0, -0.9],
    [-5.7, 0, -0.71],
    [-1.4, 0, -1.04],
    [2, 0, -0.83],
    [5.4, 0, -0.47],
    [8.6, 0, -0.15],
  ],
  [
    [-8.85, 2.4, -0.8],
    [-6.4, 2.1, -0.62],
    [-2.2, 2.75, -0.97],
    [1.35, 2.2, -0.92],
    [5.9, 2.65, -0.6],
    [8.45, 2, -0.22],
  ],
  [
    [-8.3, 4.7, -1.1],
    [-5.4, 4.25, -0.85],
    [-2.8, 4.8, -0.96],
    [1.85, 4.65, -0.8],
    [5.2, 4.26, -0.72],
    [8, 4.35, -0.5],
  ],
  [
    [-8.55, 6.92, -1.4],
    [-6.15, 6.5, -1.13],
    [-1.9, 6.8, -0.93],
    [1.2, 6.27, -0.88],
    [5.7, 7.07, -0.94],
    [7.6, 6.6, -0.55],
  ],
  [
    [-7.5, 8.6, -1.73],
    [-5.1, 9.02, -1.4],
    [-2.3, 8.32, -1.22],
    [1.8, 8.7, -1.35],
    [4.85, 8.06, -1.18],
    [7.15, 8.45, -0.89],
  ],
]
const cliffColors = [
  ['#354b4a', '#405655', '#384e50', '#415857', '#324746'],
  ['#45605d', '#354c4d', '#45615f', '#3b5555', '#4b6260'],
  ['#3b5556', '#49615f', '#3b5254', '#48615f', '#375252'],
  ['#536d68', '#526762', '#506765', '#486260', '#59716a'],
]

function ground() {
  const outline = [
    [-9.2, -3.2],
    [-7.8, -4.5],
    [6.8, -4.5],
    [9.05, -2.35],
    [9.1, 3.2],
    [7, 5.2],
    [1.1, 5.5],
    [-6.2, 5.17],
    [-9.35, 3.35],
  ]
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)))
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.53,
    bevelEnabled: true,
    bevelThickness: 0.13,
    bevelSize: 0.16,
    bevelSegments: 1,
  })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.66, 0)
}

function rockPlate(corners: Point[]) {
  const center = new THREE.Vector3()
  for (const point of corners) center.add(new THREE.Vector3(...point))
  center.multiplyScalar(1 / corners.length)
  const cornersInset = corners.map((point) => new THREE.Vector3(...point).lerp(center, 0.027))
  const front = cornersInset.map((point) =>
    point
      .clone()
      .lerp(center, 0.09)
      .add(new THREE.Vector3(0, 0, 0.14)),
  )
  const back = corners.map(([x, y]) => new THREE.Vector3(x, y, -3.45))
  const vertices = [...front, ...cornersInset, ...back]
  const indices = [0, 1, 2, 0, 2, 3, 10, 9, 8, 11, 10, 8]
  for (const ring of [0, 4]) {
    for (let index = 0; index < 4; index++) {
      const a = ring + index
      const b = ring + ((index + 1) % 4)
      indices.push(b, a, a + 4, b, a + 4, b + 4)
    }
  }
  const geometry = new THREE.BufferGeometry()
    .setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        vertices.flatMap(({ x, y, z }) => [x, y, z]),
        3,
      ),
    )
    .setIndex(indices)
    .toNonIndexed()
  geometry.computeVertexNormals()
  return geometry
}

function ropeGeometry(points: Point[], thickness: number, closed = false) {
  const path = new THREE.CatmullRomCurve3(
    points.map((point) => new THREE.Vector3(...point)),
    closed,
  )
  return new THREE.TubeGeometry(path, points.length * 5, thickness, 5, closed)
}

function suspension(kit: SceneKit, x: number, index: number) {
  const { mesh, ovoid } = kit
  const height = 4.34 + index * 0.15
  const z = 0.54
  const hemp = '#ad9172'
  const metal = '#778b87'

  function rope(label: string, points: Point[], closed = false) {
    mesh(`${index}-${label}`, () => ropeGeometry(points, closed ? 0.062 : 0.047, closed), {
      color: hemp,
      at: origin,
    })
  }

  for (const dx of [-0.71, 0.71]) {
    ovoid('#293d3d', [0.24, 0.25, 0.15], { at: [x + dx, height + 2.08, -0.7] })
    mesh('anneau', () => new THREE.TorusGeometry(0.145, 0.042, 6, 12), {
      color: metal,
      at: [x + dx, height + 2.08, -0.51],
    })
  }

  ovoid('#222c38', [1.12, 1.16, 0.76], { at: [x, height, z], angular: true }).rotation.z =
    0.23 - index * 0.36

  rope('tête', [
    [x - 0.71, height + 2.08, -0.5],
    [x - 0.42, height + 2.04, -0.46],
    [x + 0.42, height + 2.04, -0.46],
    [x + 0.71, height + 2.08, -0.5],
  ])
  rope('attache gauche', [
    [x - 0.7, height + 2.08, -0.5],
    [x - 0.57, height + 1.55, -0.05],
    [x - 0.34, height + 1.04, z + 0.37],
    [x - 0.46, height + 0.62, z + 0.59],
  ])
  rope('attache droite', [
    [x + 0.7, height + 2.08, -0.5],
    [x + 0.58, height + 1.54, -0.05],
    [x + 0.31, height + 1.02, z + 0.4],
    [x + 0.38, height + 0.64, z + 0.59],
  ])

  for (const [turn, dy] of [-0.5, 0.15, 0.53].entries()) {
    rope(
      `traverse ${turn}`,
      [
        [x - 0.91, height + dy - 0.15, z],
        [x - 0.6, height + dy - 0.08, z + 0.61],
        [x + 0.2, height + dy + 0.04, z + 0.73],
        [x + 0.84, height + dy + 0.13, z + 0.36],
        [x + 0.91, height + dy + 0.1, z - 0.21],
        [x + 0.47, height + dy + 0.02, z - 0.65],
        [x - 0.47, height + dy - 0.12, z - 0.59],
      ],
      true,
    )
  }
  rope(
    'lien vertical',
    [
      [x + 0.07, height + 1.08, z + 0.11],
      [x - 0.14, height + 0.65, z + 0.63],
      [x - 0.2, height - 0.04, z + 0.76],
      [x - 0.13, height - 0.83, z + 0.49],
      [x + 0.11, height - 0.99, z - 0.03],
      [x + 0.13, height - 0.7, z - 0.55],
      [x + 0.17, height + 0.6, z - 0.6],
    ],
    true,
  )

  const offset = index === 0 ? 1 : -1
  rope('brin libre', [
    [x - 0.13, height - 0.81, z + 0.49],
    [x + offset * 0.16, 2.82, z + 0.82],
    [x + offset * 0.26, 1.4, z + 1.16],
    [x + offset * 0.5, 0.11, z + 1.71],
    [x + offset * 0.8, 0.064, z + 2.13],
    [x + offset * 1.16, 0.063, z + 2.03],
    [x + offset * 1.38, 0.06, z + 2.32],
  ])
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  const { root, mesh, ovoid } = kit
  root.name = 'Paroi d’entraînement nocturne'
  if (!onTerrain) mesh('replat', ground, { color: '#303e4d', at: origin })

  for (let row = 0; row < layers.length - 1; row++) {
    for (let col = 0; col < layers[row].length - 1; col++) {
      const corners = [
        layers[row][col],
        layers[row][col + 1],
        layers[row + 1][col + 1],
        layers[row + 1][col],
      ]
      mesh(`plaque-${row}-${col}`, () => rockPlate(corners), {
        color: cliffColors[row][col],
        at: origin,
      })
    }
  }

  suspension(kit, -3.32, 0)
  suspension(kit, 3.09, 1)

  const rubble = [
    [-7.5, 2.9, 0.92],
    [-6.65, 3.4, 0.36],
    [-8.04, 1.8, 0.48],
    [-6.8, 0.25, 0.47],
    [-5.1, 1.19, 0.22],
    [-4.54, 2.66, 0.12],
    [-2, 3.53, 0.16],
    [-0.37, 0.29, 0.31],
    [0.5, 1.02, 0.16],
    [1.11, 0.47, 0.2],
    [2.4, 3.85, 0.12],
    [4.69, 2.24, 0.2],
    [5.23, 0.96, 0.31],
    [6.7, 0.78, 0.71],
    [7.56, 1.49, 0.39],
    [7.28, 3, 0.53],
  ]
  for (const [index, [x, z, radius]] of rubble.entries()) {
    const tone = ['#485963', '#414f57', '#55666e'][index % 3]
    const rock = ovoid(tone, [radius, radius * 0.56, radius * 0.76], {
      at: [x, radius * 0.33, z],
      angular: true,
    })
    rock.rotation.y = index * 2.4
  }
  return root
}
