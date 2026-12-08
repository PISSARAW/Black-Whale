import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

type Random = () => number
type Position2 = readonly [number, number]

interface Heap {
  centre: Position2
  radii: Position2
  height: number
  tint: number
  density: number
}

interface Fragment {
  at: Point3
  rotation: Point3
  scale: number
  tint: number
}

const topSoil = 0x77705a
const hardpan = 0x625e50
const ink = 0x323732
const metal = 0x6a6860
const rubber = 0x353934
const rust = 0x8c644b
const salvage = [0x969184, 0x65706b, 0x826b58, 0x71665d, 0x8b8777, 0x566268, 0xa59575, 0x7d7e63]

// Draft blocking dimensions for the wide vistas and foot-level scenes in chapters 395–397.
const heaps: Heap[] = [
  { centre: [-9.6, -2.7], radii: [7.6, 9.0], height: 6.35, tint: 0x766c61, density: 230 },
  { centre: [9.5, -8.7], radii: [7.1, 12], height: 5.4, tint: 0x6d7060, density: 222 },
  { centre: [-8.7, 10.1], radii: [6.8, 8.7], height: 2.8, tint: 0x80715a, density: 125 },
  { centre: [9.6, 9.4], radii: [7.4, 9.5], height: 3.8, tint: 0x736956, density: 145 },
  { centre: [-17, -16], radii: [12.5, 10.8], height: 8.1, tint: 0x70695e, density: 148 },
  { centre: [18.5, -20.5], radii: [11, 12.5], height: 8.4, tint: 0x777265, density: 148 },
  { centre: [-9.1, -28], radii: [11.2, 13.2], height: 6.8, tint: 0x7f7766, density: 116 },
  { centre: [10.5, -33], radii: [12, 12], height: 7.3, tint: 0x777268, density: 116 },
  { centre: [-25, -36], radii: [12, 12], height: 9.4, tint: 0x7c7468, density: 65 },
  { centre: [28, -38], radii: [14, 14], height: 9.8, tint: 0x777568, density: 62 },
]

function sequence(seed: number): Random {
  let state = seed
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function trackCentre(z: number) {
  return 0.84 * Math.sin(z * 0.12) - 0.32 * Math.sin(z * 0.25)
}

function slope(radius: number, angle: number) {
  const crown = Math.pow(Math.max(0, 1 - radius * radius), 1.38)
  const ridges = Math.sin(angle * 3.0 + 1.0) * 0.16 + Math.cos(angle * 7.0 - radius * 9.0) * 0.085
  return crown * (1 + ridges * Math.min(1, radius * 3.5))
}

function heapPoint(heap: Heap, radius: number, angle: number): Point3 {
  const x = heap.centre[0] + Math.cos(angle) * radius * heap.radii[0]
  const z = heap.centre[1] + Math.sin(angle) * radius * heap.radii[1]
  const clearance = THREE.MathUtils.smoothstep(Math.abs(x - trackCentre(z)), 2.25, 4.2)
  return [x, heap.height * slope(radius, angle) * clearance, z]
}

// Blend a walkable ledge into the crown for the lateral entrance shot.
function ridgeGrade([x, height, z]: Point3): Point3 {
  const { smoothstep, lerp } = THREE.MathUtils
  const ends = smoothstep(x, -15.1, -13.5) * (1 - smoothstep(x, -9.35, -8.45))
  const width = 1 - smoothstep(Math.abs(z + 2.48), 0.68, 1.75)
  const grade = lerp(5.72, 6.33, smoothstep(x, -13.4, -9.55))
  return [x, lerp(height, grade, ends * width), z]
}

function heapSurface(heap: Heap, options: { random: Random; ridgePath: boolean }) {
  const { random, ridgePath } = options
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = []
  const indices: number[] = []
  const rings = 10
  const spokes = 36
  for (let ring = 0; ring <= rings; ring++) {
    for (let spoke = 0; spoke < spokes; spoke++) {
      const angle = ((spoke + (ring % 2) * 0.25) / spokes) * Math.PI * 2
      const radius = ring === rings ? 1 : (ring + 0.07 + random() * 0.62) / rings
      const point = heapPoint(heap, radius, angle)
      positions.push(...(ridgePath ? ridgeGrade(point) : point))
      if (ring === rings) continue
      const start = ring * spokes + spoke
      const next = ring * spokes + ((spoke + 1) % spokes)
      indices.push(start, start + spokes, next + spokes, start, next + spokes, next)
    }
  }
  positions.push(heap.centre[0], heap.height, heap.centre[1])
  for (let spoke = 0; spoke < spokes; spoke++) {
    indices.push(positions.length / 3 - 1, spoke, (spoke + 1) % spokes)
  }
  // XZ rings are counter-clockwise when seen from below.
  for (let index = 0; index < indices.length; index += 3) {
    const second = indices[index + 1]
    indices[index + 1] = indices[index + 2]
    indices[index + 2] = second
  }
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  const flat = geometry.toNonIndexed()
  geometry.dispose()
  flat.computeVertexNormals()
  return flat
}

function addHardpan(into: BanquetDetailBuilder, random: Random) {
  into.box([94, 0.5, 108], { at: [0, -0.25, -12], colour: hardpan })
  const strip = Array.from({ length: 60 }, (_, index) => {
    const z = 29 - index * 1.4
    return { z, x: trackCentre(z), width: 2.1 + random() * 0.7 }
  })
  const track: Position2[] = [
    ...strip.map(({ x, width, z }): Position2 => [x - width, z]),
    ...[...strip].reverse().map(({ x, width, z }): Position2 => [x + width, z]),
  ]
  into.polygon(track, { at: [0, 0.003, 0], colour: topSoil })
  for (let index = 0; index < 205; index++) {
    const z = 26 - random() * 78
    const x = trackCentre(z) + (random() > 0.5 ? 1 : -1) * (0.9 + random() * 0.38)
    const length = 0.18 + random() * 1.35
    into.box([0.025 + random() * 0.1, 0.002, length], {
      at: [x, 0.007, z],
      rotation: [0, (random() - 0.5) * 0.23, 0],
      colour: index % 4 === 0 ? 0x8e8165 : 0x6b634f,
    })
  }
}

function crushedSlab(into: BanquetDetailBuilder, item: Fragment) {
  const { at, rotation, scale, tint } = item
  const geometry = new THREE.DodecahedronGeometry(scale * 0.67, 0).scale(1.3, 0.37, 0.74)
  into.add(geometry, { at, rotation, colour: tint })
}

function brokenCrate(into: BanquetDetailBuilder, item: Fragment) {
  const { at, rotation, scale, tint } = item
  into.box([scale * 1.16, scale * 0.42, scale * 0.7], { at, rotation, colour: tint })
  into.box([scale * 1.2, scale * 0.12, scale * 0.74], {
    at: [at[0], at[1] + scale * 0.09, at[2]],
    rotation: [rotation[0], rotation[1] + 0.12, rotation[2]],
    colour: metal,
  })
}

function foldedSheet(into: BanquetDetailBuilder, item: Fragment) {
  const { at, rotation, scale, tint } = item
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      [
        -0.65, -0.065, 0.53, 0.13, 0.05, 0.56, 0.62, -0.085, 0.39, -0.58, -0.085, -0.42, 0.06, 0.2,
        -0.36, 0.54, 0.02, -0.55,
      ],
      3,
    ),
  )
  geometry.setIndex([0, 1, 4, 0, 4, 3, 1, 2, 5, 1, 5, 4, 4, 1, 0, 3, 4, 0, 5, 2, 1, 4, 5, 1])
  geometry.computeVertexNormals()
  geometry.scale(scale, scale, scale)
  into.add(geometry, { at, rotation, colour: tint })
}

function tyre(into: BanquetDetailBuilder, item: Fragment) {
  const { scale, at, rotation } = item
  into.ring({ radius: scale * 0.41, tube: scale * 0.105 }, { at, rotation, colour: rubber })
}

function steelDrum(into: BanquetDetailBuilder, item: Fragment) {
  const { at, rotation, scale, tint } = item
  into.cylinder(
    { radius: scale * 0.35, height: scale * 0.74, sides: 10 },
    {
      at,
      rotation,
      colour: tint,
    },
  )
  into.cylinder(
    { radius: scale * 0.357, height: scale * 0.16, sides: 10 },
    {
      at,
      rotation,
      colour: rust,
    },
  )
}

function tornSack(into: BanquetDetailBuilder, item: Fragment) {
  const { at, rotation, scale, tint } = item
  into.add(new THREE.IcosahedronGeometry(scale * 0.5, 0).scale(1.2, 0.65, 0.91), {
    at,
    rotation,
    colour: tint,
  })
}

const fragmentTypes = [
  crushedSlab,
  brokenCrate,
  foldedSheet,
  tornSack,
  brokenCrate,
  foldedSheet,
  tyre,
  steelDrum,
]

function crossesRidgePath([x, , z]: Point3, scale: number) {
  return x > -14.6 && x < -8.1 && z > -3.32 && z < 2.4 && scale > 0.3
}

function decorateHeap(
  into: BanquetDetailBuilder,
  heap: Heap,
  options: { random: Random; ridgePath: boolean },
) {
  const { random } = options
  const ridgePath = options.ridgePath && heap === heaps[0]
  into.add(heapSurface(heap, { random, ridgePath }), { at: [0, 0, 0], colour: heap.tint })
  for (let index = 0; index < heap.density; index++) {
    const radius = Math.sqrt(random()) * 1.01
    const angle = random() * Math.PI * 2
    const at = heapPoint(heap, radius, angle)
    const scale = 0.19 + Math.pow(random(), 1.6) * (heap.height > 4 ? 1.9 : 1.2)
    if (Math.abs(at[0] - trackCentre(at[2])) < 2.35 + scale * 0.6) continue
    const rotation: Point3 = [
      (random() - 0.5) * 1.6,
      random() * Math.PI * 2,
      (random() - 0.5) * 1.5,
    ]
    const tint = salvage[Math.floor(random() * salvage.length)]
    const draw = fragmentTypes[Math.floor(random() * fragmentTypes.length)]
    if (ridgePath && crossesRidgePath(at, scale)) continue
    draw(into, { at: [at[0], at[1] + scale * 0.08, at[2]], rotation, scale, tint })
  }
}

function roadside(into: BanquetDetailBuilder, random: Random) {
  for (let index = 0; index < 145; index++) {
    const z = 24 - random() * 65
    const side = index % 2 === 0 ? 1 : -1
    const x = trackCentre(z) + side * (2.31 + random() * 2.95)
    const rotation: Point3 = [(random() - 0.5) * 0.6, random() * 6.28, 0]
    const tint = salvage[index % salvage.length]
    const scale = 0.11 + Math.pow(random(), 2) * 0.73
    fragmentTypes[index % fragmentTypes.length](into, { at: [x, 0.035, z], tint, scale, rotation })
  }
}

function abandonedMonitor(into: BanquetDetailBuilder, at: Point3) {
  const [x, y, z] = at
  into.box([0.66, 0.53, 0.61], { at: [x, y + 0.24, z], colour: 0x7c8274 })
  into.box([0.57, 0.44, 0.022], { at: [x, y + 0.26, z + 0.31], colour: ink })
  into.box([0.47, 0.35, 0.025], { at: [x - 0.027, y + 0.277, z + 0.325], colour: 0x3e5554 })
  into.box([0.013, 0.31, 0.019], {
    at: [x + 0.012, y + 0.27, z + 0.342],
    rotation: [0, 0, -0.38],
    colour: 0x8b9490,
  })
  into.box([0.06, 0.024, 0.027], { at: [x + 0.236, y + 0.112, z + 0.33], colour: 0x9e9d8e })
}

function foregroundSalvage(into: BanquetDetailBuilder) {
  abandonedMonitor(into, [-3.48, 0.32, 4.05])
  abandonedMonitor(into, [3.72, 0.13, -1.6])
  tyre(into, {
    at: [-3.44, 0.25, 3.32],
    rotation: [1.32, 0.32, 0.1],
    scale: 0.97,
    tint: rubber,
  })
  steelDrum(into, {
    at: [3.35, 0.43, 4.66],
    rotation: [0.07, 0, 0.2],
    scale: 1.12,
    tint: 0x75796a,
  })
  const pallet: Point3 = [-3.43, 0.11, 4.73]
  for (let slat = 0; slat < 5; slat++) {
    into.box([1.62, 0.059, 0.11], {
      at: [pallet[0], pallet[1] + slat * 0.027, pallet[2] + slat * 0.14],
      rotation: [0.1, -0.16, -0.11],
      colour: slat % 2 === 0 ? 0x8d755a : 0x76694f,
    })
  }
}

export function buildDump(ridgePath = false): THREE.Group {
  const into = new BanquetDetailBuilder(THREE)
  const random = sequence(395127)
  addHardpan(into, random)
  for (const heap of heaps) decorateHeap(into, heap, { random, ridgePath })
  roadside(into, random)
  foregroundSalvage(into)
  return into.finish('meteor-city-dump')
}
