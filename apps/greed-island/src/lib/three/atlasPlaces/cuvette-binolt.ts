import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

const origin = [0, 0, 0] as const
const bearings = [
  -2.32, -2.05, -1.81, -1.56, -1.31, -1.12, -0.85, -0.57, -0.34, -0.12, 0.19, 0.41, 0.63, 0.94,
  1.18, 1.4, 1.63, 1.93, 2.2,
]
const crest = [
  6.9, 8.7, 8.2, 10.1, 11.6, 9.8, 10.3, 12.1, 12.8, 11.2, 9.7, 8.8, 10.9, 12.2, 10.9, 8.8, 9.1, 7.8,
  6.1,
]
const strata = [
  { radius: 15.9, rise: 0, tone: '#745966' },
  { radius: 16.4, rise: 0.19, tone: '#9b7380' },
  { radius: 16.9, rise: 0.41, tone: '#bc928a' },
  { radius: 17.9, rise: 0.44, tone: '#8a6673' },
  { radius: 18.1, rise: 0.6, tone: '#a47a7d' },
  { radius: 18.4, rise: 0.76, tone: '#c29a8c' },
  { radius: 19.5, rise: 0.79, tone: '#9d747b' },
  { radius: 19.8, rise: 1, tone: '#b89285' },
  { radius: 21.3, rise: 0.95, tone: '#89696d' },
  { radius: 23.8, rise: 0.32, tone: '#795c66' },
  { radius: 24.7, rise: 0, tone: '#745966' },
]

function walls() {
  const positions: number[] = []
  const colors: number[] = []
  const rings = strata.map(({ radius, rise }, layer) =>
    bearings.map((bearing, index) => {
      const fracture = 0.64 * Math.sin(index * 2.32) + 0.24 * Math.sin(index * 3.9 + layer * 0.77)
      const distance = radius + fracture
      return new THREE.Vector3(
        Math.sin(bearing) * distance,
        rise * crest[index],
        -Math.cos(bearing) * distance * 0.86,
      )
    }),
  )

  function triangle(vertices: THREE.Vector3[], tone: THREE.Color) {
    for (const vertex of vertices) {
      positions.push(vertex.x, vertex.y, vertex.z)
      colors.push(tone.r, tone.g, tone.b)
    }
  }

  for (let layer = 0; layer < rings.length - 1; layer++) {
    const lower = rings[layer]
    const upper = rings[layer + 1]
    const band = new THREE.Color(strata[layer].tone)
    for (let index = 0; index < bearings.length - 1; index++) {
      const next = index + 1
      const tone = band.clone().multiplyScalar(0.84 + ((index * 7) % 11) * 0.023)
      triangle([lower[index], lower[next], upper[index]], tone)
      triangle([lower[next], upper[next], upper[index]], tone)
    }
  }

  const capTone = new THREE.Color('#856570')
  for (const end of [0, bearings.length - 1]) {
    const section = rings.map((ring) => ring[end])
    const profile = section.map(({ x, y, z }) => new THREE.Vector2(Math.hypot(x, z), y))
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(profile, [])) {
      const vertices = [section[a], section[b], section[c]]
      triangle(end === 0 ? vertices : vertices.reverse(), capTone)
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }),
  )
}

function floor() {
  const edge = [
    [-26, -5],
    [-22, -15],
    [-13, -22],
    [-2, -23],
    [12, -22],
    [22, -15],
    [25, -5],
    [25, 6],
    [21, 15],
    [15, 20],
    [5, 21],
    [-8, 20],
    [-17, 18],
    [-23, 12],
    [-26, 4],
  ]
  const shape = new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)))
  return new THREE.ExtrudeGeometry(shape, { depth: 0.85, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.85, 0)
}

function fractures() {
  const cracks = [
    [
      [-17, 10],
      [-12, 9],
      [-9, 11],
      [-6, 10.5],
      [-3.5, 11.8],
    ],
    [
      [-9, 11],
      [-9.2, 13],
      [-7.8, 14.2],
    ],
    [
      [-9, -11.2],
      [-6.4, -8.7],
      [-6.7, -6.9],
      [-4.6, -5.7],
    ],
    [
      [-6.7, -6.9],
      [-9, -5.3],
      [-9.7, -3.2],
    ],
    [
      [3.5, -12],
      [2, -8.8],
      [4, -6.8],
      [3.7, -4.7],
    ],
    [
      [4, -6.8],
      [6.6, -7.2],
      [8, -5.6],
    ],
    [
      [14.4, -3],
      [11, -1.5],
      [10, 0.9],
      [6.8, 1.6],
      [5.4, 4.3],
    ],
    [
      [10, 0.9],
      [11.6, 3],
      [11.4, 4.6],
    ],
    [
      [12.2, 10],
      [10.5, 11.7],
      [7, 11.2],
      [5.1, 12.8],
      [0.8, 13.1],
    ],
    [
      [-14, -2.4],
      [-11.2, -0.3],
      [-11.3, 1.4],
    ],
  ]
  const points = cracks.flatMap((crack) =>
    crack.slice(1).flatMap(([x, z], index) => [crack[index][0], 0.02, crack[index][1], x, 0.02, z]),
  )
  const geometry = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(points, 3),
  )
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#666775' }))
}

export function build(): THREE.Group {
  const { root, mesh, ovoid } = atlasKit()
  root.name = 'Cuvette de Binolt'
  mesh('fond sec', floor, { color: '#908c95', at: origin })
  root.add(walls(), fractures())

  // Les retours encadrent une ouverture vers le fond. Le rebord gauche domine l'aire.
  const outcrops = [
    [-14.7, 11.5, 4.6, 2.5, 3.8],
    [14.2, 10.4, 3.4, 1.8, 2.9],
    [-13.9, -5.4, 2.8, 1.7, 1.7],
    [-7.5, -11.8, 2.1, 1.1, 1.8],
    [3.9, -12.9, 2.6, 1.6, 1.4],
    [12.4, -7.7, 2.2, 1.5, 1.7],
    [14.5, 2.1, 2.5, 0.9, 2.2],
    [-7.7, 4.2, 0.8, 0.5, 0.6],
    [4.6, 6.6, 1.05, 0.47, 0.64],
  ]
  for (const [index, [x, z, width, height, depth]] of outcrops.entries()) {
    const tone = ['#9b7883', '#ae8a88', '#826a79'][index % 3]
    ovoid(tone, [width, height, depth], { at: [x, height * 0.44, z], angular: true }).rotation.y =
      index * 1.7
    for (let stone = 0; stone < 3; stone++) {
      const angle = index * 1.82 + stone * 2.05
      const size = 0.2 + ((index + 2 * stone) % 5) * 0.12
      const distance = width + stone * 0.55
      ovoid(tone, [size, size * 0.62, size * 0.83], {
        at: [x + Math.cos(angle) * distance, size * 0.28, z + Math.sin(angle) * distance],
        angular: true,
      }).rotation.y = angle
    }
  }
  return root
}
