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

function escarpment(
  x: number,
  z: number,
  width: number,
  depth: number,
  height: number,
  bearing: number,
  shaded = false,
) {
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

  function face(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: THREE.Color) {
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
      face(lower[index], upper[index], lower[next], tone)
      face(lower[next], upper[index], upper[next], tone)
    }
  }

  const top = rings[rings.length - 1]
  for (let index = 0; index < size; index++) {
    face(new THREE.Vector3(x, height, z), top[(index + 1) % size], top[index], palette[5])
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
    escarpment(14, 17, 9.5, 6, 7.7, 0.1),
    escarpment(-12, 4, 6.2, 6, 10.1, 0.4),
    escarpment(-21, -6, 5, 10, 9.4, 0.2, true),
    escarpment(-14, -15, 11, 6.4, 13.9, 0.3, true),
    escarpment(-4, -19, 8.7, 6.7, 14.8, 0.1, true),
    escarpment(7, -18, 8.6, 7.8, 12.3, 0.2),
    escarpment(18, -12, 7.8, 9.2, 11.5, 0.3),
    escarpment(19, -3, 5, 5.2, 7.8, 0.1),
    escarpment(9.2, 0.5, 3, 3, 7.8, 0.2),
    escarpment(5.1, -6, 2.4, 3, 6.5, 0.3, true),
    escarpment(-3.2, -8, 2.3, 2.1, 4.2, 0.1, true),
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
      ovoid(
        ochres[(index + stone) % ochres.length],
        [size, size * 0.49, size * 0.76],
        [x + Math.cos(angle) * distance, size * 0.23, z + Math.sin(angle) * distance],
        true,
      ).rotation.y = angle
    }
  }

  for (const [x, z, size] of [
    [-18, 13, 0.7],
    [-8, 15, 0.4],
    [6, 8, 0.5],
    [23, 6, 0.9],
    [6, -12, 0.6],
  ]) {
    ovoid('#777553', [size, size * 0.42, size * 0.8], [x, size * 0.24, z], true)
  }
  tree([13, 6.8, 17], 2.7, '#646d4a')
  tree([15.3, 6.5, 18.3], 3.8, '#5c6746')
  tree([17, 6.1, 16.8], 2.4, '#69724c')

  return root
}
