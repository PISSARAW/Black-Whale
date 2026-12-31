import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Station = readonly [z: number, innerEdge: number, crestHeight: number]

const westRidge: readonly Station[] = [
  [-24, 5.7, 6.9],
  [-21.8, 8.6, 9.7],
  [-18.1, 10.1, 10.8],
  [-15.6, 10.4, 8.2],
  [-12.8, 12.1, 11.6],
  [-9.5, 11.3, 10.6],
  [-5.4, 12.7, 8.7],
  [-2.7, 11.8, 9.4],
  [1.8, 13.1, 10.3],
  [5.4, 12.3, 8.6],
  [9.6, 12.6, 7.5],
  [13.3, 11.2, 5.2],
  [17.6, 10.3, 3.2],
  [19.9, 10.9, 0.8],
]

const eastRidge: readonly Station[] = [
  [-24.8, 5.9, 5.8],
  [-22, 8.4, 7.6],
  [-18.5, 9.5, 9.5],
  [-14, 11.2, 8.6],
  [-10.8, 10.4, 7.4],
  [-7.3, 11.3, 5.6],
  [-3.1, 12.1, 6.7],
  [0.6, 11.5, 7.2],
  [4.1, 11.6, 5.5],
  [8.2, 10.5, 4.1],
  [12.4, 11.1, 2.6],
  [15.1, 10.4, 1.4],
  [18.5, 9.6, 0.45],
]

// Les replats inférieurs suivent des niveaux voisins. Les crêtes varient davantage.
const section = [
  [0, 0, '#314556'],
  [0.35, 0.18, '#2b3d51'],
  [0.72, 0.72, '#4d6978'],
  [2.4, 0.81, '#293d52'],
  [2.84, 1.75, '#395366'],
  [3.8, 1.93, '#25384e'],
  [4.05, 2.78, '#334a62'],
  [4.49, 3.06, '#344c66'],
  [4.52, 4.24, '#283d56'],
  [5.18, 4.47, '#435c75'],
  [5.92, 4.74, '#2d415c'],
  [6.16, 5.53, '#39516e'],
  [6.3, 6.29, '#435976'],
  [6.85, 6.52, '#314662'],
  [6.8, 7.38, '#536e88'],
  [8.4, 7.1, '#3c526a'],
  [9.45, 4.49, '#2c3c4d'],
  [10, 0, '#2c3c4d'],
] as const

function ridge(stations: readonly Station[], side: -1 | 1) {
  const vertices = section.map(([offset, height], layer) =>
    stations.map(([z, edge, crest], index) => {
      const relief = Math.sin(index * 2.6 + layer * 1.12 + side)
      const width = 0.56 + 0.44 * Math.min(crest / 6, 1)
      const rise = height / 7.38
      return new THREE.Vector3(
        side * (edge + offset * width + relief * 0.25),
        -0.035 + crest * rise + relief * 0.14 * rise,
        z + relief * 0.35,
      )
    }),
  )

  const positions: number[] = []
  const colors: number[] = []
  function triangle({
    a,
    b,
    c,
    tone,
  }: {
    a: THREE.Vector3
    b: THREE.Vector3
    c: THREE.Vector3
    tone: THREE.Color
  }) {
    positions.push(...a, ...b, ...c)
    for (let vertex = 0; vertex < 3; vertex++) colors.push(tone.r, tone.g, tone.b)
  }

  for (let layer = 0; layer < section.length - 1; layer++) {
    const row = vertices[layer]
    const next = vertices[layer + 1]
    const band = new THREE.Color(section[layer][2])
    for (let index = 0; index < stations.length - 1; index++) {
      const tone = band.clone().multiplyScalar(0.82 + ((index * 7) % 9) * 0.031)
      const a = row[index]
      const b = row[index + 1]
      const c = next[index]
      const d = next[index + 1]
      if (side === 1) {
        triangle({ a, b, c, tone })
        triangle({ a: b, b: d, c, tone })
      } else {
        triangle({ a: b, b: a, c, tone })
        triangle({ a: d, b, c, tone })
      }
    }
  }

  const cutTone = new THREE.Color('#344758')
  for (const end of [0, stations.length - 1]) {
    const profile = vertices.map((row) => row[end])
    const outline = profile.map(({ x, y }) => new THREE.Vector2(x, y))
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(outline, [])) {
      if (end === 0) triangle({ a: profile[c], b: profile[b], c: profile[a], tone: cutTone })
      else triangle({ a: profile[a], b: profile[b], c: profile[c], tone: cutTone })
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const wall = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  const jointMaterial = new THREE.LineBasicMaterial({ color: '#283b4d' })
  for (const [station, first, last] of [
    [3, 5, 10],
    [6, 8, 14],
    [9, 3, 7],
  ]) {
    const points = vertices.slice(first, last).map((row) => {
      const { x, y, z } = row[station]
      return new THREE.Vector3(x - side * 0.02, y + 0.012, z)
    })
    wall.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), jointMaterial))
  }
  return wall
}

function basinFloor() {
  const edge = [
    [-16.7, -25.2],
    [-7.4, -27.1],
    [5.6, -27.9],
    [14.2, -26.6],
    [19.7, -18.5],
    [22.1, -8.3],
    [22.3, 1.7],
    [20.7, 11.2],
    [16.4, 22.6],
    [8.1, 24.9],
    [0.4, 23.2],
    [-6.9, 25.1],
    [-13.9, 23.3],
    [-20.3, 16.7],
    [-22.7, 6.1],
    [-23.8, -8.7],
    [-22.6, -17.8],
  ]
  const shape = new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)))
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, -0.8, 0)
  return new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ color: '#67828d', roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: '#374b59', roughness: 1 }),
  ])
}

function fissures() {
  const cracks = [
    [
      [-9.6, -12.1],
      [-7.4, -10.7],
      [-6.9, -8.9],
      [-4.6, -7.4],
      [-4.9, -5.8],
    ],
    [
      [-6.9, -8.9],
      [-8.7, -7.8],
      [-9.8, -5.4],
    ],
    [
      [2.3, -18.7],
      [1.6, -16.7],
      [2.9, -14.8],
      [2.5, -12.7],
    ],
    [
      [8.9, -4.7],
      [6.3, -3.4],
      [6.7, -1.6],
      [4.9, -0.3],
      [4.5, 2.9],
    ],
    [
      [6.7, -1.6],
      [8, 0.2],
      [7.6, 1.4],
    ],
    [
      [-10.9, 3.8],
      [-8.1, 5.1],
      [-7.4, 6.8],
      [-5.9, 7.3],
    ],
    [
      [-7.4, 6.8],
      [-8.5, 8.6],
      [-8, 10.7],
    ],
    [
      [7.8, 10.2],
      [6.2, 11.1],
      [4.4, 10.7],
      [2.4, 12.8],
      [1.8, 14.6],
    ],
    [
      [-2.7, 17.1],
      [-3.9, 18.6],
      [-6.2, 18.8],
      [-7.4, 21],
    ],
  ]
  const points = cracks.flatMap((crack) =>
    crack
      .slice(1)
      .flatMap(([x, z], index) => [crack[index][0], 0.012, crack[index][1], x, 0.012, z]),
  )
  const geometry = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(points, 3),
  )
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#40576a' }))
}

export function build(): THREE.Group {
  const { root, ovoid } = atlasKit()
  root.name = 'Site rocheux de la réunion contre Genthru'
  root.add(basinFloor(), ridge(westRidge, -1), ridge(eastRidge, 1), fissures())

  const debris = [
    [-7.2, -17.2, 0.66],
    [7.1, -15.9, 0.78],
    [-9, -10.5, 0.39],
    [8.3, -8.1, 0.92],
    [-11.2, -3.2, 0.65],
    [9.6, 2.5, 0.56],
    [-10.6, 5.6, 0.92],
    [9.2, 7.3, 0.72],
    [-9, 12.8, 0.78],
    [7.6, 15.7, 0.46],
    [-5.5, 17.8, 0.35],
    [2.3, 20.1, 0.21],
  ]
  const stoneColors = ['#43586a', '#536c79', '#3d5365']
  for (const [index, [x, z, size]] of debris.entries()) {
    const stone = ovoid(stoneColors[index % stoneColors.length], [size, size * 0.46, size * 0.7], {
      at: [x, size * 0.29, z],
      angular: true,
    })
    stone.rotation.y = index * 1.85
  }
  return root
}
