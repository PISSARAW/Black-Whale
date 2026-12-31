import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]
type Tree = readonly [x: number, z: number, height: number, radius: number]

const width = 24
const depth = 22
const floor = -1.35
const up = new THREE.Vector3(0, 1, 0)
const bark = ['#50463b', '#64574b', '#4b4d43', '#685647']
const canopy = ['#304637', '#3e5a3f', '#4a6446', '#58734d', '#406052']

function hollow(x: number, z: number) {
  const across = (x - 1.15) / 5.85
  const along = (z - 0.1) / 4.65
  return Math.exp(-(across ** 2 + along ** 2))
}

function passage(x: number, z: number) {
  const center = 1.5 + 2.45 * Math.sin(z * 0.22)
  const offset = (x - center) / (1.3 + 0.19 * Math.cos(z))
  return Math.exp(-(offset ** 2)) * THREE.MathUtils.smoothstep(z, -3.2, 1.5)
}

function ground(x: number, z: number) {
  const contours = 0.21 * Math.sin(z * 0.72 + x * 0.36) + 0.13 * Math.cos(x * 1.2 - z * 0.31)
  const leftBank = 0.82 * Math.exp(-((x + 5.1) ** 2 / 10 + (z - 5.1) ** 2 / 7))
  const rearBank = 0.96 * Math.exp(-((x - 1.2) ** 2 / 25 + (z + 6.4) ** 2 / 10))
  const rightBank = 0.69 * Math.exp(-((x - 8.6) ** 2 / 6 + (z + 4.1) ** 2 / 19))
  return (contours + leftBank + rearBank + rightBank) * (1 - 0.62 * hollow(x, z))
}

function terrain({ root, mesh }: Kit) {
  const columns = 48
  const rows = 44
  const land = new THREE.PlaneGeometry(width, depth, columns, rows)
  const positions = land.attributes.position
  const colors: number[] = []
  const moss = new THREE.Color('#4d613c')
  const soil = new THREE.Color('#a18a62')
  const dimLeaves = new THREE.Color('#556b56')
  const tint = new THREE.Color()

  for (let index = 0; index < positions.count; index++) {
    const z = -positions.getY(index)
    const inset = Math.max(0, Math.abs(z) - (depth / 2 - 1.5))
    const x = positions.getX(index) * (1 - (inset * 2) / width)
    positions.setXYZ(index, x, ground(x, z), z)
    const opening = Math.max(hollow(x, z), passage(x, z) * 0.72)
    const mottling = Math.sin(x * 2.5 + z * 1.31) * Math.cos(z * 3.3 - x * 0.84)
    tint
      .copy(moss)
      .lerp(dimLeaves, (1 - THREE.MathUtils.smoothstep(z, -9.5, -4.5)) * 0.72)
      .lerp(soil, THREE.MathUtils.smoothstep(opening + mottling * 0.16, 0.12, 0.85))
      .multiplyScalar(0.94 + mottling * 0.11)
      .toArray(colors, colors.length)
  }
  land.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  land.computeVertexNormals()
  const surface = new THREE.Mesh(
    land,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  surface.name = 'Terre battue et bosses moussues'
  root.add(surface)

  const last = rows * (columns + 1)
  const perimeter = [
    ...Array.from({ length: columns }, (_, index) => index),
    ...Array.from({ length: rows }, (_, index) => index * (columns + 1) + columns),
    ...Array.from({ length: columns }, (_, index) => last + columns - index),
    ...Array.from({ length: rows }, (_, index) => (rows - index) * (columns + 1)),
  ]
  const sides: number[] = []
  const top = new THREE.Vector3()
  const next = new THREE.Vector3()
  for (const [index, corner] of perimeter.entries()) {
    top.fromBufferAttribute(positions, corner)
    next.fromBufferAttribute(positions, perimeter[(index + 1) % perimeter.length])
    const low: Point = [top.x, floor, top.z]
    const nextLow: Point = [next.x, floor, next.z]
    sides.push(
      ...top,
      ...next,
      ...low,
      ...next,
      ...nextLow,
      ...low,
      ...low,
      ...nextLow,
      0,
      floor,
      0,
    )
  }
  const cut = new THREE.BufferGeometry().setAttribute(
    'position',
    new THREE.Float32BufferAttribute(sides, 3),
  )
  cut.computeVertexNormals()
  mesh('coupe du terrain', () => cut, { color: '#4d4034', at: [0, 0, 0] })
}

function taperedWood(points: readonly Point[], [base, tip]: readonly [number, number]) {
  const curve = new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point)))
  const rows = 9
  const radial = 7
  const geometry = new THREE.TubeGeometry(curve, rows, 1, radial)
  const position = geometry.attributes.position
  const offset = new THREE.Vector3()
  for (let row = 0; row <= rows; row++) {
    const progress = row / rows
    const center = curve.getPointAt(progress)
    const radius = THREE.MathUtils.lerp(base, tip, progress ** 0.68)
    for (let side = 0; side <= radial; side++) {
      const index = row * (radial + 1) + side
      offset.fromBufferAttribute(position, index).sub(center).multiplyScalar(radius).add(center)
      position.setXYZ(index, offset.x, offset.y, offset.z)
    }
  }
  geometry.computeVertexNormals()
  return geometry
}

function buttress(kit: Kit, [x, z, , radius]: Tree, [index, number]: readonly [number, number]) {
  const angle = number * 1.45 + index * 1.13
  const dx = Math.cos(angle)
  const dz = Math.sin(angle)
  const reach = radius * (2.1 + 1.55 * (0.5 + 0.5 * Math.sin(index + number * 2.65)))
  const bendX = x + dx * reach * 0.57 - dz * radius * 0.38
  const bendZ = z + dz * reach * 0.57 + dx * radius * 0.38
  const endX = THREE.MathUtils.clamp(x + dx * reach, -10.6, 10.6)
  const endZ = THREE.MathUtils.clamp(z + dz * reach, -10.85, 10.85)
  const points: readonly Point[] = [
    [x + dx * radius * 0.45, ground(x, z) + radius * 0.66, z + dz * radius * 0.45],
    [bendX, ground(bendX, bendZ) + radius * 0.16, bendZ],
    [endX, ground(endX, endZ) - 0.065, endZ],
  ]
  kit.mesh(`racine-${index}-${number}`, () => taperedWood(points, [radius * 0.38, 0.032]), {
    color: bark[index % bark.length],
    at: [0, 0, 0],
  })
}

function addTree(kit: Kit, tree: Tree, index: number) {
  const [x, z, height, radius] = tree
  const y = ground(x, z)
  const wood = bark[index % bark.length]
  const lean = 0.7 * Math.sin(index * 2.32 + 0.65)
  const crown: Point = [x + lean, y + height, z - 0.27]
  const trunk: readonly Point[] = [
    [x, y - 0.27, z],
    [x - lean * 0.14, y + height * 0.28, z + 0.22],
    [x + lean * 0.4, y + height * 0.65, z - 0.12],
    crown,
  ]
  kit.mesh(`fût-${index}`, () => taperedWood(trunk, [radius, radius * 0.17]), {
    color: wood,
    at: [0, 0, 0],
  })
  const roots = radius > 0.77 ? 4 : 2
  for (let number = 0; number < roots; number++) buttress(kit, tree, [index, number])

  const spread = height * 0.27
  for (let layer = 0; layer < 3; layer++) {
    const angle = layer * 2.17 + index * 0.77
    const reach = spread * (0.5 + layer * 0.12)
    const tip = new THREE.Vector3(
      crown[0] + reach * Math.cos(angle),
      crown[1] - height * (0.045 + layer * 0.055),
      crown[2] + reach * Math.sin(angle),
    )
    const start = new THREE.Vector3(x + lean * 0.43, y + height * 0.68, z)
    const axis = tip.clone().sub(start)
    const middle = start.lerp(tip, 0.5)
    const limb = kit.tube({
      color: wood,
      top: radius * 0.085,
      bottom: radius * 0.24,
      height: axis.length(),
      at: [middle.x, middle.y, middle.z],
      sides: 6,
    })
    limb.quaternion.setFromUnitVectors(up, axis.normalize())
    kit.ovoid(canopy[(index + layer) % canopy.length], [spread, height * 0.14, spread * 0.78], {
      at: [tip.x, tip.y, tip.z],
      angular: true,
    }).rotation.y = angle
  }
}

function undergrowth({ ovoid }: Kit) {
  const brush = ['#3d5938', '#51683a', '#627a49']
  const stones = ['#7a7460', '#626153', '#84745c']
  const banks = [
    [-9.1, 8.5, 1.37],
    [-6.4, 8.3, 1.14],
    [-4.7, 5.45, 0.78],
    [7, 8.8, 0.99],
    [9.25, 7.6, 1.22],
    [-8.9, 3.1, 1.23],
    [-8.1, 0.2, 0.98],
    [8.8, -1.35, 1.18],
    [6.65, -4.7, 0.93],
    [-7.3, -6.5, 1.25],
    [-1.6, -7.7, 0.84],
    [2.4, -7.65, 0.92],
    [8.65, -6.8, 1.12],
  ]
  for (const [index, [x, z, size]] of banks.entries()) {
    for (let clump = 0; clump < 3; clump++) {
      const angle = clump * 2.4 + index
      const leafX = x + size * Math.cos(angle) * 0.48
      const leafZ = z + size * Math.sin(angle) * 0.45
      ovoid(
        brush[(index + clump) % brush.length],
        [size * 0.76, size * (0.46 + clump * 0.08), size * 0.63],
        { at: [leafX, ground(leafX, leafZ) + size * 0.22, leafZ], angular: true },
      ).rotation.y = angle
    }
  }

  const ledges = [
    [-4, 6.3, 0.87],
    [-4.2, 5.52, 0.48],
    [5.65, 4.6, 0.72],
    [5.94, 3.9, 0.43],
    [-3.6, -1.9, 0.72],
    [-3.88, -2.44, 0.46],
    [4.1, -3.45, 0.67],
    [3.05, -5.2, 0.77],
    [8, 2.35, 0.67],
    [-7.85, 0.3, 0.6],
  ]
  for (const [index, [x, z, size]] of ledges.entries()) {
    ovoid(stones[index % stones.length], [size, size * 0.47, size * 0.71], {
      at: [x, ground(x, z) + size * 0.13, z],
      angular: true,
    }).rotation.set(0.19 * Math.sin(index), index * 1.77, -0.15)
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Forêt de la poursuite et bifurcation'
  if (!onTerrain) terrain(kit)

  // The run fans out between staggered trunks at the edge of the opening.
  const trees: readonly Tree[] = [
    [-5.55, 5.9, 8.9, 1.22],
    [5.55, 6.35, 7.4, 0.93],
    [-8.85, 3.5, 7.9, 0.65],
    [9.65, 3.95, 7.1, 0.8],
    [-5.35, 0.45, 9.5, 1.14],
    [6.75, -0.4, 8.7, 1.01],
    [-8.85, -2.75, 8.2, 0.61],
    [-3.1, -3.95, 8.6, 0.82],
    [1.35, -5.15, 8.8, 0.73],
    [5.2, -4.9, 9.35, 1.12],
    [9.1, -3.15, 8.3, 0.66],
    [-9.15, -7.5, 7.25, 0.5],
    [-5.85, -8.45, 8.5, 0.68],
    [-2.1, -9.15, 7.65, 0.52],
    [2.45, -8.65, 8.2, 0.64],
    [6.25, -9.2, 7.2, 0.58],
    [9.05, -8.3, 7.5, 0.58],
  ]
  trees.forEach((tree, index) => addTree(kit, tree, index))
  undergrowth(kit)
  return kit.root
}
