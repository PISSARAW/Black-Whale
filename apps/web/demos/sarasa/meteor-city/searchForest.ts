import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const BARK = [0x554339, 0x665148, 0x5b4c42, 0x746458, 0x49453a]
const CROWN = [0x3e4c34, 0x49583c, 0x515e3c, 0x60674a, 0x73754e]
const GROUND_COVER = [0x536043, 0x626e4e, 0x6a714d, 0x775b41, 0x76664a]
const PATH_COLOUR = new THREE.Color(0x91806a)
const SOIL_COLOUR = new THREE.Color(0x554a39)
const HERO_TRUNK: Point3 = [-4.7, 0, -13.1]

function random(seed: number) {
  const phase = Math.sin(seed * 59.14 + 17.31) * 43758.5453
  return phase - Math.floor(phase)
}

function swatch(palette: readonly number[], seed: number) {
  return palette[Math.floor(random(seed) * palette.length)]
}

function pathCenter(z: number) {
  return 0.72 * Math.sin((z + 10) * 0.108) + 0.3 * Math.sin(z * 0.21)
}

function clearingExtent(x: number, z: number) {
  return Math.hypot((x - 0.25) / 4.12, (z + 13.25) / 5.42)
}

function pathDistance(x: number, z: number) {
  return Math.abs(x - pathCenter(z))
}

function level(x: number, z: number) {
  const verge = THREE.MathUtils.smoothstep(pathDistance(x, z), 1.22, 3.9)
  const rim = THREE.MathUtils.smoothstep(clearingExtent(x, z), 0.85, 1.6)
  return verge * rim * (0.32 * Math.sin(x * 0.35 + z * 0.14) + 0.19 * Math.cos(z * 0.61))
}

function groundColour(x: number, z: number, grit: number) {
  const lanes = z > 7 ? 1.42 : 1.09
  const trail = THREE.MathUtils.smoothstep(pathDistance(x, z), lanes * 0.78, lanes * 1.45)
  const clearing = THREE.MathUtils.smoothstep(clearingExtent(x, z), 0.48, 1.05)
  const shade = PATH_COLOUR.clone().lerp(SOIL_COLOUR, trail * Math.max(clearing, 0.39))
  const wheelTrack = Math.abs(pathDistance(x, z) - 0.66)
  const rut = z > 6 && wheelTrack < 0.17 ? 0.84 : 1
  return shade.multiplyScalar(rut * (0.84 + grit * 0.26))
}

function ground() {
  const geometry = new THREE.PlaneGeometry(61, 76, 122, 152)
    .rotateX(-Math.PI / 2)
    .translate(0, 0, -10)
  const positions = geometry.getAttribute('position')
  const colours: number[] = []
  for (let i = 0; i < positions.count; i += 1) {
    const x = positions.getX(i)
    const z = positions.getZ(i)
    positions.setY(i, level(x, z))
    const colour = groundColour(x, z, random(i + 100))
    colours.push(colour.r, colour.g, colour.b)
  }
  geometry.computeVertexNormals()
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }))
  mesh.receiveShadow = true
  mesh.name = 'search-forest-trail-and-clearing'
  return mesh
}

interface Limb {
  from: Point3
  to: Point3
  bottom: number
  top: number
  colour: number
  sides?: number
}

function limb(into: BanquetDetailBuilder, spec: Limb) {
  const start = new THREE.Vector3(...spec.from)
  const end = new THREE.Vector3(...spec.to)
  const slope = end.clone().sub(start)
  const middle = start.lerp(end, 0.5)
  const geometry = new THREE.CylinderGeometry(
    spec.top,
    spec.bottom,
    slope.length(),
    spec.sides ?? 7,
  )
  geometry.applyQuaternion(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), slope.normalize()),
  )
  into.add(geometry, { at: [middle.x, middle.y, middle.z], colour: spec.colour })
}

interface Tree {
  x: number
  z: number
  height: number
  radius: number
  seed: number
}

function buttresses(
  into: BanquetDetailBuilder,
  tree: Tree,
  terrain: { base: number; groundAt: typeof level },
) {
  const { base, groundAt } = terrain
  const count = tree.radius > 0.52 ? 7 : 4
  for (let i = 0; i < count; i += 1) {
    const a = (i * Math.PI * 2) / count + random(tree.seed + i)
    const reach = tree.radius * (2.1 + random(tree.seed - i * 7) * 2.2)
    const x = tree.x + Math.cos(a) * reach
    const z = tree.z + Math.sin(a) * reach
    limb(into, {
      from: [tree.x, base + tree.radius * (1.13 + random(i) * 0.5), tree.z],
      to: [x, groundAt(x, z) - 0.05, z],
      bottom: tree.radius * 0.5,
      top: tree.radius * 0.1,
      colour: swatch(BARK, tree.seed + i),
    })
  }
}

function bole(into: BanquetDetailBuilder, tree: Tree, base: number) {
  const { x, z, height, radius, seed } = tree
  const sway = (random(seed + 83) - 0.5) * 0.84
  const bark = swatch(BARK, seed)
  limb(into, {
    from: [x, base - 0.075, z],
    to: [x + sway * 0.27, base + height * 0.26, z + sway * 0.2],
    bottom: radius * 1.15,
    top: radius * 0.68,
    colour: bark,
    sides: 10,
  })
  limb(into, {
    from: [x + sway * 0.27, base + height * 0.26, z + sway * 0.2],
    to: [x + sway, base + height, z + sway * 0.4],
    bottom: radius * 0.68,
    top: radius * 0.18,
    colour: bark,
    sides: 10,
  })
}

function barkRidges(into: BanquetDetailBuilder, tree: Tree, base: number) {
  const { x, z, seed, radius, height } = tree
  for (let i = 0; i < 10; i += 1) {
    const angle = i * 0.628 + random(seed - i) * 0.46
    const dx = Math.cos(angle)
    const dz = Math.sin(angle)
    limb(into, {
      from: [x + dx * radius * 1.08, base + 0.12, z + dz * radius * 1.07],
      to: [x + dx * radius * 0.61, base + height * 0.24, z + dz * radius * 0.62],
      bottom: radius * (0.09 + random(seed + i) * 0.1),
      top: radius * 0.05,
      colour: swatch(BARK, seed + i * 3),
      sides: 5,
    })
  }
}

function crown(into: BanquetDetailBuilder, tree: Tree, base: number) {
  const { x, z, height, radius, seed } = tree
  for (let i = 0; i < 5; i += 1) {
    const angle = i * 1.256 + random(seed + 81) * 2.4
    const reach = height * (0.11 + 0.09 * random(seed + i * 4))
    const twig: Point3 = [
      x + Math.cos(angle) * reach,
      base + height * (0.78 + 0.15 * random(seed - i)),
      z + Math.sin(angle) * reach,
    ]
    limb(into, {
      from: [x, base + height * (0.57 + 0.1 * random(seed + i)), z],
      to: twig,
      bottom: radius * 0.47,
      top: radius * 0.13,
      colour: swatch(BARK, seed),
    })
    const spread = height * (0.115 + random(seed + i + 9) * 0.06)
    const foliage = new THREE.IcosahedronGeometry(1, 1).scale(spread, spread * 0.65, spread * 0.92)
    into.add(foliage, {
      at: [twig[0], twig[1] + spread * 0.35, twig[2]],
      rotation: [angle * 0.45, angle, angle * 0.1],
      colour: swatch(CROWN, seed + i * 12),
    })
  }
  const cap = height * 0.174
  into.add(new THREE.IcosahedronGeometry(1, 1).scale(cap, cap * 0.69, cap), {
    at: [x, base + height, z],
    colour: swatch(CROWN, seed + 7),
  })
}

export function addTree(into: BanquetDetailBuilder, tree: Tree, groundAt = level) {
  const base = groundAt(tree.x, tree.z)
  buttresses(into, tree, { base, groundAt })
  bole(into, tree, base)
  crown(into, tree, base)
  if (tree.radius >= 0.5) barkRidges(into, tree, base)
}

function forestStands() {
  const into = new BanquetDetailBuilder(THREE)
  for (let row = 0; row < 17; row += 1) {
    for (let column = 0; column < 16; column += 1) {
      const seed = row * 73 + column * 11
      const x = (column - 7.5) * 3.57 + (random(seed + 5) - 0.5) * 2.84
      const z = 12.8 - row * 3.58 + (random(seed + 9) - 0.5) * 2.81
      if (pathDistance(x, z) < 2.12 || clearingExtent(x, z) < 1.26) continue
      if (z > 7.8 && Math.abs(x) < 7.3) continue
      if (Math.hypot(x - HERO_TRUNK[0], z - HERO_TRUNK[2]) < 3.15) continue
      addTree(into, {
        x,
        z,
        seed,
        height: 7.9 + random(seed + 15) * 5.8,
        radius: 0.25 + random(seed + 25) * 0.35,
      })
    }
  }
  const stand = into.finish('search-forest-tall-deciduous-stands')
  setShadows(stand)
  return stand
}

function discoveryTree() {
  const into = new BanquetDetailBuilder(THREE)
  const [x, , z] = HERO_TRUNK
  addTree(into, { x, z, height: 13.4, radius: 0.93, seed: 993 })
  addTree(into, { x: 4.8, z: -16.3, height: 11.84, radius: 0.71, seed: 160 })
  const beam: Point3[] = [
    [x + 0.12, 3.02, z - 0.02],
    [-2.9, 3.64, -13.43],
    [-1.12, 3.9, -13.46],
    [0.83, 4.06, -13.23],
    [2.83, 4.17, -12.56],
  ]
  for (let i = 1; i < beam.length; i += 1) {
    limb(into, {
      from: beam[i - 1]!,
      to: beam[i]!,
      bottom: 0.43 - i * 0.073,
      top: 0.43 - (i + 1) * 0.073,
      colour: swatch(BARK, 31 + i),
      sides: 10,
    })
  }
  limb(into, {
    from: beam[3]!,
    to: [1.71, 5.97, -14.62],
    bottom: 0.19,
    top: 0.056,
    colour: BARK[1]!,
  })
  limb(into, {
    from: beam[2]!,
    to: [-0.38, 5.07, -11.76],
    bottom: 0.17,
    top: 0.043,
    colour: BARK[2]!,
  })
  const tree = into.finish('search-forest-discovery-tree-and-low-branch')
  setShadows(tree)
  return tree
}

function deadwood() {
  const into = new BanquetDetailBuilder(THREE)
  const logEnd: Point3 = [-2.28, 0.56, -18.85]
  limb(into, {
    from: [-10.2, 0.81, -20.95],
    to: logEnd,
    bottom: 0.74,
    top: 0.48,
    colour: 0x493f32,
    sides: 11,
  })
  limb(into, {
    from: [-2.39, 0.56, -18.88],
    to: logEnd,
    bottom: 0.39,
    top: 0.39,
    colour: 0x887358,
    sides: 11,
  })
  limb(into, {
    from: [-6.4, 0.85, -19.96],
    to: [-5.47, 1.43, -21.2],
    bottom: 0.24,
    top: 0.08,
    colour: 0x544538,
  })
  into.cylinder(
    { radius: 0.48, bottom: 0.74, height: 1.21, sides: 9 },
    { at: [7.6, 0.37, -20.1], rotation: [0.11, 0.32, 0.14], colour: 0x4c4335 },
  )
  into.cylinder(
    { radius: 0.36, height: 0.021, sides: 9 },
    { at: [7.52, 0.972, -20.05], rotation: [0.11, 0.32, 0.14], colour: 0x8e795b },
  )
  const wood = into.finish('search-forest-fallen-tree-and-stump')
  setShadows(wood)
  return wood
}

export function grassTuft(into: BanquetDetailBuilder, at: Point3, seed: number) {
  const vertices: number[] = []
  for (let i = 0; i < 6; i += 1) {
    const angle = i * 1.047 + random(seed - i) * 0.62
    const reach = 0.1 + random(seed + i) * 0.36
    const x = Math.cos(angle) * reach
    const z = Math.sin(angle) * reach
    vertices.push(-z * 0.17, 0, x * 0.17, z * 0.17, 0, -x * 0.17, x, reach * 0.67, z)
    vertices.push(z * 0.17, 0, -x * 0.17, -z * 0.17, 0, x * 0.17, x, reach * 0.67, z)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.computeVertexNormals()
  into.add(geometry, { at, colour: swatch(GROUND_COVER, seed) })
}

function floorDressing() {
  const into = new BanquetDetailBuilder(THREE)
  for (let i = 0; i < 680; i += 1) {
    const seed = i * 9 + 31
    const x = (random(seed) - 0.5) * 46
    const z = 15 - random(seed + 209) * 48
    const y = level(x, z)
    if (pathDistance(x, z) > 1.65 && clearingExtent(x, z) > 0.86) {
      grassTuft(into, [x, y + 0.015, z], seed)
    }
    const size = 0.027 + random(seed + 8) * 0.11
    into.add(new THREE.IcosahedronGeometry(1, 0).scale(size * 1.4, size * 0.29, size), {
      at: [x, y + 0.016, z],
      rotation: [0, seed, 0],
      colour: swatch(GROUND_COVER, seed + 2),
    })
  }
  const litter = into.finish('search-forest-verge-and-leaf-litter')
  litter.traverse((part) => {
    if (part instanceof THREE.Mesh) part.receiveShadow = true
  })
  return litter
}

function setShadows(group: THREE.Group) {
  group.traverse((part) => {
    if (!(part instanceof THREE.Mesh)) return
    part.castShadow = true
    part.receiveShadow = true
  })
}

export function buildSearchForest(): THREE.Group {
  const scene = new THREE.Group()
  scene.name = 'meteor-city-search-forest'
  scene.add(ground(), forestStands(), discoveryTree(), deadwood(), floorDressing())

  const branch = new THREE.Object3D()
  branch.name = 'search-forest-low-branch-mark'
  branch.position.set(-0.74, 3.94, -13.42)
  const meeting = new THREE.Object3D()
  meeting.name = 'search-forest-trail-meeting-mark'
  meeting.position.set(pathCenter(-27.3), 0, -27.3)
  scene.add(branch, meeting)
  return scene
}
