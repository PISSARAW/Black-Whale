import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const TREE_X = 6.7
const TREE_Z = -5.3
const STONE = [0x827c6c, 0x8c8273, 0x918a7c, 0x7e8379, 0xa59b8c]
const GRASS = [0x777e56, 0x6a764f, 0x8d8963, 0x88895b]
const LEAVES = [0x565f3b, 0x656c44, 0x767c4d, 0x868a56, 0x969260]

function noise(seed: number) {
  const phase = Math.sin(seed * 73.831 + 1.917) * 43758.5453
  return phase - Math.floor(phase)
}

function palette(colours: readonly number[], seed: number) {
  return colours[Math.floor(noise(seed) * colours.length)]
}

function pathCenter(z: number) {
  return Math.sin(z * 0.21) * 0.52
}

function pathDistance(x: number, z: number) {
  return Math.abs(x - pathCenter(z))
}

function elevation(x: number, z: number) {
  const verge = THREE.MathUtils.smoothstep(pathDistance(x, z), 1.12, 3.2)
  const relief = Math.sin(x * 0.42) * 0.078 + Math.sin(z * 0.46 + x * 0.61) * 0.064
  return verge * relief
}

function terrain() {
  const geometry = new THREE.PlaneGeometry(34, 36, 76, 80).rotateX(-Math.PI / 2)
  const positions = geometry.getAttribute('position')
  const colours: number[] = []
  const soil = new THREE.Color(0xa49476)
  const meadow = new THREE.Color(0x747556)
  for (let index = 0; index < positions.count; index += 1) {
    const x = positions.getX(index)
    const z = positions.getZ(index)
    positions.setY(index, elevation(x, z))
    const edge = THREE.MathUtils.smoothstep(pathDistance(x, z), 0.8, 1.35)
    const shade = soil.clone().lerp(meadow, edge)
    shade.multiplyScalar(0.85 + noise(index) * 0.27)
    colours.push(shade.r, shade.g, shade.b)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  geometry.computeVertexNormals()
  const ground = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }))
  ground.name = 'cemetery-ground-and-footpath'
  ground.receiveShadow = true
  return ground
}

interface Marker {
  x: number
  z: number
  seed: number
  featured?: boolean
}

function markerProfile(width: number, height: number, style: number) {
  const half = width / 2
  const shoulder = height * (style < 0.55 ? 0.88 : 0.72)
  const profile = new THREE.Shape()
  profile.moveTo(-half, 0)
  profile.lineTo(half, 0)
  profile.lineTo(half * 0.94, shoulder)
  profile.quadraticCurveTo(half * 0.71, height, 0.02, height)
  profile.quadraticCurveTo(-half * 0.83, height, -half * 0.96, shoulder)
  profile.closePath()
  return profile
}

function addMarker(into: BanquetDetailBuilder, { x, z, seed, featured }: Marker) {
  const floor = elevation(x, z) - 0.012
  const width = featured ? 0.52 : 0.29 + noise(seed) * 0.19
  const height = featured ? 0.61 : 0.29 + noise(seed + 14) * 0.23
  const depth = 0.095 + noise(seed + 7) * 0.04
  const turn = featured ? -0.07 : (noise(seed + 27) - 0.5) * 0.15
  const rotation: Point3 = [0, turn, (noise(seed + 40) - 0.5) * 0.09]
  const profile = markerProfile(width, height, noise(seed + 2))
  const slab = new THREE.ExtrudeGeometry(profile, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 7,
    steps: 1,
  }).translate(0, 0, -depth / 2)
  into.add(slab, { at: [x, floor + 0.035, z], rotation, colour: palette(STONE, seed) })
  into.box([width * 1.22, 0.073, 0.28], {
    at: [x, floor + 0.035, z],
    rotation: [0, turn, 0],
    colour: featured ? 0x635f56 : 0x706c60,
  })
  for (const [line, fraction] of [0.47, 0.64, 0.77].entries()) {
    const lineLength = width * (0.32 + noise(seed + line * 3) * 0.25)
    into.box([lineLength, 0.009, 0.002], {
      at: [x + 0.014 * Math.cos(seed), floor + 0.035 + height * fraction, z + depth * 0.5 + 0.014],
      rotation,
      colour: featured ? 0x545047 : 0x686257,
    })
  }
  into.sphere([width * 0.7, 0.065, 0.38], {
    at: [x + 0.01, floor - 0.035, z + 0.21],
    colour: 0x6d6650,
  })
}

function graveRows(memorial: boolean) {
  const stones = new BanquetDetailBuilder(THREE)
  const rows = [8.2, 5.85, 3.5, 1.15, -1.2, -3.55, -5.9, -8.25]
  const columns = [-9.3, -7, -4.7, -2.4, 2.45, 4.65, 6.85, 9.05]
  rows.forEach((row, i) => {
    columns.forEach((column, j) => {
      const seed = i * 31 + j * 7
      if (column > 5 && row < -3) return
      if (column > 0 && column < 5 && row < 2 && row > -2) return
      addMarker(stones, {
        x: column + (noise(seed + 13) - 0.5) * 0.37,
        z: row + (noise(seed + 87) - 0.5) * 0.35,
        seed,
      })
    })
  })
  if (!memorial) addMarker(stones, { x: 2.55, z: -0.55, seed: 319, featured: true })
  return stones.finish('cemetery-aligned-graves')
}

function addFlowers(into: BanquetDetailBuilder) {
  const x = 2.73
  const z = -0.3
  const y = elevation(x, z)
  into.cylinder(
    { radius: 0.086, bottom: 0.059, height: 0.13, sides: 9 },
    {
      at: [x, y + 0.065, z],
      colour: 0x8c7864,
    },
  )
  for (let index = 0; index < 8; index += 1) {
    const angle = index * 2.399
    const radius = 0.07 + noise(index + 210) * 0.08
    const top: Point3 = [
      x + Math.cos(angle) * radius,
      y + 0.22 + noise(index + 102) * 0.16,
      z + Math.sin(angle) * radius,
    ]
    into.curve([[x, y + 0.11, z], [x, y + 0.19, z], top], 0.0045, {
      at: [0, 0, 0],
      colour: 0x5b7046,
    })
    into.sphere([0.038, 0.028, 0.038], {
      at: top,
      colour: palette([0xc3b88f, 0xd4cab0, 0xb38877], index + 10),
    })
    into.sphere([0.011, 0.013, 0.011], { at: [top[0], top[1] + 0.023, top[2]], colour: 0xb99c60 })
  }
}

function woodLink(
  into: BanquetDetailBuilder,
  { begin, end, lower, upper }: { begin: Point3; end: Point3; lower: number; upper: number },
  colour: number,
) {
  const from = new THREE.Vector3(...begin)
  const to = new THREE.Vector3(...end)
  const delta = to.clone().sub(from)
  const center = from.clone().lerp(to, 0.5)
  const orient = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    delta.clone().normalize(),
  )
  const angle = new THREE.Euler().setFromQuaternion(orient)
  into.cylinder(
    { radius: upper, bottom: lower, height: delta.length(), sides: 9 },
    {
      at: [center.x, center.y, center.z],
      rotation: [angle.x, angle.y, angle.z],
      colour,
    },
  )
}

function rootFlare(into: BanquetDetailBuilder) {
  for (let index = 0; index < 7; index += 1) {
    const angle = (index / 7) * Math.PI * 2 + noise(index + 73) * 0.41
    const x = Math.cos(angle)
    const z = Math.sin(angle)
    woodLink(
      into,
      {
        begin: [x * 0.15, 0.43, z * 0.15],
        end: [x * 1.22, -0.04, z * 1.22],
        lower: 0.23,
        upper: 0.035,
      },
      0x655643,
    )
  }
}

function canopy(into: BanquetDetailBuilder) {
  for (let index = 0; index < 94; index += 1) {
    const height = ((index + 0.5) / 94) * 2 - 1
    const angle = index * 2.39996
    const radial = Math.sqrt(1 - height * height) * (0.61 + 0.34 * noise(index + 557))
    const size = 0.44 + 0.51 * noise(index + 89)
    const x = Math.cos(angle) * radial * 2.82
    const z = Math.sin(angle) * radial * 2.61
    into.sphere([size * 1.22, size * 0.8, size], {
      at: [x + 0.2, 5.15 + height * 2.1, z],
      colour: palette(LEAVES, index + 25),
      rotation: [0, angle, 0],
    })
  }
}

function oldTree() {
  const tree = new BanquetDetailBuilder(THREE)
  const bark = 0x6d5b44
  rootFlare(tree)
  woodLink(tree, { begin: [0, -0.07, 0], end: [-0.08, 2.1, 0.06], lower: 0.51, upper: 0.31 }, bark)
  woodLink(
    tree,
    { begin: [-0.08, 2.1, 0.06], end: [0.19, 4.9, -0.18], lower: 0.32, upper: 0.13 },
    bark,
  )
  for (let index = 0; index < 7; index += 1) {
    const angle = index * 2.39996
    const x = Math.cos(angle)
    const z = Math.sin(angle)
    const fork: Point3 = [x * 1.22, 3.65 + noise(index) * 1.03, z * 1.12]
    woodLink(
      tree,
      {
        begin: [-0.08, 2.33 + index * 0.12, 0],
        end: fork,
        lower: 0.16,
        upper: 0.088,
      },
      palette([0x6d5b44, 0x74634d, 0x785f49], index),
    )
    woodLink(
      tree,
      {
        begin: fork,
        end: [x * 2.11, 5.2 + noise(index + 29) * 0.96, z * 2.11],
        lower: 0.092,
        upper: 0.022,
      },
      bark,
    )
  }
  canopy(tree)
  const group = tree.finish('cemetery-old-tree')
  group.position.set(TREE_X, elevation(TREE_X, TREE_Z), TREE_Z)
  return group
}

function vergeDressing(memorial: boolean) {
  const verge = new BanquetDetailBuilder(THREE)
  for (let index = 0; index < 670; index += 1) {
    const x = (noise(index + 2000) - 0.5) * 30
    const z = (noise(index * 3 + 2700) - 0.5) * 32
    if (pathDistance(x, z) < 1.29) continue
    if (memorial && Math.abs(x - 2.56) < 0.6 && Math.abs(z - 0.43) < 1) continue
    const height = 0.076 + noise(index + 302) * 0.134
    const colour = palette(GRASS, index + 19)
    const ground = elevation(x, z)
    for (const angle of [0.22, 1.65, 3.11]) {
      verge.cylinder(
        { radius: 0.003, bottom: 0.018, height, sides: 3 },
        {
          at: [x + Math.cos(angle) * 0.06, ground + height * 0.26, z + Math.sin(angle) * 0.05],
          rotation: [0.54 * Math.sin(angle), 0, 0.49 * Math.cos(angle)],
          colour,
        },
      )
    }
  }
  if (!memorial) addFlowers(verge)
  return verge.finish('cemetery-verge-and-flowers')
}

export function buildCemetery(memorial = false): THREE.Group {
  const group = new THREE.Group()
  group.name = 'meteor-city-cemetery'
  group.add(terrain(), graveRows(memorial), oldTree(), vergeDressing(memorial))
  return group
}

export function buildChurchyardGraves() {
  const stones = new BanquetDetailBuilder(THREE)
  const plots: readonly [number, number][] = [
    [2.28, 1.87],
    [3.42, 1.35],
    [3.93, 0.24],
    [3.83, -1.42],
    [2.41, -2.51],
    [3.67, -3.09],
    [-2.32, -0.36],
    [-3.44, -0.89],
    [-2.73, -2.75],
  ]
  plots.forEach(([x, z], index) => addMarker(stones, { x, z, seed: 338 + index * 19 }))
  addMarker(stones, { x: 2.55, z: -0.55, seed: 319, featured: true })
  addFlowers(stones)
  const group = new THREE.Group()
  group.name = 'meteor-city-churchyard-graves'
  group.add(stones.finish('churchyard-headstones-and-offerings'), oldTree())
  return group
}
