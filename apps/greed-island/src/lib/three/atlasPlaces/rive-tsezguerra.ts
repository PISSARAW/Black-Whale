import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const left = -11.2
const right = 8.6
const back = -8.6

function shore(x: number) {
  return (
    1.22 +
    0.21 * Math.sin(x * 0.74) +
    0.12 * Math.cos(x * 1.62) -
    1.58 * THREE.MathUtils.smoothstep(x, 4.7, right)
  )
}

function ground(x: number, z: number) {
  const inland = shore(x) - z
  const rise = THREE.MathUtils.smoothstep(inland, 0, 0.95)
  const forest = 1 - THREE.MathUtils.smoothstep(z, back, -3.2)
  return (
    0.045 +
    0.47 * rise +
    (0.32 + Math.sin(x * 0.51) * 0.15) * forest +
    0.042 * rise * Math.sin(x * 1.43 + z * 1.4)
  )
}

function addBank({ root }: Kit) {
  const vertices: number[] = []
  const colors: number[] = []
  const faces: number[] = []
  const cut: number[] = []
  const rows = 22
  const columns = 48
  const grass = new THREE.Color('#748b50')
  const litGrass = new THREE.Color('#9fa765')
  const shade = new THREE.Color('#444f38')
  const bank = new THREE.Color('#78735f')
  const tint = new THREE.Color()

  function side(a: Point, b: Point) {
    const [x, , z] = a
    const [nx, , nz] = b
    cut.push(...a, ...b, x, -0.02, z, ...b, nx, -0.02, nz, x, -0.02, z)
  }

  function joinBankMesh(column: number, row: number, edge: { previous: Point; point: Point }) {
    if (column < columns && row < rows) {
      const a = column * (rows + 1) + row
      const b = a + rows + 1
      faces.push(a, a + 1, b, b, a + 1, b + 1)
    }
    const { previous, point } = edge
    if (row && (column === 0 || column === columns)) side(previous, point)
    if (column && (row === 0 || row === rows)) {
      const offset = (column - 1) * (rows + 1) * 3 + row * 3
      side([vertices[offset], vertices[offset + 1], vertices[offset + 2]], point)
    }
  }

  for (let column = 0; column <= columns; column++) {
    const x = THREE.MathUtils.lerp(left, right, column / columns)
    let previous: Point = [x, ground(x, back), back]
    for (let row = 0; row <= rows; row++) {
      const z = THREE.MathUtils.lerp(back, shore(x), row / rows)
      const point: Point = [x, ground(x, z), z]
      const mottling = 0.47 + 0.12 * Math.sin(x * 2.8 + z * 1.6) + 0.13 * Math.cos(z * 3.9 - x)
      tint.copy(grass).lerp(litGrass, mottling)
      tint.lerp(shade, 0.82 * (1 - THREE.MathUtils.smoothstep(z, -4.7, -2.35)))
      tint.lerp(bank, 1 - THREE.MathUtils.smoothstep(shore(x) - z, 0.2, 0.83))
      vertices.push(...point)
      colors.push(tint.r, tint.g, tint.b)

      joinBankMesh(column, row, { previous, point })
      previous = point
    }
  }

  const surface = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(faces)
  surface.computeVertexNormals()
  const edge = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(cut, 3),
  )
  edge.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      surface,
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }),
    ),
    new THREE.Mesh(
      edge,
      new THREE.MeshStandardMaterial({ color: '#655b48', side: THREE.DoubleSide }),
    ),
  )
}

function addWater({ root, box }: Kit) {
  box('#38686e', [22.2, 0.46, 16.4], [-0.35, -0.23, -0.85])
  const highlights: number[] = []
  for (let index = 0; index < 47; index++) {
    const x = -10.6 + ((index * 17) % 46) * 0.46
    const minZ = x < right ? shore(x) : -7.8
    const z = THREE.MathUtils.lerp(minZ + 0.35, 7.04, ((index * 13) % 31) / 31)
    const end = Math.min(10.55, x + 0.35 + (index % 8) * 0.23)
    highlights.push(x, 0.016, z, end, 0.016, z)
  }
  const geometry = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(highlights, 3),
  )
  root.add(
    new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({ color: '#c7dfd8', transparent: true, opacity: 0.33 }),
    ),
  )
}

function addShore({ ovoid }: Kit) {
  const rockColors = ['#666d68', '#888a78', '#777a70', '#9d9a86']
  for (let index = 0; index < 29; index++) {
    const x = left + 0.25 + index * 0.69
    const z = shore(x) + 0.14 + 0.12 * Math.cos(index * 3.8)
    const size = 0.48 + 0.29 * (0.5 + 0.5 * Math.sin(index * 2.7))
    ovoid(rockColors[index % 4], [size, size * 0.68, size * 0.71], {
      at: [x, 0.24, z],
      angular: true,
    }).rotation.set(0.25 * Math.sin(index), index * 1.7, 0.31 * Math.cos(index * 1.8))
    if (index % 2 === 0) {
      ovoid(rockColors[(index + 2) % 4], [0.26, 0.18, 0.21], {
        at: [x + 0.26, 0.088, z + 0.43],
        angular: true,
      })
    }
  }
}

function addForest({ tree, ovoid }: Kit) {
  const crowns = ['#405e41', '#4b6845', '#365541', '#537047', '#60764b']
  for (let row = 0; row < 3; row++) {
    for (let index = 0; index < 11; index++) {
      const x = -10.6 + index * 1.61 + 0.34 * Math.sin(index * 3.5 + row * 2.3)
      const z = -2.8 - row * 2 + 0.43 * Math.cos(index * 2.3 + row)
      const height = 2.85 + row * 0.51 + 1.55 * (0.5 + 0.5 * Math.sin(index * 2.7 + row * 1.9))
      const y = ground(x, z)
      tree([x, y, z], height, crowns[(index + row * 2) % crowns.length])
      if (row === 0) {
        ovoid(crowns[(index + 3) % crowns.length], [0.59, 0.32, 0.56], {
          at: [x - 0.42, y + 0.17, z],
          angular: true,
        })
      }
    }
  }
}

function addLighthouseView({ box, tube, ovoid }: Kit) {
  // Fragment du second cadrage du manga au-delà de l’ouverture latérale.
  const x = 14.15
  const z = -5.7
  box('#536f79', [4.4, 0.24, 2.7], [x, -0.12, z])
  ovoid('#788c8d', [1.73, 0.33, 0.89], { at: [x, 0.06, z], angular: true })
  box('#91a1a1', [2.41, 0.33, 1.14], [x - 0.09, 0.43, z])
  box('#a9b5b2', [2.55, 0.09, 1.24], [x - 0.09, 0.63, z])
  tube({
    color: '#b2beb9',
    top: 0.19,
    bottom: 0.27,
    height: 1.37,
    at: [x + 0.47, 1.35, z - 0.08],
    sides: 12,
  })
  tube({
    color: '#667f87',
    top: 0.25,
    bottom: 0.25,
    height: 0.25,
    at: [x + 0.47, 2.12, z - 0.08],
    sides: 12,
  })
  tube({
    color: '#98a6a4',
    top: 0.045,
    bottom: 0.31,
    height: 0.19,
    at: [x + 0.47, 2.34, z - 0.08],
    sides: 12,
  })
}

export function buildRiversideLighthouseView() {
  const kit = atlasKit()
  kit.root.name = 'Relief du phare à la rive de Tsezguerra'
  addLighthouseView(kit)
  return kit.root
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Rive du rendez-vous avec Tsezguerra'
  if (!onTerrain) {
    addWater(kit)
    addBank(kit)
    addLighthouseView(kit)
  }
  addShore(kit)
  addForest(kit)
  return kit.root
}
