import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'

type Kit = ReturnType<typeof atlasKit>
type Point = readonly [number, number, number]

const hearth = { x: -0.8, z: 0.65 }
const up = new THREE.Vector3(0, 1, 0)
const fullTurn = Math.PI * 2
const segments = 48
const bark = ['#493832', '#514139', '#3c3431']
const canopy = ['#263e3a', '#2e4740', '#36564a', '#3f5b50']

function ground(x: number, z: number) {
  const edge = THREE.MathUtils.smoothstep(Math.hypot(x, z), 2, 6)
  return (0.05 + edge * 0.15) * (Math.sin(x * 0.94 + z * 0.51) + Math.cos(z * 1.21 - x * 0.39))
}

function contour(angle: number, fraction: number): Point {
  const shape = 1 + Math.cos(angle * 3 + 0.8) * 0.037 + Math.sin(angle * 5) * 0.027
  const x = Math.cos(angle) * 7.2 * shape * fraction
  const z = Math.sin(angle) * 6.15 * shape * fraction
  return [x, ground(x, z), z]
}

function terrain({ root, mesh }: Kit) {
  const positions: number[] = []
  const colors: number[] = []
  const indices: number[] = []
  const earth = new THREE.Color('#746354')
  const litter = new THREE.Color('#394942')
  const glow = new THREE.Color('#c18249')
  const tint = new THREE.Color()
  const rings = 20
  for (let ring = 0; ring <= rings; ring++) {
    const points = ring === 0 ? 1 : segments
    for (let side = 0; side < points; side++) {
      const angle = (side * fullTurn) / segments
      const [x, y, z] = contour(angle, ring / rings)
      const grain = Math.sin(x * 3.2 + z * 2.7) * Math.cos(z * 3.5 - x * 2.1)
      const edge = THREE.MathUtils.smoothstep(
        Math.hypot(x / 4.8, (z - 0.6) / 3.4) + grain * 0.09,
        0.65,
        1.48,
      )
      const warmth =
        1 - THREE.MathUtils.smoothstep(Math.hypot(x - hearth.x, z - hearth.z), 0.3, 2.35)
      tint
        .copy(earth)
        .lerp(litter, edge)
        .lerp(glow, warmth * 0.65)
        .multiplyScalar(0.94 + grain * 0.12)
      positions.push(x, y, z)
      colors.push(tint.r, tint.g, tint.b)
    }
  }
  const sides: number[] = []
  for (let side = 0; side < segments; side++) {
    const [x, y, z] = contour((side * fullTurn) / segments, 1)
    const next = (side + 1) % segments
    const [nx, ny, nz] = contour((next * fullTurn) / segments, 1)
    sides.push(x, y, z, nx, ny, nz, x, -0.8, z, nx, ny, nz, nx, -0.8, nz, x, -0.8, z)
    indices.push(0, 1 + next, 1 + side)
    for (let ring = 1; ring < rings; ring++) {
      const start = 1 + (ring - 1) * segments
      const a = start + side
      const b = start + next
      indices.push(a, b, a + segments, b, b + segments, a + segments)
    }
  }
  const soil = new THREE.BufferGeometry()
  soil.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  soil.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  soil.setIndex(indices)
  soil.computeVertexNormals()
  const surface = new THREE.Mesh(
    soil,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  surface.name = 'Terre mouchetée de la clairière'
  root.add(surface)

  const cut = new THREE.BufferGeometry()
  cut.setAttribute('position', new THREE.Float32BufferAttribute(sides, 3))
  cut.computeVertexNormals()
  mesh('coupe du terrain', () => cut, { color: '#493a31', at: [0, 0, 0] })
}

function limb(
  { tube }: Kit,
  [from, to]: readonly [Point, Point],
  [color, base, tip]: readonly [string, number, number],
) {
  const start = new THREE.Vector3(...from)
  const end = new THREE.Vector3(...to)
  const middle = start.clone().lerp(end, 0.5)
  const axis = end.sub(start)
  const branch = tube({
    color,
    top: tip,
    bottom: base,
    height: axis.length(),
    at: [middle.x, middle.y, middle.z],
    sides: 7,
  })
  branch.quaternion.setFromUnitVectors(up, axis.normalize())
  return branch
}

function tree(
  kit: Kit,
  [x, z, height, radius]: readonly [number, number, number, number],
  index: number,
) {
  const y = ground(x, z)
  const wood = bark[index % bark.length]
  const lean = Math.sin(index * 2.3 + 0.6) * height * 0.14
  const elbow: Point = [x + lean * 0.35, y + height * 0.56, z - 0.18]
  const top: Point = [x + lean, y + height, z - 0.38]
  const fork: Point = [x - lean * 0.85, y + height * 0.83, z + 0.68]
  limb(kit, [[x, y - 0.12, z], elbow], [wood, radius, radius * 0.59])
  limb(kit, [elbow, top], [wood, radius * 0.59, radius * 0.18])
  limb(kit, [elbow, fork], [wood, radius * 0.43, radius * 0.11])

  for (let root = 0; root < 4; root++) {
    const angle = Math.atan2(-z, -x) + (root - 1.5) * 0.84 + Math.sin(index + root) * 0.17
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    const reach = radius * (2.1 + Math.sin(index + root * 2) * 0.58)
    const bendX = x + dx * reach * 0.56 - dz * radius * 0.2
    const bendZ = z + dz * reach * 0.56 + dx * radius * 0.2
    const endX = x + dx * reach
    const endZ = z + dz * reach
    const shoulder: Point = [x + dx * radius * 0.6, y + radius * 0.55, z + dz * radius * 0.6]
    const bend: Point = [bendX, ground(bendX, bendZ) + radius * 0.13, bendZ]
    const tip: Point = [endX, ground(endX, endZ) - 0.025, endZ]
    limb(kit, [shoulder, bend], [wood, radius * 0.38, radius * 0.16])
    limb(kit, [bend, tip], [wood, radius * 0.16, 0.018])
  }

  const spread = height * 0.29
  for (const [layer, center] of [top, fork].entries()) {
    const crown = kit.ovoid(
      canopy[(index + layer) % canopy.length],
      [spread, spread * 0.52, spread * 0.9],
      { at: center, angular: true },
    )
    crown.rotation.y = index * 1.9 + layer
  }
}

function understory({ ovoid }: Kit) {
  const stone = ['#59564d', '#716a61', '#77705e']
  const blades = ['#58674c', '#687753', '#485e47']
  for (let index = 0; index < 17; index++) {
    const angle = Math.PI + index * 0.19
    const [x, y, z] = contour(angle, 0.71 + Math.sin(index * 2.4) * 0.12)
    const size = 0.55 + (index % 4) * 0.11
    ovoid(canopy[index % canopy.length], [size, size * 0.62, size * 0.7], {
      at: [x, y + size * 0.37, z],
      angular: true,
    }).rotation.y = angle
  }
  for (const [index, [x, z, size]] of [
    [-4.3, 3.6, 1.37],
    [-3.35, 4.55, 0.65],
    [2.4, 4.6, 1.05],
    [3.7, 3.9, 0.79],
    [-4.5, 0.28, 0.77],
    [4.6, 0.35, 0.94],
    [0.35, -3.4, 0.69],
    [2.7, -2.91, 0.48],
  ].entries()) {
    const block = ovoid(stone[index % stone.length], [size, size * 0.46, size * 0.7], {
      at: [x, ground(x, z) + size * 0.16, z],
      angular: true,
    })
    block.rotation.set(index * 0.38, index * 1.1, index * 0.23)
  }
  for (let index = 0; index < 70; index++) {
    const angle = index * 2.399963
    const [x, y, z] = contour(angle, 0.29 + ((index * 37) % 70) * 0.0093)
    const size = 0.045 + ((index * 13) % 19) * 0.008
    ovoid(stone[index % stone.length], [size, size * 0.39, size * 0.72], {
      at: [x, y, z],
      angular: true,
    }).rotation.y = angle
  }
  for (let index = 0; index < 35; index++) {
    const angle = index * 2.399963 + 0.16
    const [x, y, z] = contour(angle, 0.49 + ((index * 19) % 35) * 0.013)
    const height = 0.11 + (index % 5) * 0.03
    for (const blade of [-1, 0, 1]) {
      const leaf = ovoid(blades[(index + blade + 1) % blades.length], [0.049, height, 0.025], {
        at: [x + blade * 0.078, y + height * 0.37, z],
        angular: true,
      })
      leaf.rotation.set(Math.sin(angle) * 0.25, angle, -blade * 0.58)
    }
  }
}

function fire(kit: Kit) {
  const { x, z } = hearth
  const y = ground(x, z)
  kit.ovoid('#302a25', [0.88, 0.06, 0.79], { at: [x, y + 0.034, z], angular: true }).name =
    'Cendres du foyer'
  for (let index = 0; index < 8; index++) {
    const angle = (index * fullTurn) / 8 + Math.sin(index * 3) * 0.12
    const reach = 0.86 + Math.cos(index * 2.7) * 0.16
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    const footX = x + dx * reach
    const footZ = z + dz * reach
    const footY = ground(footX, footZ) + 0.115
    const outer: Point = [footX, footY, footZ]
    const inner: Point = [x + dx * 0.18, y + 0.18 + (index % 2) * 0.055, z + dz * 0.18]
    limb(kit, [outer, inner], [index % 2 ? '#553725' : '#694631', 0.12, 0.088]).name =
      'Bûche rayonnante'
    limb(kit, [[footX + dx * 0.012, footY, footZ + dz * 0.012], outer], ['#94684a', 0.086, 0.093])
  }

  for (const [offsetX, offsetZ, height, radius, lean, color] of [
    [-0.17, 0.02, 0.97, 0.23, -0.15, '#e95c23'],
    [0.12, -0.13, 1.23, 0.29, 0.2, '#f4812b'],
    [-0.05, 0.13, 0.79, 0.19, 0.12, '#ffc45a'],
    [0.13, 0.19, 0.52, 0.14, 0.09, '#fff0a3'],
  ] as const) {
    const profile = [
      [0, 0],
      [0.68, 0.08],
      [1, 0.3],
      [0.64, 0.55],
      [0.5, 0.72],
      [0, 1],
    ]
    const tongue = new THREE.LatheGeometry(
      profile.map(([width, level]) => new THREE.Vector2(width * radius, level * height)),
      7,
    )
    const vertices = tongue.attributes.position
    for (let index = 0; index < vertices.count; index++) {
      const level = vertices.getY(index) / height
      vertices.setX(index, vertices.getX(index) + lean * level ** 1.3)
    }
    tongue.computeVertexNormals()
    const flame = new THREE.Mesh(tongue, new THREE.MeshBasicMaterial({ color }))
    flame.position.set(x + offsetX, y + 0.125, z + offsetZ)
    flame.name = 'Flamme du foyer'
    kit.root.add(flame)
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Clairière du rituel d’Abengane'
  if (!onTerrain) terrain(kit)
  const trees = [
    [-4.85, 1.8, 5.85, 0.86],
    [-5.7, -0.74, 4.9, 0.48],
    [-4.55, -2.65, 5.35, 0.63],
    [-2.64, -4.25, 5.65, 0.72],
    [-0.93, -5.05, 4.85, 0.42],
    [0.76, -4.35, 5.12, 0.55],
    [2.65, -4.15, 5.4, 0.69],
    [4.52, -2.8, 4.85, 0.47],
    [5.74, -1.02, 4.58, 0.43],
    [5.3, 1.03, 3.65, 0.34],
  ] as const
  for (const [index, location] of trees.entries()) tree(kit, location, index)
  understory(kit)
  fire(kit)
  return kit.root
}
