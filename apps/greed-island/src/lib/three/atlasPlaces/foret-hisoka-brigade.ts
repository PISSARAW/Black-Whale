import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const oakX = -2.9
const oakZ = -2.5
const halfWidth = 12.5
const front = 10
const back = -13
const underside = -1.65

const clearing = new THREE.Color('#a6a362')
const woodland = new THREE.Color('#4c6043')
const valley = new THREE.Color('#627e65')
const earth = new THREE.Color('#85634a')

function pathX(z: number) {
  return 0.6 + Math.sin(z * 0.24) * 2.45
}

function clearingMask(x: number, z: number) {
  return Math.exp(-((x - 3.2) ** 2 / 21 + (z - 5.9) ** 2 / 10))
}

function pathMask(x: number, z: number) {
  return (
    (1 - THREE.MathUtils.smoothstep(Math.abs(pathX(z) - x), 0.52, 1.65)) *
    THREE.MathUtils.smoothstep(z, -5, -2.8)
  )
}

function oakMask(x: number, z: number) {
  return Math.exp(-((x - oakX) ** 2 / 11 + (z - oakZ) ** 2 / 5.8))
}

function ground(x: number, z: number) {
  const lowerValley = (1 - THREE.MathUtils.smoothstep(z, -7.5, -3)) * 1.7
  const banks = 1 - Math.max(clearingMask(x, z), pathMask(x, z))
  return (
    0.58 -
    lowerValley +
    oakMask(x, z) * 1.12 +
    banks * (0.25 + 0.16 * Math.sin(x * 1.24 + z * 0.88)) +
    0.08 * Math.cos(x * 1.82 - z * 1.37)
  )
}

function addTerrain({ root }: Kit) {
  const columns = 52
  const rows = 49
  const positions: number[] = []
  const colors: number[] = []
  const triangles: number[] = []
  const color = new THREE.Color()

  for (let row = 0; row <= rows; row++) {
    const z = THREE.MathUtils.lerp(front, back, row / rows)
    const inset = Math.max(0, 1.55 - Math.min(front - z, z - back))
    for (let column = 0; column <= columns; column++) {
      const x = THREE.MathUtils.lerp(-halfWidth + inset, halfWidth - inset, column / columns)
      positions.push(x, ground(x, z), z)
      const open = Math.max(clearingMask(x, z), pathMask(x, z) * 0.8)
      const mottling = Math.sin(x * 2.8 + z) * Math.cos(z * 2.1 - x * 1.4)
      color
        .copy(woodland)
        .lerp(clearing, THREE.MathUtils.smoothstep(open + mottling * 0.15, 0.07, 0.75))
        .lerp(earth, oakMask(x, z) * 0.88)
        .lerp(valley, 1 - THREE.MathUtils.smoothstep(z, -9, -5.3))
        .multiplyScalar(0.95 + mottling * 0.07)
        .toArray(colors, colors.length)
      if (row === rows || column === columns) continue
      const a = row * (columns + 1) + column
      const b = a + columns + 1
      triangles.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }

  const perimeter = [
    ...Array.from({ length: columns }, (_, index) => index),
    ...Array.from({ length: rows }, (_, index) => index * (columns + 1) + columns),
    ...Array.from({ length: columns }, (_, index) => rows * (columns + 1) + columns - index),
    ...Array.from({ length: rows }, (_, index) => (rows - index) * (columns + 1)),
  ]
  const sides: number[] = []
  for (let index = 0; index < perimeter.length; index++) {
    const a = perimeter[index] * 3
    const b = perimeter[(index + 1) % perimeter.length] * 3
    const first = positions.slice(a, a + 3)
    const second = positions.slice(b, b + 3)
    const firstBottom = [first[0], underside, first[2]]
    const secondBottom = [second[0], underside, second[2]]
    sides.push(
      ...first,
      ...firstBottom,
      ...second,
      ...second,
      ...firstBottom,
      ...secondBottom,
      ...firstBottom,
      0,
      underside,
      0,
      ...secondBottom,
    )
  }

  const surface = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(triangles)
  const cut = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(sides, 3),
  )
  surface.computeVertexNormals()
  cut.computeVertexNormals()
  root.add(
    new THREE.Mesh(surface, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })),
    new THREE.Mesh(cut, new THREE.MeshStandardMaterial({ color: '#584b3d', roughness: 1 })),
  )
}

function addOak(kit: Kit) {
  const { mesh, ovoid } = kit
  const bark = '#503c32'
  const exposedBark = '#624632'
  const oakY = ground(oakX, oakZ)
  const atOak = ([x, y, z]: Point): Point => [x + oakX, y + oakY, z + oakZ]

  function wood({
    name,
    tint,
    points,
    from,
    to,
  }: {
    name: string
    tint: string
    points: readonly Point[]
    from: number
    to: number
  }) {
    const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)))
    mesh(
      name,
      () => {
        const lengthSegments = 14
        const radialSegments = 8
        const geometry = new THREE.TubeGeometry(curve, lengthSegments, 1, radialSegments)
        const positions = geometry.attributes.position
        const vertex = new THREE.Vector3()
        for (let ring = 0; ring <= lengthSegments; ring++) {
          const progress = ring / lengthSegments
          const center = curve.getPointAt(progress)
          const radius = THREE.MathUtils.lerp(from, to, progress ** 0.72)
          for (let corner = 0; corner <= radialSegments; corner++) {
            const index = ring * (radialSegments + 1) + corner
            vertex
              .fromBufferAttribute(positions, index)
              .sub(center)
              .multiplyScalar(radius)
              .add(center)
            positions.setXYZ(index, vertex.x, vertex.y, vertex.z)
          }
        }
        geometry.computeVertexNormals()
        return geometry
      },
      { color: tint, at: [0, 0, 0] },
    )
  }

  const boughs: readonly [string, string, readonly Point[], number, number][] = [
    [
      'oak-trunk',
      bark,
      [
        [0, -0.3, 0],
        [0.07, 1.8, 0],
        [-0.16, 5.2, -0.36],
        [0.28, 8.5, -0.47],
      ],
      1.32,
      0.31,
    ],
    [
      'oak-branch-left',
      bark,
      [
        [-0.2, 4.3, 0],
        [-1.6, 5.7, -0.11],
        [-3.35, 7.15, -0.82],
      ],
      0.65,
      0.09,
    ],
    [
      'oak-branch-right',
      bark,
      [
        [-0.02, 5.3, -0.2],
        [1.32, 6.15, 0.52],
        [3.15, 7.25, 0.9],
      ],
      0.62,
      0.09,
    ],
    [
      'oak-branch-back',
      bark,
      [
        [0.08, 5.7, -0.2],
        [0.48, 6.9, -1.56],
        [0.38, 7.68, -3.1],
      ],
      0.48,
      0.07,
    ],
    [
      'oak-bark-fold',
      exposedBark,
      [
        [0.48, 0, 0.91],
        [0.49, 1.45, 0.83],
        [0.76, 3.1, 0.03],
      ],
      0.26,
      0.05,
    ],
  ]
  boughs.forEach(([name, tint, points, from, to]) =>
    wood({ name, tint, points: points.map(atOak), from, to }),
  )

  const roots = [
    [2.67, 1.32, 0.62],
    [1.06, 3.25, 0.53],
    [-1.51, 2.55, 0.47],
    [-2.83, -0.61, 0.51],
    [-0.6, -2.7, 0.59],
    [1.83, -1.84, 0.46],
  ]
  roots.forEach(([x, z, radius], index) => {
    const middleX = oakX + x * 0.42 - z * 0.075
    const middleZ = oakZ + z * 0.42 + x * 0.075
    const nearX = oakX + x * 0.73
    const nearZ = oakZ + z * 0.73
    wood({
      name: `oak-root-${index}`,
      tint: index % 2 ? bark : exposedBark,
      points: [
        [oakX + x * 0.12, oakY + 1.12, oakZ + z * 0.12],
        [middleX, ground(middleX, middleZ) + radius * 0.5, middleZ],
        [nearX, ground(nearX, nearZ) + radius * 0.22, nearZ],
        [oakX + x, ground(oakX + x, oakZ + z) - 0.025, oakZ + z],
      ],
      from: radius,
      to: 0.035,
    })
  })

  const crown: readonly [Point, Point, string][] = [
    [[-3.15, 7.17, -0.67], [2.1, 1.06, 1.72], '#395542'],
    [[3.02, 7.38, 0.69], [2.12, 0.96, 1.76], '#537147'],
    [[0.28, 7.88, -2.75], [2.12, 1.02, 1.89], '#405d47'],
    [[-1.42, 8.22, 0.23], [2.06, 1.2, 1.83], '#466445'],
    [[1.14, 8.59, -0.64], [2.03, 1.29, 1.88], '#57764b'],
    [[2.34, 8.26, 0.76], [1.82, 0.91, 1.49], '#6b814e'],
    [[-0.47, 9.15, -1.01], [1.77, 0.89, 1.6], '#5d784b'],
  ]
  crown.forEach(([point, size, tint], index) => {
    ovoid(tint, size, { at: atOak(point), angular: true }).rotation.y = index * 0.71
  })
}

function addWoodland({ tube, ovoid }: Kit) {
  const trees = [
    [-10.3, 8.2, 5.2],
    [-8, 5.8, 6.1],
    [-10.7, 2.7, 6.3],
    [-6.4, 3.35, 5.9],
    [-4.3, 6.9, 4.7],
    [-8.7, -0.9, 6.45],
    [-11.1, -3.4, 5.4],
    [-7.1, -4.7, 5.65],
    [-8.8, -7.9, 4.1],
    [-5.8, -7.2, 4.8],
    [-9.9, -9.3, 4.3],
    [-4.5, -10.2, 3.6],
    [-3.4, 3.5, 6.2],
    [-4.55, 0.75, 5.55],
    [3.74, 2.3, 3.85],
    [1.03, -0.55, 5.3],
    [3.19, -2.12, 4.4],
    [6.9, -0.75, 4.1],
    [9.44, 1.15, 4.6],
    [10.96, -2.1, 4.35],
    [10.9, 5.15, 3.3],
    [8.64, -3.68, 3.6],
  ]
  const foliage = ['#344b40', '#415e49', '#50684b', '#60784f']
  trees.forEach(([x, z, height], index) => {
    const y = ground(x, z)
    const width = index % 3 === 0 ? 0.34 : 0.26
    const bark = index % 3 === 0 ? '#58483a' : '#4b4c3f'
    const trunk = tube({
      color: bark,
      top: width * 0.55,
      bottom: width,
      height,
      at: [x, y + height * 0.48, z],
      sides: 8,
    })
    trunk.rotation.z = Math.sin(index * 2.6) * 0.07
    ovoid(bark, [width * 1.6, width * 0.62, width * 1.4], { at: [x, y + 0.08, z], angular: true })
    const crown = foliage[index % foliage.length]
    ovoid(crown, [height * 0.32, height * 0.21, height * 0.31], {
      at: [x, y + height * 0.92, z],
      angular: true,
    })
    ovoid(crown, [height * 0.25, height * 0.16, height * 0.23], {
      at: [x + 0.65 * Math.cos(index), y + height * 1.01, z + 0.61 * Math.sin(index)],
      angular: true,
    }).rotation.y = index * 0.81
  })
}

function addValley({ mesh, ovoid }: Kit) {
  // The 2011 countershot presents successive bands of blue ridges above lighter canopy.
  const ridges = [
    [1.7, -11.75, 4.2, 2.75, '#658197'],
    [5.5, -11.8, 3.9, 3.3, '#708fa3'],
    [8.6, -11.6, 2.85, 2.7, '#7895a4'],
    [2.8, -9.93, 3.55, 1.95, '#567881'],
    [6.45, -9.55, 4.3, 2.25, '#587d83'],
    [9.5, -9.96, 2.7, 2.05, '#5d8185'],
  ] as const
  ridges.forEach(([x, z, width, height, tint], index) => {
    mesh(
      `valley-ridge-${index}`,
      () => {
        const positions: number[] = []
        const triangles: number[] = []
        const silhouette = [0, 0.31, 0.43, 0.7, 0.62, 1, 0.58, 0.46, 0.23, 0]
        silhouette.forEach((rise, point) => {
          const station = (2 * point) / (silhouette.length - 1) - 1
          const localX = station * width
          const crestZ = 0.29 * Math.sin(point * 1.23 + index)
          const depth = 1.29 - Math.abs(station) * 0.36
          positions.push(localX, 0, depth, localX, rise * height, crestZ, localX, 0, -depth * 0.81)
          if (point === silhouette.length - 1) return
          const a = point * 3
          triangles.push(a, a + 3, a + 1, a + 1, a + 3, a + 4)
          triangles.push(a + 1, a + 4, a + 2, a + 2, a + 4, a + 5)
        })
        const geometry = new THREE.BufferGeometry()
          .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
          .setIndex(triangles)
        geometry.computeVertexNormals()
        return geometry
      },
      { color: tint, at: [x, -1.33, z] },
    )
  })

  const foliage = ['#708c57', '#81975c', '#5b7b55', '#638061']
  for (let row = 0; row < 3; row++) {
    for (let index = 0; index < 11; index++) {
      const x = -0.05 + index * 1.11 + 0.35 * Math.sin(index * 3.3 + row)
      const z = -6.1 - row * 1.16 + 0.59 * Math.cos(index * 1.74 + row * 2.3)
      ovoid(
        foliage[(index + row * 3) % foliage.length],
        [0.98, 0.55 + 0.15 * Math.sin(index), 0.76],
        { at: [x, ground(x, z) + 0.46 + row * 0.13, z], angular: true },
      ).rotation.y = index * 0.4
    }
  }
}

function addUnderstory({ root, ovoid }: Kit) {
  const banks: readonly Point[] = [
    [-10, 8.45, 1.73],
    [-6.9, 4.25, 1.28],
    [-6.35, 0.7, 1.33],
    [-3.85, 1.66, 0.95],
    [-2.42, 4.45, 0.92],
    [3.32, 2.18, 1.12],
    [4, 0.86, 1.25],
    [2.42, -1.15, 1.26],
    [6.7, -0.15, 1.11],
    [8.0, 5.9, 1.3],
    [9.7, 7.7, 1.41],
    [10.2, 2.8, 1.1],
    [-6.6, -3.4, 1.16],
    [-7.8, -5.65, 1.2],
    [5.6, -3.09, 0.92],
  ]
  const leaves = ['#567041', '#69804c', '#4b633f']
  banks.forEach(([x, z, width], index) => {
    const y = ground(x, z)
    ovoid(leaves[index % leaves.length], [width, width * 0.39, width * 0.74], {
      at: [x, y + 0.12, z],
      angular: true,
    })
    ovoid(leaves[(index + 1) % leaves.length], [width * 0.66, width * 0.3, width * 0.68], {
      at: [x - 0.63, ground(x - 0.63, z + 0.27) + 0.09, z + 0.27],
      angular: true,
    })
  })

  let seed = 170
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }

  const blades: number[] = []
  const colors: number[] = []
  const shade = new THREE.Color()
  const tints = ['#798950', '#8e9958', '#627b47', '#a7aa65']
  for (let tuft = 0; tuft < 380; tuft++) {
    const x = -11.2 + random() * 22.4
    const z = -5.09 + random() * 14.55
    const openCenter = Math.max(pathMask(x, z), clearingMask(x, z))
    if (oakMask(x, z) > 0.7 || random() < openCenter * 0.82) continue
    const start = random() * Math.PI * 2
    const size = 0.1 + random() * 0.16 + (1 - openCenter) * 0.13
    for (let leaf = 0; leaf < 6; leaf++) {
      const angle = start + (leaf * Math.PI) / 3
      const dx = Math.cos(angle)
      const dz = Math.sin(angle)
      const px = x + dx * 0.073
      const pz = z + dz * 0.073
      const y = ground(px, pz) - 0.012
      const height = size * (0.52 + random() * 0.48)
      blades.push(
        px - dz * 0.043,
        y,
        pz + dx * 0.043,
        px + dz * 0.043,
        y,
        pz - dx * 0.043,
        px + dx * height * 0.64,
        y + height,
        pz + dz * height * 0.64,
      )
      shade.set(tints[(tuft + leaf) % tints.length])
      for (let corner = 0; corner < 3; corner++) shade.toArray(colors, colors.length)
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(blades, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }),
    ),
  )
}

// This cutaway places the arrival and the observation post together at atlas scale.
export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Forêt du rendez-vous d’Hisoka et de la Brigade'
  addTerrain(kit)
  addValley(kit)
  addWoodland(kit)
  addOak(kit)
  addUnderstory(kit)
  return kit.root
}
