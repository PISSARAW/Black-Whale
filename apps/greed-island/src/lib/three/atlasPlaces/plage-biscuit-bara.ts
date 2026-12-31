import { storeAtlasHouse } from '@black-whale/island-kit/three/atlasHouseRegistry'
import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const left = -12.5
const right = 12.5
const back = -9.5
const front = 9.5
const origin = [0, 0, 0] as const
const { lerp, smoothstep } = THREE.MathUtils

function shore(z: number) {
  return -0.25 - 0.013 * (z + 6) ** 2 + 0.15 * Math.sin(z * 0.48)
}

function beachHeight(x: number, z: number) {
  const inland = x - shore(z)
  const beach = 0.025 + (0.29 + 0.012 * Math.sin(x + z * 0.8)) * smoothstep(inland, 0, 2.4)
  const bank = 0.94 * (1 - smoothstep(z - 0.27 * Math.sin(x), -5.7, -3.4))
  return beach + bank * smoothstep(inland, 2.1, 5.2)
}

function ribbon({
  start,
  end,
  rows,
  point,
}: {
  start: number
  end: number
  rows: number
  point: (z: number, across: number) => Point
}) {
  const columns = 48
  const vertices: number[] = []
  const indices: number[] = []

  for (let column = 0; column <= columns; column++) {
    const z = lerp(start, end, column / columns)
    for (let row = 0; row <= rows; row++) {
      vertices.push(...point(z, row / rows))
      if (column < columns && row < rows) {
        const a = column * (rows + 1) + row
        const b = a + rows + 1
        indices.push(a, b, a + 1, a + 1, b, b + 1)
      }
    }
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    .setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function addCoast({ box, mesh, root }: Kit, onTerrain: boolean) {
  if (!onTerrain) box('#6e8881', [right - left, 0.4, front - back], [0, -0.177, 0])

  const sand = new THREE.Color('#efdca6')
  const wetSand = new THREE.Color('#c6ad7a')
  const bankSoil = new THREE.Color('#514d3f')
  const color = new THREE.Color()
  const beach = ribbon({
    start: back,
    end: front,
    rows: 32,
    point: (z, across) => {
      const x = lerp(shore(z), right, across)
      return [x, beachHeight(x, z), z]
    },
  })
  const positions = beach.getAttribute('position')
  const colors: number[] = []
  for (let index = 0; index < positions.count; index++) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    const damp = 1 - smoothstep(x - shore(z), 0.12, 1.65)
    const bank = smoothstep(positions.getY(index), 0.45, 1.14)
    const mottling = 0.98 + 0.017 * Math.cos(x * 3.2 + z) + 0.012 * Math.sin(z * 4.2 - x)
    color.copy(sand).lerp(wetSand, damp).lerp(bankSoil, bank).multiplyScalar(mottling)
    colors.push(color.r, color.g, color.b)
  }
  beach.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  const sandSurface = new THREE.Mesh(
    beach,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  sandSurface.name = 'Surface modelée de la plage'
  root.add(sandSurface)
  if (onTerrain) return

  const edges: number[] = []
  function addEdge(a: Point, b: Point) {
    const lowerA = [a[0], 0.023, a[2]]
    const lowerB = [b[0], 0.023, b[2]]
    edges.push(...a, ...lowerA, ...b, ...b, ...lowerA, ...lowerB)
  }

  for (const z of [back, front]) {
    for (let index = 0; index < 32; index++) {
      const start = lerp(shore(z), right, index / 32)
      const end = lerp(shore(z), right, (index + 1) / 32)
      const a = [start, beachHeight(start, z), z] as const
      const b = [end, beachHeight(end, z), z] as const
      if (z === back) addEdge(b, a)
      else addEdge(a, b)
    }
  }
  for (let index = 0; index < 48; index++) {
    const start = lerp(back, front, index / 48)
    const end = lerp(back, front, (index + 1) / 48)
    addEdge([right, beachHeight(right, end), end], [right, beachHeight(right, start), start])
  }
  mesh(
    'coupe du sable',
    () => {
      const geometry = new THREE.BufferGeometry().setAttribute(
        'position',
        new THREE.Float32BufferAttribute(edges, 3),
      )
      geometry.computeVertexNormals()
      return geometry
    },
    { color: '#b7a16f', at: origin },
  )
}

function addWater({ mesh, root }: Kit) {
  const sea = new THREE.Color('#236e9b')
  const shallows = new THREE.Color('#79cfc6')
  const color = new THREE.Color()
  const water = ribbon({
    start: back,
    end: front,
    rows: 16,
    point: (z, across) => [lerp(left, shore(z), across), 0.025, z],
  })
  const positions = water.getAttribute('position')
  const colors: number[] = []
  for (let index = 0; index < positions.count; index++) {
    const z = positions.getZ(index)
    const distance = shore(z) - positions.getX(index)
    color.copy(shallows).lerp(sea, smoothstep(distance, 0.08, 6.8))
    color.multiplyScalar(0.98 + 0.025 * Math.sin(z * 1.75 + distance * 1.5))
    colors.push(color.r, color.g, color.b)
  }
  water.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  root.add(
    new THREE.Mesh(water, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.63 })),
  )

  mesh(
    'écume sur le sable',
    () =>
      ribbon({
        start: back,
        end: front,
        rows: 1,
        point: (z, across) => {
          const foam = 0.14 + 0.058 * Math.sin(z * 3.1) + 0.035 * Math.cos(z * 5.3)
          const x = shore(z) - 0.11 + 0.037 * Math.sin(z * 1.8) + across * foam
          return [x, 0.056, z]
        },
      }),
    { color: '#fff9e2', at: origin },
  )

  for (const [index, [start, end]] of [
    [-8.9, -4.1],
    [-3.85, 2.65],
    [2.91, 8.86],
  ].entries()) {
    mesh(
      `déferlement ${index + 1}`,
      () =>
        ribbon({
          start,
          end,
          rows: 1,
          point: (z, across) => {
            const taper = Math.sin((Math.PI * (z - start)) / (end - start))
            const x = shore(z) - 1.18 - 0.07 * (z - back) + 0.09 * Math.sin(z * 1.7)
            return [x + across * (0.04 + 0.1 * taper), 0.046, z]
          },
        }),
      { color: '#ceeae1', at: origin },
    )
  }
}

function addSoufrabi({ root, box, gable, ovoid }: Kit, onTerrain = false) {
  const walls = ['#d7c5a5', '#e3d2b4', '#b9b4a1', '#c6b294']
  const roofs = ['#a0654f', '#b67d60', '#945e50', '#a9795b']
  const terraces = [
    { z: -5.94, y: 1.24, x: 4.8, count: 6 },
    { z: -7.3, y: 1.94, x: 5.55, count: 6 },
    { z: -8.67, y: 2.62, x: 7.03, count: 5 },
  ]

  for (const [row, { x, y, z, count }] of terraces.entries()) {
    const edge = x - 0.78
    box('#6a6656', [right - edge, y - 0.68, 1.44], [(edge + right) / 2, (y + 0.68) / 2, z])
    for (let index = 0; index < count; index++) {
      const cx = x + index * 1.22
      const width = 0.87 + 0.18 * Math.sin(index * 1.6 + row)
      const height = 0.75 + 0.39 * (0.5 + 0.5 * Math.sin(index * 2.9 + row * 2))
      if (
        onTerrain &&
        storeAtlasHouse(root, {
          at: [cx, z],
          size: [width, height, 0.9],
          wall: walls[(index + row) % walls.length],
          roof: roofs[(index + row * 2) % roofs.length],
          floors: 1,
          use: 'home',
          name: 'Maison du coteau',
        })
      )
        continue
      box(walls[(index + row) % walls.length], [width, height, 0.9], [cx, y + height / 2, z])
      gable(
        roofs[(index + row * 2) % roofs.length],
        [width + 0.09, 0.28, 1.02],
        [cx, y + height, z],
      )
      box('#8b7b68', [0.13, 0.2, 0.025], [cx - width * 0.22, y + height * 0.68, z + 0.46])
    }
  }

  for (let index = 0; index < 11; index++) {
    const x = 1.6 + (index % 5) * 0.51 + 0.13 * Math.sin(index * 3.8)
    const z = -6.38 - Math.floor(index / 5) * 0.99 + 0.26 * Math.cos(index * 2.2)
    const height = 0.28 + 0.12 * Math.sin(index * 2.65)
    const y = beachHeight(x, z) + height * 0.33
    ovoid(index % 2 ? '#6d7652' : '#606b47', [0.49, height, 0.42], { at: [x, y, z], angular: true })
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Plage du duel de Biscuit et Bara'
  addCoast(kit, onTerrain)
  if (!onTerrain) {
    addWater(kit)
    addSoufrabi(kit)
  }

  for (const [index, [x, z]] of [
    [1.8, -1.05],
    [2.6, 4.6],
    [4.1, 5.92],
    [5.4, 1.83],
    [7, -1.7],
    [9.6, 3.1],
    [10.7, 7.1],
  ].entries()) {
    const fleck = kit.ovoid('#c1a671', [0.18 + (index % 3) * 0.06, 0.007, 0.037], {
      at: [x, beachHeight(x, z) + 0.007, z],
      angular: true,
    })
    fleck.rotation.y = index * 0.61
  }

  return kit.root
}

export function buildBeachHouses() {
  const kit = atlasKit()
  kit.root.name = 'Maisons et terrasses au-dessus de la plage de Soufrabi'
  addSoufrabi(kit, true)
  return kit.root
}
