import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Station = readonly [z: number, toe: number, height: number]

const ochreWall: readonly Station[] = [
  [-20, 3.2, 5.4],
  [-17.2, 4.3, 7.8],
  [-14, 6.7, 8.3],
  [-10.2, 7.8, 10.1],
  [-8.7, 7.5, 9.4],
  [-4.3, 9, 10.9],
  [0.8, 8.4, 9.5],
  [4.1, 9.2, 8.9],
  [7.6, 8.3, 11.6],
  [9.4, 7.2, 11.2],
  [14.2, 7.6, 8.2],
  [17.8, 8.7, 4.4],
]

const violetWall: readonly Station[] = [
  [-21.2, 5.3, 6.1],
  [-18.6, 4.8, 8],
  [-15.2, 5.8, 7.2],
  [-11.2, 6.5, 9.7],
  [-9.1, 7.6, 8.6],
  [-5.4, 8.4, 9.3],
  [-1, 9.2, 7.5],
  [2.7, 8.6, 7.2],
  [5.4, 7.5, 8.8],
  [8.8, 8, 7],
  [12.4, 8.8, 6.6],
  [16.4, 9.2, 3.2],
]

// Replats courts et lits minces entre des pans plus raides. Les hauteurs
// sont données pour une crête de dix unités.
const layers = [
  [0, 0, '#ae7748', '#715873'],
  [0.34, 1.49, '#946143', '#61475e'],
  [0.55, 1.73, '#cb945e', '#977c91'],
  [1.32, 1.85, '#b68052', '#7d627e'],
  [1.57, 3.92, '#a47149', '#6c536e'],
  [1.74, 4.12, '#d7a56f', '#a38aa0'],
  [2.73, 4.25, '#bb8354', '#82677e'],
  [2.8, 6.78, '#9e6643', '#6f526a'],
  [3.05, 7.02, '#c58a58', '#8e748d'],
  [4, 7.17, '#ac754b', '#79617e'],
  [4.2, 9.72, '#c38d59', '#94798f'],
  [5.12, 10, '#c29365', '#997d94'],
  [7.1, 8, '#b58459', '#89748b'],
  [8.1, -0.07, '#8e6448', '#6f576a'],
] as const

const floorOutline = [
  [-13.4, -23.2],
  [-3.6, -23.6],
  [3.5, -24.4],
  [12.8, -23.3],
  [15.8, -16.7],
  [18.1, -7.5],
  [18.6, 0.1],
  [17.3, 11],
  [17.7, 16.9],
  [13.2, 19.5],
  [5.3, 20.1],
  [-4.7, 20.3],
  [-13.9, 19.6],
  [-17.6, 16.7],
  [-17.7, 9.1],
  [-18.2, -2.6],
  [-16.3, -13.1],
] as const

function cliff(stations: readonly Station[], side: -1 | 1) {
  const colorColumn = side === -1 ? 2 : 3
  const profile = stations.map(([z, toe, height], station) =>
    layers.map(([setback, rise], layer) => {
      const joint = Math.sin(station * 2.74)
      const ledge = Math.sin(station * 1.54 + layer * 1.81)
      return new THREE.Vector3(
        side * (toe + setback + joint * 0.32 + ledge * 0.21),
        (rise * height) / 10 + ledge * 0.027 * rise - 0.045,
        z,
      )
    }),
  )
  const positions: number[] = []
  const colors: number[] = []

  function face(vertices: readonly THREE.Vector3[], tone: THREE.Color, flip = false) {
    const [a, b, c] = vertices
    for (const point of flip ? [c, b, a] : [a, b, c]) {
      positions.push(point.x, point.y, point.z)
      colors.push(tone.r, tone.g, tone.b)
    }
  }

  for (let layer = 0; layer < layers.length - 1; layer++) {
    const band = new THREE.Color(layers[layer][colorColumn])
    for (let station = 0; station < profile.length - 1; station++) {
      const [a, c] = profile[station].slice(layer, layer + 2)
      const [b, d] = profile[station + 1].slice(layer, layer + 2)
      const tone = band.clone().multiplyScalar(0.94 + Math.sin(station * 2.35 + layer) * 0.06)
      face([a, b, c], tone, side === -1)
      face([b, d, c], tone, side === -1)
    }
  }

  const cut = new THREE.Color(layers[11][colorColumn]).multiplyScalar(0.75)
  for (const index of [0, profile.length - 1]) {
    const end = profile[index]
    const contour = end.map(({ x, y }) => new THREE.Vector2(x, y))
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(contour, [])) {
      face([end[a], end[b], end[c]], cut, index === 0)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const wall = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  const jointTone = new THREE.Color(layers[3][colorColumn]).multiplyScalar(0.66)
  const jointMaterial = new THREE.LineBasicMaterial({ color: jointTone })
  for (const [station, first, last] of [
    [2, 4, 8],
    [5, 6, 11],
    [8, 2, 7],
    [10, 5, 8],
  ]) {
    const points = profile[station]
      .slice(first, last)
      .map(({ x, y, z }) => new THREE.Vector3(x - side * 0.023, y + 0.012, z))
    wall.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), jointMaterial))
  }
  return wall
}

function floorGeometry() {
  const outline = new THREE.Shape(floorOutline.map(([x, z]) => new THREE.Vector2(x, -z)))
  return new THREE.ExtrudeGeometry(outline, { depth: 0.67, bevelEnabled: false })
    .rotateX(-Math.PI / 2)
    .translate(0, -0.67, 0)
}

function fractures() {
  const paths = [
    [
      [-7.5, -6.4],
      [-6.2, -5.7],
      [-6.6, -4.4],
      [-5.3, -3.1],
    ],
    [
      [-6.6, -4.4],
      [-7.15, -3.9],
      [-7.2, -3],
    ],
    [
      [7.4, 0.8],
      [6.8, 1.8],
      [5.6, 2.05],
      [5.35, 3.3],
    ],
    [
      [6.8, 1.8],
      [7, 2.5],
      [7.45, 2.8],
    ],
    [
      [-6.8, 9.3],
      [-5.65, 10.4],
      [-5.9, 11.25],
      [-4.7, 12.2],
    ],
  ]
  const segments = paths.flatMap((points) =>
    points.slice(1).flatMap(([x, z], index) => {
      const [lastX, lastZ] = points[index]
      return [lastX, 0.014, lastZ, x, 0.014, z]
    }),
  )
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(segments, 3))
  return new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color: '#ab8059' }))
}

// L’OVA 88 fournit les couleurs et la trouée au fond. Le cadre représente
// un couloir local près de Soufrabi, avec une orientation propre à la maquette.
export function build(): THREE.Group {
  const { root, mesh, ovoid } = atlasKit()
  root.name = 'Canyon près de Soufrabi'
  mesh('canyon-floor', floorGeometry, { color: '#d8b073', at: [0, 0, 0] })
  root.add(cliff(ochreWall, -1), cliff(violetWall, 1), fractures())

  const scree = [
    [-3.6, -19.1, 0.61],
    [-4.9, -15.7, 0.88],
    [-6.3, -11.9, 1.04],
    [-6.5, -9.1, 0.66],
    [-7.4, -5.6, 1.16],
    [-7.9, -3.5, 0.59],
    [-7.3, 0.9, 0.94],
    [-8, 3.8, 0.65],
    [-6.7, 6.5, 1.37],
    [-6.1, 8.8, 0.86],
    [-5.5, 10, 0.48],
    [-6.7, 13.2, 0.66],
    [-7.9, 15.1, 1.04],
    [4.6, -17.5, 0.55],
    [5.6, -11.7, 0.64],
    [6.65, -7.1, 0.98],
    [7.3, -3.2, 0.67],
    [7.9, -0.9, 1.27],
    [7.4, 2.45, 0.44],
    [6.4, 5.2, 1.12],
    [6.8, 7.5, 0.7],
    [7.8, 10.4, 0.55],
    [7.25, 12.7, 1.1],
    [8.4, 14.6, 0.49],
    [-1.4, -12.8, 0.27],
    [1.8, -5.8, 0.19],
    [-2.7, 2.1, 0.24],
    [0.7, 8.7, 0.33],
  ]
  const ochre = ['#b78553', '#a16c47', '#c79563']
  const violet = ['#897083', '#755b6f', '#a0818a']
  for (const [index, [x, z, size]] of scree.entries()) {
    const palette = x < 0 ? ochre : violet
    const stone = ovoid(palette[index % palette.length], [size, size * 0.8, size * 0.69], {
      at: [x, size * 0.45, z],
      angular: true,
    })
    stone.rotation.set(index * 0.29, index * 1.47, 0.12)
  }
  return root
}
