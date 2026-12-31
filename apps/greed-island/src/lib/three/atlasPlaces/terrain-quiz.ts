import * as THREE from 'three'
import { atlasKit } from '@black-whale/island-kit/three/atlasKit'
import { buildTower } from './shiso'

type Kit = ReturnType<typeof atlasKit>
type Posture = 'standing' | 'kneeling' | 'seated'

const turn = Math.PI * 2
const smooth = THREE.MathUtils.smoothstep
const towerX = 7.5
const towerZ = -7.5

function ridge(x: number, z: number) {
  const edge = z + 11.6 + Math.sin(x * 0.42) * 0.7
  return Math.exp(-((edge / 1.8) ** 2)) * (0.87 + Math.cos(x * 0.57) * 0.45)
}

function groundHeight(x: number, z: number) {
  const crest = Math.exp(-(((x + 2.6) / 8.3) ** 2 + ((z - 3.5) / 3.2) ** 2))
  return crest * 0.71 + Math.sin(x * 0.24 + z * 0.43) * 0.09 + ridge(x, z)
}

function meadow(root: THREE.Group) {
  const positions = [0, groundHeight(0, 0), 0]
  const colors: number[] = []
  const faces: number[] = []
  const segments = 96
  const rings = 48
  const grass = new THREE.Color('#60873d')
  const lightGrass = new THREE.Color('#97b359')
  const earth = new THREE.Color('#c1ac81')
  const horizon = new THREE.Color('#788d98')
  const soil = new THREE.Color('#68553b')
  const pigment = new THREE.Color()

  function colorAt(x: number, z: number) {
    const patch = Math.sin(x * 0.73 + z * 0.66) * Math.cos(z * 0.58 - x * 0.28)
    const speckle = Math.sin(x * 2.8 - z * 2.3) * Math.sin(z * 2.9 + x)
    const bare = smooth(patch + speckle * 0.35, 0.71, 1)
    const shadeX = x - towerX - 2.9
    const shadeZ = z - towerZ + 0.95
    const shadow = Math.hypot((shadeX - shadeZ * 0.67) / 3.8, shadeZ / 1.23)
    pigment
      .copy(grass)
      .lerp(lightGrass, 0.47 + patch * 0.3 + speckle * 0.12)
      .lerp(earth, bare * 0.86)
      .lerp(horizon, smooth(ridge(x, z), 0.25, 1.28) * 0.85)
      .multiplyScalar(0.75 + smooth(shadow, 0.68, 1.08) * 0.25)
    colors.push(pigment.r, pigment.g, pigment.b)
  }

  colorAt(0, 0)
  for (let ring = 1; ring <= rings; ring += 1) {
    for (let index = 0; index < segments; index += 1) {
      const angle = (index / segments) * turn
      const radius = (ring / rings) * (1 + Math.cos(5 * angle) * 0.025)
      const x = Math.cos(angle) * radius * 17.8
      const z = Math.sin(angle) * radius * 14.6
      positions.push(x, groundHeight(x, z), z)
      colorAt(x, z)
      const current = 1 + (ring - 1) * segments + index
      const next = 1 + (ring - 1) * segments + ((index + 1) % segments)
      if (ring === 1) faces.push(0, next, current)
      else faces.push(current - segments, next, current, current - segments, next - segments, next)
    }
  }

  const rimStart = 1 + (rings - 1) * segments
  const baseStart = positions.length / 3
  const bottom = -0.5
  for (let index = 0; index < segments; index += 1) {
    const top = rimStart + index
    const a = baseStart + index
    const next = (index + 1) % segments
    const b = baseStart + next
    positions.push(positions[top * 3], bottom, positions[top * 3 + 2])
    colors.push(soil.r, soil.g, soil.b)
    faces.push(a, top, b, b, top, rimStart + next)
  }
  const baseCenter = positions.length / 3
  positions.push(0, bottom, 0)
  colors.push(soil.r, soil.g, soil.b)
  for (let index = 0; index < segments; index += 1) {
    faces.push(baseCenter, baseStart + index, baseStart + ((index + 1) % segments))
  }

  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    .setIndex(faces)
  geometry.computeVertexNormals()
  const field = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }),
  )
  field.receiveShadow = true
  root.add(field)
}

function grassTufts(root: THREE.Group) {
  const positions: number[] = []
  const colors: number[] = []
  const greens = ['#68883c', '#839c48', '#587835', '#97a956'].map((color) => new THREE.Color(color))
  for (let index = 0; index < 280; index += 1) {
    const angle = index * 2.39996323
    const radius = Math.sqrt((index + 0.5) / 280)
    const x = Math.cos(angle) * radius * 16.9
    const z = Math.sin(angle) * radius * 13.7
    if (Math.hypot((x + 2.1) / 2.3, (z - 3.4) / 1.4) < 1) continue
    const y = groundHeight(x, z)
    for (let blade = 0; blade < 4; blade += 1) {
      const heading = angle + (blade / 4) * turn
      const dx = Math.cos(heading)
      const dz = Math.sin(heading)
      const height = 0.12 + (1 + Math.sin(index * 2.9 + blade * 1.7)) * 0.075
      positions.push(
        x + dx * 0.025 - dz * 0.028,
        y - 0.035,
        z + dz * 0.025 + dx * 0.028,
        x + dx * 0.025 + dz * 0.028,
        y - 0.035,
        z + dz * 0.025 - dx * 0.028,
        x + dx * 0.15,
        y + height,
        z + dz * 0.15,
      )
      const green = greens[(index + blade) % greens.length]
      for (let vertex = 0; vertex < 3; vertex += 1) colors.push(green.r, green.g, green.b)
    }
  }
  const geometry = new THREE.BufferGeometry()
    .setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    .setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  root.add(
    new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1 }),
    ),
  )
}

function stones(kit: Kit) {
  const limestone = ['#a7a48a', '#b8af97', '#cdc3ad']
  const clusters = [
    [-5.7, 1.65, 0.61],
    [-0.5, 1.4, 0.43],
    [-3.6, 6.1, 0.24],
    [6.8, 4.7, 0.68],
    [11.5, -4.7, 0.55],
    [-9.3, -5.3, 0.32],
  ]
  for (const [index, [centerX, centerZ, scale]] of clusters.entries()) {
    for (let stone = 0; stone < 6; stone += 1) {
      const angle = index * 1.4 + stone * 2.4
      const distance = Math.sqrt(stone) * scale * 0.9
      const x = centerX + Math.cos(angle) * distance
      const z = centerZ + Math.sin(angle) * distance
      const size = scale * (1 - stone * 0.13)
      kit
        .ovoid(limestone[(index + stone) % limestone.length], [size, size * 0.58, size * 0.78], {
          at: [x, groundHeight(x, z) + size * 0.23, z],
          angular: true,
        })
        .rotation.set(0.09, angle, -0.16)
    }
  }
}

function reader({
  kit,
  x,
  z,
  posture,
  coat,
  scale,
}: {
  kit: Kit
  x: number
  z: number
  posture: Posture
  coat: string
  scale: number
}) {
  const y = groundHeight(x, z)
  const seat = posture === 'seated' ? 0.19 : posture === 'kneeling' ? 0.37 : 0.67
  const standing = posture === 'standing'
  const bookY = y + (seat + 0.25) * scale
  for (const side of [-1, 1]) {
    const leg = kit.ovoid(
      '#484958',
      [0.085 * scale, (standing ? 0.32 : 0.22) * scale, 0.09 * scale],
      { at: [x + side * scale * 0.085, y + seat * scale * 0.48, z + (standing ? 0 : 0.1 * scale)] },
    )
    leg.rotation.x = standing ? 0 : Math.PI / 3
  }
  kit.ovoid(coat, [0.2 * scale, 0.29 * scale, 0.135 * scale], {
    at: [x, y + (seat + 0.18) * scale, z],
  })
  kit.ovoid('#b59a79', [0.111 * scale, 0.136 * scale, 0.108 * scale], {
    at: [x, y + (seat + 0.55) * scale, z + 0.04 * scale],
  })
  for (const side of [-1, 1]) {
    kit.ovoid(coat, [0.061 * scale, 0.075 * scale, 0.136 * scale], {
      at: [x + side * 0.145 * scale, bookY - 0.034 * scale, z + 0.115 * scale],
    }).rotation.x = 0.46
    kit.box(
      '#dfcca1',
      [0.146 * scale, 0.025 * scale, 0.19 * scale],
      [x + side * 0.071 * scale, bookY, z + 0.2 * scale],
    ).rotation.z = side * 0.25
  }
}

export function build(onTerrain = false): THREE.Group {
  const kit = atlasKit()
  kit.root.name = 'Terrain herbeux du quiz'
  if (!onTerrain) meadow(kit.root)
  grassTufts(kit.root)
  stones(kit)

  const treeX = -10.6
  const treeZ = -3.1
  const treeY = groundHeight(treeX, treeZ)
  kit.tree([treeX, treeY, treeZ], 2.9, '#50793b')
  kit.ovoid('#608647', [0.68, 0.54, 0.65], {
    at: [treeX + 0.52, treeY + 2.26, treeZ],
    angular: true,
  })
  kit.ovoid('#466a39', [0.61, 0.54, 0.61], {
    at: [treeX - 0.45, treeY + 2.23, treeZ + 0.24],
    angular: true,
  })
  if (!onTerrain) {
    // The common shot fixes the view toward Shiso. Distances and group positions are schematic.
    const tower = buildTower()
    tower.name = 'Shiso à l’horizon'
    tower.position.set(towerX, groundHeight(towerX, towerZ) - 0.08, towerZ)
    tower.rotation.y = 0.39
    tower.scale.setScalar(0.41)
    kit.root.add(tower)
  }

  reader({ kit, x: -3.55, z: 3.45, posture: 'standing', coat: '#648555', scale: 0.91 })
  reader({ kit, x: -2.52, z: 3.89, posture: 'kneeling', coat: '#61809a', scale: 1 })
  reader({ kit, x: -1.6, z: 3.27, posture: 'seated', coat: '#a76562', scale: 0.88 })
  reader({ kit, x: -0.62, z: 3.51, posture: 'standing', coat: '#46546a', scale: 1.09 })
  for (const [x, z] of [
    [-7.1, -2],
    [2.4, -3.15],
    [6.9, 0.2],
  ]) {
    reader({ kit, x: x - 0.34, z, posture: 'seated', coat: '#827258', scale: 0.76 })
    reader({ kit, x: x + 0.36, z: z - 0.14, posture: 'kneeling', coat: '#696f8a', scale: 0.79 })
  }

  return kit.root
}
