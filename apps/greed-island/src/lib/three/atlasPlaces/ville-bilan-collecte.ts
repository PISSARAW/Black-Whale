import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [x: number, z: number]

interface Building {
  at: readonly [x: number, y: number, z: number]
  size: readonly [width: number, height: number, depth: number]
  wall: string
  roof: string
  roofHeight: number
  floors: number
  bays: number
}

const cream = '#e0cfac'
const beige = '#c9ac85'
const blueGrey = '#a6b0ad'
const terracotta = '#9b5142'
const brick = '#864a41'
const stone = '#b7a688'
const opening = '#434b4c'

function outline(points: readonly Point[]) {
  const shape = new THREE.Shape()
  shape.moveTo(points[0][0], -points[0][1])
  for (const [x, z] of points.slice(1)) shape.lineTo(x, -z)
  return shape.closePath()
}

function terrace(kit: Kit, spec: { points: readonly Point[]; bottom: number; top: number }) {
  const { points, bottom, top } = spec
  kit.mesh(
    `terrace-${top}`,
    () =>
      new THREE.ExtrudeGeometry(outline(points), {
        depth: top - bottom,
        bevelEnabled: false,
      }).rotateX(-Math.PI / 2),
    { color: '#756f55', at: [0, bottom, 0] },
  )
  kit.mesh(
    `terrace-top-${top}`,
    () => new THREE.ShapeGeometry(outline(points)).rotateX(-Math.PI / 2),
    { color: '#687156', at: [0, top + 0.008, 0] },
  )
}

function building(kit: Kit, spec: Building) {
  const { box, gable } = kit
  const {
    at: [x, y, z],
    size: [width, height, depth],
    wall,
    roof,
    roofHeight,
    floors,
    bays,
  } = spec
  const eaves = y + height
  box(wall, [width, height, depth], [x, y + height / 2, z])
  box(stone, [width + 0.15, 0.16, depth + 0.15], [x, y + 0.08, z])
  box('#c9b396', [width + 0.24, 0.11, depth + 0.24], [x, eaves - 0.08, z])
  gable(wall, [width, roofHeight, depth], [x, eaves, z])
  const halfSpan = width / 2 + 0.15
  const slope = roofHeight / (width / 2)
  const roofAngle = Math.atan(slope)
  for (const side of [-1, 1]) {
    const panel = box(
      roof,
      [Math.hypot(halfSpan, halfSpan * slope) + 0.045, 0.12, depth + 0.3],
      [x + (side * halfSpan) / 2, eaves + roofHeight - (halfSpan * slope) / 2 + 0.05, z],
    )
    panel.rotation.z = -side * roofAngle
  }
  for (let floor = 0; floor < floors; floor++) {
    const level = y + (height * (floor + 0.65)) / (floors + 0.12)
    for (let bay = 0; bay < bays; bay++) {
      const bayX = x + width * ((bay + 0.5) / bays - 0.5)
      box(opening, [0.26, 0.37, 0.04], [bayX, level, z + depth / 2])
      box(opening, [0.26, 0.37, 0.04], [bayX, level, z - depth / 2])
      box(stone, [0.34, 0.065, 0.11], [bayX, level - 0.19, z + depth / 2 + 0.015])
    }
    for (const side of [-1, 1]) {
      for (const offset of [-0.24, 0.24]) {
        box(opening, [0.04, 0.37, 0.26], [x + (width * side) / 2, level, z + depth * offset])
      }
    }
  }
}

function squareTower(kit: Kit) {
  const { box, tube } = kit
  const x = -6.75
  const z = -4.85
  box(beige, [2.4, 5.55, 2.4], [x, 4.23, z])
  box('#d7ba92', [2.58, 0.15, 2.58], [x, 6.84, z])
  box(stone, [2.49, 0.12, 2.49], [x, 5.36, z])
  const roof = tube({
    color: brick,
    top: 0.64,
    bottom: 1.94,
    height: 0.63,
    at: [x, 7.3, z],
    sides: 4,
  })
  roof.rotation.y = Math.PI / 4
  for (const side of [-1, 1]) {
    for (const offset of [-0.53, 0.53]) {
      box(opening, [0.24, 0.64, 0.045], [x + offset, 6.19, z + side * 1.2])
      box(opening, [0.045, 0.64, 0.24], [x + side * 1.2, 6.19, z + offset])
    }
  }
}

function bellTower(kit: Kit) {
  const { box, tube } = kit
  const x = -0.75
  const z = -4.9
  box('#d9c5a1', [1.32, 6.39, 1.32], [x, 4.65, z])
  box(stone, [1.49, 0.13, 1.49], [x, 6.3, z])
  box('#d8bf99', [1.56, 0.18, 1.56], [x, 7.86, z])
  tube({ color: '#6e5751', top: 0.04, bottom: 0.91, height: 1.73, at: [x, 8.82, z], sides: 8 })
  for (const side of [-1, 1]) {
    box(opening, [0.44, 0.91, 0.04], [x, 7.08, z + side * 0.66])
    box(opening, [0.04, 0.91, 0.44], [x + side * 0.66, 7.08, z])
    for (const level of [6.83, 7.05, 7.27]) {
      box('#967e61', [0.46, 0.05, 0.05], [x, level, z + side * 0.675])
      box('#967e61', [0.05, 0.05, 0.46], [x + side * 0.675, level, z])
    }
  }
}

function paving(kit: Kit) {
  const columns = 8
  const rows = 5
  const palette = ['#9a9486', '#afa697', '#bab09e', '#a39e91']
  const shapes = palette.map((): THREE.Shape[] => [])
  const points = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, col): Point => [
      col * 0.52 + Math.sin(col * 4.5 + row * 3.2) * 0.15,
      row * 0.57 + Math.sin(col * 6.8 + row * 3.9) * 0.16,
    ]),
  )
  const edge = [
    ...points[0],
    ...points.slice(1, rows).map((row) => row[columns]),
    ...points[rows].slice().reverse(),
    ...points
      .slice(1, rows)
      .reverse()
      .map((row) => row[0]),
  ]
  const x = 2.9
  const z = 5.25
  kit.mesh(
    'paving-bed',
    () =>
      new THREE.ExtrudeGeometry(outline(edge), { depth: 0.22, bevelEnabled: false }).rotateX(
        -Math.PI / 2,
      ),
    { color: '#6e6960', at: [x, -0.22, z] },
  )
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const corners = [
        points[row][col],
        points[row][col + 1],
        points[row + 1][col + 1],
        points[row + 1][col],
      ]
      const centerX = corners.reduce((sum, point) => sum + point[0], 0) / 4
      const centerZ = corners.reduce((sum, point) => sum + point[1], 0) / 4
      const polygon = corners.flatMap(([px, pz], index): Point[] => {
        const [previousX, previousZ] = corners[(index + 3) % 4]
        const [nextX, nextZ] = corners[(index + 1) % 4]
        const innerX = THREE.MathUtils.lerp(px, centerX, 0.045)
        const innerZ = THREE.MathUtils.lerp(pz, centerZ, 0.045)
        return [
          [
            THREE.MathUtils.lerp(innerX, previousX, 0.13),
            THREE.MathUtils.lerp(innerZ, previousZ, 0.13),
          ],
          [THREE.MathUtils.lerp(innerX, nextX, 0.13), THREE.MathUtils.lerp(innerZ, nextZ, 0.13)],
        ]
      })
      shapes[(row * 13 + col * 3 + col * row) % palette.length].push(outline(polygon))
    }
  }
  for (const [index, pavingShapes] of shapes.entries()) {
    kit.mesh(`paving-${index}`, () => new THREE.ShapeGeometry(pavingShapes).rotateX(-Math.PI / 2), {
      color: palette[index],
      at: [x, 0.015 + index * 0.006, z],
    })
  }
}

export function build(): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Ville du bilan de collecte'

  terrace(kit, {
    points: [
      [-11.4, 2.6],
      [-9.7, 4.3],
      [-3.9, 4.15],
      [1.6, 3.58],
      [8.6, 3.45],
      [10.5, 2],
      [11.1, -3.4],
      [8.7, -7.3],
      [-8.7, -7.3],
      [-11.1, -4.1],
    ],
    bottom: -0.35,
    top: 0.32,
  })
  terrace(kit, {
    points: [
      [-10.15, -1.6],
      [-7.8, -0.95],
      [-3.5, -1.5],
      [1.25, -2.02],
      [7, -1.5],
      [10.25, -2.35],
      [10.1, -5.5],
      [8.7, -7.12],
      [-8.65, -7.2],
      [-10.65, -5.2],
    ],
    bottom: 0.32,
    top: 1.46,
  })
  terrace(kit, {
    points: [
      [-8.5, -6.93],
      [-5.45, -6.15],
      [6.15, -6.15],
      [8.45, -6.93],
      [7.6, -8.65],
      [-7.2, -8.85],
    ],
    bottom: -0.35,
    top: 2.02,
  })

  const buildings: Building[] = [
    {
      at: [-8.8, 0.33, 2.14],
      size: [2.4, 3.85, 2.2],
      wall: cream,
      roof: terracotta,
      roofHeight: 0.71,
      floors: 4,
      bays: 3,
    },
    {
      at: [-6.5, 0.33, 2.72],
      size: [1.8, 3.13, 1.85],
      wall: blueGrey,
      roof: brick,
      roofHeight: 0.71,
      floors: 3,
      bays: 3,
    },
    {
      at: [-5.45, 0.33, -0.02],
      size: [1.85, 2.2, 1.8],
      wall: beige,
      roof: brick,
      roofHeight: 0.75,
      floors: 2,
      bays: 2,
    },
    {
      at: [-2.95, 0.33, 0.73],
      size: [2.45, 2.1, 1.83],
      wall: cream,
      roof: terracotta,
      roofHeight: 0.78,
      floors: 2,
      bays: 3,
    },
    {
      at: [0.01, 0.33, 0.39],
      size: [2.24, 1.87, 1.8],
      wall: beige,
      roof: brick,
      roofHeight: 0.76,
      floors: 2,
      bays: 3,
    },
    {
      at: [2.22, 0.33, 1.03],
      size: [1.73, 1.74, 1.63],
      wall: cream,
      roof: terracotta,
      roofHeight: 0.73,
      floors: 2,
      bays: 2,
    },
    {
      at: [4.75, 0.33, 0.17],
      size: [2.68, 2.38, 2.06],
      wall: cream,
      roof: terracotta,
      roofHeight: 0.81,
      floors: 2,
      bays: 3,
    },
    {
      at: [8.12, 0.33, 0.68],
      size: [2.42, 2.65, 2.05],
      wall: blueGrey,
      roof: brick,
      roofHeight: 1.62,
      floors: 2,
      bays: 3,
    },
    {
      at: [-8.66, 1.47, -3.36],
      size: [1.89, 2.66, 2.1],
      wall: blueGrey,
      roof: brick,
      roofHeight: 0.65,
      floors: 3,
      bays: 2,
    },
    {
      at: [-3.86, 1.47, -3.9],
      size: [2.61, 3.47, 2.19],
      wall: beige,
      roof: brick,
      roofHeight: 0.94,
      floors: 3,
      bays: 3,
    },
    {
      at: [2.22, 1.47, -4.63],
      size: [3.78, 4.18, 2.36],
      wall: cream,
      roof: '#936457',
      roofHeight: 0.63,
      floors: 4,
      bays: 6,
    },
    {
      at: [7.25, 1.47, -4.05],
      size: [4.93, 3.69, 2.72],
      wall: '#cccbba',
      roof: '#9b6c5a',
      roofHeight: 0.68,
      floors: 3,
      bays: 7,
    },
    {
      at: [-3.65, 2.03, -7.23],
      size: [2.48, 3.28, 1.85],
      wall: blueGrey,
      roof: terracotta,
      roofHeight: 0.53,
      floors: 3,
      bays: 3,
    },
    {
      at: [4.4, 2.03, -7.22],
      size: [2.72, 3.75, 1.84],
      wall: beige,
      roof: brick,
      roofHeight: 0.61,
      floors: 4,
      bays: 3,
    },
  ]
  for (const spec of buildings) building(kit, spec)
  squareTower(kit)
  bellTower(kit)

  const foliage = ['#3b513e', '#485b40', '#526747', '#52624a']
  const trees = [
    [-10.25, 0.33, 1.7, 2.09],
    [-4.7, 0.33, 3.1, 2.43],
    [-3.59, 0.33, 2.94, 1.94],
    [-2.37, 0.33, 3.13, 2.53],
    [-1.23, 0.33, 2.72, 2.3],
    [0.24, 0.33, 2.9, 2.08],
    [1.71, 0.33, 2.83, 2.39],
    [3.04, 0.33, 2.72, 2.18],
    [4.32, 0.33, 2.91, 2.59],
    [5.82, 0.33, 2.68, 2.32],
    [7.08, 0.33, 2.56, 2.02],
    [8.35, 0.33, 2.57, 2.5],
    [9.56, 0.33, 1.7, 2.43],
    [-6.36, 1.47, -2.29, 1.79],
    [-2.24, 1.47, -2.47, 2.45],
    [-0.33, 1.47, -2.84, 1.88],
    [3.77, 1.47, -2.66, 2.32],
    [5.26, 1.47, -2.27, 1.67],
  ] as const
  for (const [index, [x, y, z, height]] of trees.entries()) {
    const tint = foliage[index % foliage.length]
    kit.tree([x, y, z], height, tint)
    kit.ovoid(tint, [height * 0.21, height * 0.24, height * 0.22], {
      at: [x + 0.28, y + height * 0.66, z + 0.12],
      angular: true,
    })
  }

  // The paving is a separate fragment because its connection to the panorama is outside the frame.
  paving(kit)
  return kit.root
}
