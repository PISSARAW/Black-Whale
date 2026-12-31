import * as THREE from 'three'
import { atlasKit } from '../atlasKit'

const ochres = ['#9b6956', '#bc836c', '#d2a183', '#aa7564', '#d7a47e', '#e4b892']
const rose = ['#886371', '#a2757c', '#ba908b', '#a27670', '#bf9581', '#d3ab96']
const outline = [1, 0.88, 1.05, 0.95, 1.02, 0.86, 1.04, 0.92, 0.98, 1.01, 0.9]
const tiers = [
  [0, 1],
  [0.12, 0.98],
  [0.28, 0.81],
  [0.43, 0.84],
  [0.49, 0.76],
  [0.67, 0.73],
  [0.78, 0.61],
  [0.95, 0.59],
  [1, 0.54],
] as const

const rockMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98 })

function escarpment({
  x,
  z,
  width,
  depth,
  height,
  bearing,
  shaded = false,
}: {
  x: number
  z: number
  width: number
  depth: number
  height: number
  bearing: number
  shaded?: boolean
}) {
  const positions: number[] = []
  const colors: number[] = []
  const size = outline.length
  const palette = (shaded ? rose : ochres).map((tone) => new THREE.Color(tone))
  const rings = tiers.map(([rise, shoulder], tier) =>
    outline.map((jag, face) => {
      const bearingAt = bearing + (face * 2 * Math.PI) / size
      const shift = Math.sin(face * 2.9 + tier * 0.51)
      return new THREE.Vector3(
        x + Math.cos(bearingAt) * width * shoulder * jag + shift * width * 0.045,
        rise * height + (tier === 0 ? 0 : shift * height * 0.027),
        z + Math.sin(bearingAt) * depth * shoulder * jag + shift * depth * 0.08,
      )
    }),
  )

  function face({
    a,
    b,
    c,
    color,
  }: {
    a: THREE.Vector3
    b: THREE.Vector3
    c: THREE.Vector3
    color: THREE.Color
  }) {
    positions.push(...a, ...b, ...c)
    for (let index = 0; index < 3; index++) colors.push(color.r, color.g, color.b)
  }

  for (let layer = 0; layer < rings.length - 1; layer++) {
    const lower = rings[layer]
    const upper = rings[layer + 1]
    for (let index = 0; index < size; index++) {
      const next = (index + 1) % size
      const band = palette[layer % palette.length]
      const tone = band.clone().multiplyScalar(0.87 + ((index * 7) % 9) * 0.028)
      face({ a: lower[index], b: upper[index], c: lower[next], color: tone })
      face({ a: lower[next], b: upper[index], c: upper[next], color: tone })
    }
  }

  const top = rings[rings.length - 1]
  for (let index = 0; index < size; index++) {
    face({
      a: new THREE.Vector3(x, height, z),
      b: top[(index + 1) % size],
      c: top[index],
      color: palette[5],
    })
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, rockMaterial)
}

function sandyFloor() {
  const edge = [
    [-26, -11],
    [-24, -23],
    [-10, -27],
    [10, -27],
    [25, -19],
    [28, 2],
    [24, 21],
    [13, 26],
    [-6, 25],
    [-19, 23],
    [-27, 11],
  ]
  const rim = new THREE.Shape(edge.map(([x, z]) => new THREE.Vector2(x, -z)))
  const geometry = new THREE.ExtrudeGeometry(rim, { depth: 0.8, bevelEnabled: false })
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, -0.8, 0)
  return new THREE.Mesh(geometry, [
    new THREE.MeshStandardMaterial({ color: '#b89273', roughness: 1 }),
    new THREE.MeshStandardMaterial({ color: '#745145', roughness: 1 }),
  ])
}

export function build(onTerrain = false): THREE.Group {
  const { root, ovoid, tree } = atlasKit()
  root.name = 'Zone rocheuse entre Antokiba et Masadora'
  if (!onTerrain) root.add(sandyFloor())
  root.add(
    // The local arrangement interprets the montage from the lookout to the ravines.
    escarpment({ x: 14, z: 17, width: 9.5, depth: 6, height: 7.7, bearing: 0.1 }),
    escarpment({ x: -12, z: 4, width: 6.2, depth: 6, height: 10.1, bearing: 0.4 }),
    escarpment({ x: -21, z: -6, width: 5, depth: 10, height: 9.4, bearing: 0.2, shaded: true }),
    escarpment({ x: -14, z: -15, width: 11, depth: 6.4, height: 13.9, bearing: 0.3, shaded: true }),
    escarpment({ x: -4, z: -19, width: 8.7, depth: 6.7, height: 14.8, bearing: 0.1, shaded: true }),
    escarpment({ x: 7, z: -18, width: 8.6, depth: 7.8, height: 12.3, bearing: 0.2 }),
    escarpment({ x: 18, z: -12, width: 7.8, depth: 9.2, height: 11.5, bearing: 0.3 }),
    escarpment({ x: 19, z: -3, width: 5, depth: 5.2, height: 7.8, bearing: 0.1 }),
    escarpment({ x: 9.2, z: 0.5, width: 3, depth: 3, height: 7.8, bearing: 0.2 }),
    escarpment({ x: 5.1, z: -6, width: 2.4, depth: 3, height: 6.5, bearing: 0.3, shaded: true }),
    escarpment({ x: -3.2, z: -8, width: 2.3, depth: 2.1, height: 4.2, bearing: 0.1, shaded: true }),
  )

  // The earth, stones and vegetation follow the walls, leaving a clear canyon floor.
  const scree = [
    [-14, 11],
    [-10, 9],
    [-19, -4],
    [-17, -11],
    [-8, -14],
    [0, -14],
    [6, -12],
    [14, -7],
    [14, 3],
    [10, 12],
  ]
  for (const [index, [x, z]] of scree.entries()) {
    for (let stone = 0; stone < 6; stone++) {
      const angle = (index * 3 + stone * 7) * 1.73
      const size = 0.17 + ((index * 3 + stone * 5) % 8) * 0.12
      const distance = 0.9 + stone * 0.38
      ovoid(ochres[(index + stone) % ochres.length], [size, size * 0.49, size * 0.76], {
        at: [x + Math.cos(angle) * distance, size * 0.23, z + Math.sin(angle) * distance],
        angular: true,
      }).rotation.y = angle
    }
  }

  for (const [x, z, size] of [
    [-18, 13, 0.7],
    [-8, 15, 0.4],
    [6, 8, 0.5],
    [23, 6, 0.9],
    [6, -12, 0.6],
  ]) {
    ovoid('#777553', [size, size * 0.42, size * 0.8], { at: [x, size * 0.24, z], angular: true })
  }
  tree([13, 6.8, 17], 2.7, '#646d4a')
  tree([15.3, 6.5, 18.3], 3.8, '#5c6746')
  tree([17, 6.1, 16.8], 2.4, '#69724c')

  return root
}
