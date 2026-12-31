import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Point = [x: number, y: number, z: number]
type Outline = [x: number, z: number][]
type Facet = [a: Point, b: Point, c: Point, color: string]
type ArchRing = { center: Point; width: number; height: number; opening: number }

const base: Outline = [
  [-7.8, 3.9],
  [-7.5, 5.2],
  [-5.2, 5.65],
  [-2.4, 5.22],
  [-0.9, 3.47],
  [2.4, 3.19],
  [5.78, 2.37],
  [7, 0.74],
  [6.9, -2.78],
  [5.4, -4.74],
  [1.32, -5.36],
  [-3.1, -4.68],
  [-6.87, -3.76],
  [-7.95, -0.75],
]

const chamber: Outline = [
  [-2.94, -1.32],
  [-2.84, 0.27],
  [-1.45, 1.65],
  [0.18, 2.53],
  [2.4, 2.58],
  [4.79, 1.92],
  [6.33, 0.64],
  [6.17, -2.22],
  [4.69, -4.25],
  [1.55, -4.85],
  [-1.04, -4.49],
  [-2.56, -3.71],
  [-3.24, -2.9],
]

const rings: ArchRing[] = [
  { center: [-4.55, 0.77, 1.29], width: 1.09, height: 1.68, opening: 0 },
  { center: [-4.34, 0.51, 0.53], width: 0.96, height: 1.55, opening: 0 },
  { center: [-3.96, 0.27, -0.23], width: 0.9, height: 1.58, opening: 0 },
  { center: [-3.45, 0.12, -0.98], width: 1.01, height: 1.7, opening: 1.08 },
  { center: [-2.65, 0.04, -1.82], width: 1.27, height: 1.83, opening: 1.82 },
]

const profile = [0, 0.37, 0.78, 1.23, 1.59, 2.1, 2.58, Math.PI]
const distantRock = ['#59463b', '#725949', '#6a5142', '#886d58', '#59453b']
const tunnelRock = ['#404845', '#50514a', '#5a5a50', '#494c46']
const tunnelShade = ['#222b2a', '#303531', '#3b3b32', '#2b302a']

function shelf(outline: Outline, depth: number) {
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, z)))
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }).rotateX(Math.PI / 2)
}

function rockGeometry(facets: Facet[]) {
  const vertices: number[] = []
  const colors: number[] = []
  for (const [a, b, c, tint] of facets) {
    vertices.push(...a, ...b, ...c)
    const color = new THREE.Color(tint)
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

function archPoint(ring: ArchRing, index: number, thickness: number): Point {
  const [x, y, z] = ring.center
  const angle = THREE.MathUtils.lerp(ring.opening, Math.PI, profile[index] / Math.PI)
  const roughness = [0, 0.09, -0.12, 0.05, 0.03, -0.11, 0.07, 0][index]
  return [
    x + Math.cos(angle) * (ring.width + thickness + roughness),
    y + Math.sin(angle) * (ring.height + thickness * 0.92 + roughness),
    z + roughness * 0.6,
  ]
}

function archGeometry() {
  const facets: Facet[] = []
  const inner = rings.map((ring) => profile.map((_, i) => archPoint(ring, i, 0)))
  const outer = rings.map((ring) => profile.map((_, i) => archPoint(ring, i, 0.62)))
  for (let row = 0; row < rings.length - 1; row++) {
    for (let i = 0; i < profile.length - 1; i++) {
      const shade = tunnelShade[(row * 3 + i) % tunnelShade.length]
      const stone = tunnelRock[(row + i) % tunnelRock.length]
      facets.push(
        [inner[row][i], inner[row][i + 1], inner[row + 1][i], shade],
        [inner[row][i + 1], inner[row + 1][i + 1], inner[row + 1][i], shade],
        [outer[row][i], outer[row + 1][i], outer[row][i + 1], stone],
        [outer[row][i + 1], outer[row + 1][i], outer[row + 1][i + 1], stone],
      )
    }
    facets.push(
      [inner[row][0], inner[row + 1][0], outer[row][0], '#57524a'],
      [outer[row][0], inner[row + 1][0], outer[row + 1][0], '#645c51'],
    )
  }
  const end = rings.length - 1
  for (let i = 0; i < profile.length - 1; i++) {
    facets.push(
      [inner[0][i], outer[0][i], inner[0][i + 1], tunnelRock[(i + 1) % tunnelRock.length]],
      [outer[0][i], outer[0][i + 1], inner[0][i + 1], tunnelRock[i % tunnelRock.length]],
      [inner[end][i], inner[end][i + 1], outer[end][i], '#625246'],
      [outer[end][i], inner[end][i + 1], outer[end][i + 1], '#796553'],
    )
  }
  return rockGeometry(facets)
}

function fracture([a, b, c]: Facet, variation: number): Facet[] {
  const origin = new THREE.Vector3(...a)
  const across = new THREE.Vector3(...b).sub(origin)
  const up = new THREE.Vector3(...c).sub(origin)
  const offset = across.clone().cross(up).normalize().multiplyScalar(0.008)
  const route = [
    [0.26 + variation, 0.62],
    [0.33 + variation, 0.45],
    [0.26 + variation, 0.36],
    [0.43 + variation, 0.13],
  ]
  const points = route.map(([u, v]) => {
    const point = origin.clone().addScaledVector(across, u).addScaledVector(up, v).add(offset)
    return [point.toArray(), point.addScaledVector(across, 0.013).toArray()] as [Point, Point]
  })
  return points.slice(1).flatMap(([left, right], i): Facet[] => {
    const [lastLeft, lastRight] = points[i]
    return [
      [lastLeft, left, right, '#4d3e35'],
      [lastLeft, right, lastRight, '#5e493d'],
    ]
  })
}

function wallGeometry() {
  // The farther half of the vaulted chamber remains above the exposed floor.
  const posts = [
    { foot: [-3.13, 0.03, -2.77], shoulder: [-3.07, 1.13, -3.08], crest: [-2.7, 1.94, -2.99] },
    { foot: [-2.54, 0.02, -3.81], shoulder: [-2.76, 2.2, -4.16], crest: [-2.19, 3.24, -3.52] },
    { foot: [-1.1, 0.04, -4.48], shoulder: [-1.24, 2.58, -4.73], crest: [-0.85, 3.48, -3.94] },
    { foot: [0.54, 0.03, -4.66], shoulder: [0.37, 2.88, -4.99], crest: [0.29, 3.64, -3.89] },
    { foot: [1.94, 0.02, -4.75], shoulder: [2.2, 2.51, -5.07], crest: [2.02, 3.86, -4.08] },
    { foot: [3.49, 0.04, -4.51], shoulder: [3.65, 2.54, -4.93], crest: [3.46, 3.32, -4.18] },
    { foot: [4.81, 0.05, -4.16], shoulder: [5.12, 1.83, -4.49], crest: [4.68, 2.92, -3.91] },
    { foot: [5.84, 0.03, -2.93], shoulder: [6.26, 1.58, -3.29], crest: [5.9, 1.95, -2.94] },
    { foot: [6.16, 0.02, -1.8], shoulder: [6.43, 0.78, -2], crest: [6.33, 1.01, -1.77] },
    { foot: [6.15, 0.03, -0.72], shoulder: [6.43, 0.33, -0.76], crest: [6.34, 0.45, -0.71] },
  ] satisfies { foot: Point; shoulder: Point; crest: Point }[]
  const facets: Facet[] = []
  for (let i = 0; i < posts.length - 1; i++) {
    const a = posts[i]
    const b = posts[i + 1]
    const backing = ([x, , z]: Point): Point => [x * 1.04, -0.26, z - 0.48]
    const face: Facet = [a.foot, b.foot, a.shoulder, distantRock[i % distantRock.length]]
    facets.push(
      face,
      [a.shoulder, b.foot, b.shoulder, distantRock[(i + 2) % distantRock.length]],
      [a.shoulder, b.shoulder, a.crest, distantRock[(i + 3) % distantRock.length]],
      [a.crest, b.shoulder, b.crest, distantRock[(i + 1) % distantRock.length]],
      [a.crest, b.crest, backing(a.foot), '#554b44'],
      [b.crest, backing(b.foot), backing(a.foot), '#61564b'],
    )
    if (i > 0 && i < 7) facets.push(...fracture(face, (i % 3) * 0.038))
  }
  for (const edge of [posts[0], posts[posts.length - 1]]) {
    const [x, , z] = edge.foot
    const back: Point = [x * 1.04, -0.26, z - 0.48]
    facets.push(
      [edge.foot, edge.shoulder, back, '#675749'],
      [edge.shoulder, edge.crest, back, '#756554'],
    )
  }
  return rockGeometry(facets)
}

// The section connects separate shots of the wooded threshold and gathering room.
// It uses a short descending route whose length and direction are interpretive.
export function build(): THREE.Group {
  const { root, mesh, tube, ovoid } = atlasKit()
  root.name = 'Repaire souterrain de l’alliance de Nickes'

  let seed = 14213
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  mesh('base', () => shelf(base, 0.78), { color: '#46443a', at: [0, -0.26, 0] })
  mesh('salle', () => shelf(chamber, 0.28), { color: '#887754', at: [0, 0.03, 0] })
  const stage: Outline = [
    [-0.55, -3.44],
    [-0.2, -2.47],
    [0.65, -1.76],
    [1.84, -1.48],
    [3.04, -1.57],
    [4.17, -2.08],
    [4.69, -2.95],
    [4.13, -3.93],
    [2.63, -4.37],
    [0.96, -4.32],
  ]
  mesh('pied-du-gradin', () => shelf(stage, 0.29), { color: '#796648', at: [0, 0.24, 0] })
  const ledge = stage.map(([x, z]): [number, number] => [
    1.8 + (x - 1.8) * 0.9,
    -3 + (z + 3) * 0.84,
  ])
  mesh('gradin', () => shelf(ledge, 0.24), { color: '#9e8059', at: [0, 0.45, 0] })

  const woods: Outline = [
    [-7.76, 3.9],
    [-7.4, 5.09],
    [-6.37, 5.38],
    [-5.53, 4.47],
    [-5.61, 3.25],
    [-5.78, 2.02],
    [-5.39, 0.56],
    [-4.92, -0.56],
    [-3.18, -2.4],
    [-3.92, -3.89],
    [-6.59, -3.63],
    [-7.74, -1.52],
  ]
  mesh('Bois', () => shelf(woods, 1.98), { color: '#4a5a49', at: [0, 1.72, 0] })
  const shoulder: Outline = [
    [-3.5, 1.39],
    [-3.18, 2.6],
    [-3.31, 4.07],
    [-2.39, 4.73],
    [-1.35, 3.53],
    [-1.34, 1.91],
    [-1.81, 0.47],
    [-2.88, -0.13],
  ]
  mesh('talus', () => shelf(shoulder, 1.16), { color: '#424e42', at: [0, 0.91, 0] })

  const approach = [
    { x: -4.87, z: 4.86, y: 1.55, width: 1.37, halfDepth: 0.59 },
    { x: -4.71, z: 3.87, y: 1.29, width: 1.2, halfDepth: 0.61 },
    { x: -4.7, z: 2.83, y: 1.04, width: 1.14, halfDepth: 0.63 },
    { x: -4.55, z: 1.87, y: 0.78, width: 1.16, halfDepth: 0.54 },
    ...rings.map(({ center: [x, y, z], width }) => ({ x, y, z, width, halfDepth: 0.52 })),
  ]
  for (const [{ x, y, z, width, halfDepth }, index] of approach.map(
    (step, i) => [step, i] as const,
  )) {
    const tread: Outline = [
      [-width, halfDepth * 0.81],
      [-width * 0.24, halfDepth],
      [width * 0.58, halfDepth * 0.87],
      [width, halfDepth * 0.59],
      [width * 1.05, -halfDepth],
      [-width * 0.8, -halfDepth],
    ]
    const stone = ['#747665', '#60685e', '#68746a', '#575e55', '#484b3e', '#3d4136']
    mesh(`palier-${index}`, () => shelf(tread, y + 0.27), {
      color: stone[Math.min(index, 5)],
      at: [x, y, z],
    })
  }

  const facetedStone = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.97,
    side: THREE.DoubleSide,
  })
  const tunnel = new THREE.Mesh(archGeometry(), facetedStone)
  tunnel.name = 'Conduit voûté'
  const wall = new THREE.Mesh(wallGeometry(), facetedStone)
  wall.name = 'Voûte de la salle en coupe'
  root.add(tunnel, wall)

  const entranceBoulders = [
    [-6.24, 0.79, 1.56, 1, 1.32, 0.74],
    [-5.92, 1.73, 1.14, 0.87, 0.75, 0.75],
    [-3.14, 0.8, 1.41, 0.71, 0.97, 0.72],
    [-3.39, 1.53, 0.85, 0.8, 0.77, 0.65],
    [-4.87, 2.49, 0.68, 1.67, 0.53, 0.82],
    [-3.58, 2.38, 0.48, 0.82, 0.52, 0.7],
    [-6.37, 1.83, 2.87, 0.76, 0.48, 1.02],
    [-3.19, 0.96, 3.24, 0.55, 0.4, 0.74],
    [-5.76, 1.79, 3.65, 0.55, 0.39, 0.59],
  ]
  for (const [x, y, z, sx, sy, sz] of entranceBoulders) {
    const color = tunnelRock[Math.floor(random() * tunnelRock.length)]
    ovoid(color, [sx, sy, sz], { at: [x, y, z], angular: true }).rotation.set(
      random() * 0.6,
      random() * Math.PI,
      random() * 0.5,
    )
  }

  const trees = [
    [-7.12, 4.24, 2.86],
    [-6.45, 3.38, 2.56],
    [-7.3, 1.99, 3.17],
    [-6.59, 0.77, 3.48],
    [-7.01, -0.52, 3.87],
    [-6.08, -1.02, 2.83],
    [-7.03, -2.12, 3.56],
    [-6.15, -2.74, 3.72],
    [-4.94, -2.94, 2.96],
    [-5.38, -1.62, 3.24],
  ]
  const leaves = ['#35574f', '#3d6255', '#496c57', '#34524a']
  for (const [index, [x, z, height]] of trees.entries()) {
    const y = 1.72
    const bark = '#41433a'
    const lean = (random() - 0.5) * 0.15
    tube({
      color: bark,
      top: 0.052,
      bottom: 0.106,
      height,
      at: [x, y + height * 0.48, z],
      sides: 7,
    }).rotation.z = lean
    const crown = leaves[index % leaves.length]
    ovoid(crown, [0.84, 0.57, 0.72], {
      at: [x - height * lean * 0.5, y + height, z],
      angular: true,
    })
    ovoid(crown, [0.49, 0.43, 0.66], { at: [x + 0.55, y + height * 0.92, z - 0.28], angular: true })
    ovoid('#465b45', [0.36, 0.13, 0.25], { at: [x + 0.14, y + 0.04, z + 0.12], angular: true })
  }
  for (const [x, z, y, spread] of [
    [-6.98, 3.2, 1.72, 0.67],
    [-6.97, 1.28, 1.72, 0.61],
    [-6.6, -1.92, 1.72, 0.75],
    [-5.38, -2.17, 1.72, 0.55],
    [-2.65, 3.61, 0.91, 0.52],
    [-2.07, 2.07, 0.91, 0.43],
  ]) {
    for (let blade = 0; blade < 7; blade++) {
      const height = 0.17 + random() * 0.32
      tube({
        color: leaves[blade % leaves.length],
        top: 0,
        bottom: 0.04,
        height,
        at: [
          x + (random() - 0.5) * spread * 2,
          y + height * 0.36,
          z + (random() - 0.5) * spread * 2,
        ],
        sides: 3,
      }).rotation.z = (random() - 0.5) * 0.57
    }
  }

  // Keep the gathering area open and concentrate scree at the sidewalls and cut edge.
  for (const [x, z, y, spread] of [
    [-1.74, -3.5, 0.03, 0.53],
    [4.68, -3.5, 0.1, 0.38],
    [5.71, -2.15, 0.03, 0.44],
    [5.51, 0.68, 0.03, 0.52],
    [3.95, 1.8, 0.03, 0.49],
    [-0.73, 1.48, 0.03, 0.46],
  ]) {
    for (let i = 0; i < 5; i++) {
      const radius = 0.09 + random() * 0.25
      const color = distantRock[Math.floor(random() * distantRock.length)]
      ovoid(color, [radius * 1.39, radius * 0.43, radius], {
        at: [
          x + (random() - 0.5) * spread * 2,
          y + radius * 0.33,
          z + (random() - 0.5) * spread * 2,
        ],
        angular: true,
      }).rotation.y = random() * Math.PI
    }
  }

  const lampX = 3.96
  const lampZ = -2.75
  tube({
    color: '#594537',
    top: 0.036,
    bottom: 0.064,
    height: 0.86,
    at: [lampX, 0.88, lampZ],
    sides: 6,
  })
  tube({
    color: '#66503d',
    top: 0.072,
    bottom: 0.24,
    height: 0.15,
    at: [lampX, 1.4, lampZ],
    sides: 10,
  })
  const glass = ovoid('#ffdd91', [0.168, 0.057, 0.168], { at: [lampX, 1.3, lampZ] })
  glass.material.emissive.set('#ff9c36')
  glass.material.emissiveIntensity = 0.45
  return root
}
