import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const plant = {
  ground: 0x827568,
  concrete: 0x9d9382,
  mortar: 0xae8e76,
  brick: 0x975e49,
  variation: [0x875341, 0x9a6751, 0xa86a50, 0x8e5846],
  metal: 0x4c5758,
  charcoal: 0x353e3e,
  roof: 0x6e7470,
  door: 0x6e7d77,
  wood: 0x86694c,
  window: 0x626e64,
} as const

function brickWorkshop(into: BanquetDetailBuilder): void {
  const endZ = -11.42
  into.box([24.4, 5.4, 0.39], { at: [0, 2.7, endZ], colour: plant.brick })
  for (const x of [-12.2, 12.2]) {
    into.box([0.38, 5.4, 11.4], { at: [x, 2.7, -5.8], colour: plant.brick })
  }
  into.box([24.4, 1.64, 0.38], { at: [0, 4.58, -0.17], colour: plant.brick })
  for (const x of [-12.15, -4.18, 4.18, 12.15]) {
    into.box([0.65, 3.78, 0.55], { at: [x, 1.89, -0.12], colour: plant.mortar })
  }
  into.box([16.4, 3.77, 0.31], { at: [0, 1.885, -0.11], colour: plant.brick })
  into.box([4.3, 3.35, 0.15], { at: [8.14, 1.675, -0.15], colour: plant.door })
  for (let row = 0; row < 17; row += 1) {
    for (let index = 0; index < 24; index += 1) {
      const x = (index - 11.5) * 0.655 + (row % 2) * 0.31
      const y = 0.2 + row * 0.217
      into.box([0.63, 0.198, 0.045], {
        at: [x, y, 0.068],
        colour: plant.variation[(index * 7 + row * 5 + (index % 5)) % plant.variation.length],
      })
    }
  }
  into.box([24.9, 0.13, 0.71], { at: [0, 3.78, -0.06], colour: plant.concrete })
  into.box([4.93, 0.06, 3.15], { at: [-8.15, 0.032, 0.17], colour: plant.concrete })
  into.box([3.2, 0.11, 0.2], { at: [-8.16, 3.67, -0.1], colour: plant.metal })
}

function roofAndChimney(into: BanquetDetailBuilder): void {
  const roofSlope = -Math.atan2(1.48, 4.05)
  for (const x of [-8.2, 0, 8.2]) {
    into.box([8.33, 0.2, 11.95], { at: [x, 5.32, -5.85], colour: plant.charcoal })
    into.box([4.49, 0.17, 11.98], {
      at: [x - 1.93, 6.12, -5.85],
      rotation: [0, 0, roofSlope],
      colour: plant.roof,
    })
    into.box([1.54, 1.57, 0.098], { at: [x - 3.23, 6.12, 0.14], colour: plant.metal })
    into.box([1.19, 1.09, 0.1], { at: [x - 3.24, 6.05, 0.2], colour: plant.window })
    for (const change of [-0.31, 0.31]) {
      into.box([0.045, 1.1, 0.105], { at: [x - 3.24 + change, 6.06, 0.21], colour: plant.metal })
    }
  }
  into.box([1.32, 12.4, 1.32], { at: [9.56, 6.2, -10.36], colour: 0x885641 })
  for (const y of [5.15, 8.9, 11.9, 12.38]) {
    into.box([1.48, 0.22, 1.48], { at: [9.56, y, -10.36], colour: plant.mortar })
  }
}

function equipment(into: BanquetDetailBuilder): void {
  const binPositions: Point3[] = [
    [-10.05, 0, -4.95],
    [-6.4, 0, -5.79],
    [8.95, 0, 4.8],
    [10.69, 0, 6.3],
    [9.95, 0, 8.2],
  ]
  binPositions.forEach(([x, y, z], index) => {
    into.box([0.94, 0.68, 0.84], { at: [x, y + 0.34, z], colour: plant.wood })
    for (const offset of [-0.26, 0.26]) {
      into.box([0.105, 0.71, 0.89], {
        at: [x + offset, y + 0.355, z],
        colour: index % 2 ? plant.metal : plant.charcoal,
      })
    }
  })
  for (const x of [-10.36, -6.21]) {
    into.box([1.2, 0.87, 2.2], { at: [x, 0.43, -8.25], colour: plant.metal })
    into.box([1.04, 0.26, 2.14], { at: [x, 0.98, -8.25], colour: plant.wood })
    into.cylinder(
      { radius: 0.29, height: 1.06, sides: 10 },
      {
        at: [x, 1.45, -8.69],
        colour: plant.charcoal,
      },
    )
  }
  for (const x of [7.6, 9.0, 10.4]) {
    into.cylinder(
      { radius: 0.44, height: 0.84, sides: 12 },
      {
        at: [x, 0.42, 2.9],
        colour: 0x776451,
      },
    )
    into.cylinder(
      { radius: 0.46, height: 0.1, sides: 12 },
      {
        at: [x, 0.79, 2.9],
        colour: plant.metal,
      },
    )
  }
}

function yard(into: BanquetDetailBuilder): void {
  into.box([43.5, 0.34, 41.1], { at: [0, -0.17, 2], colour: plant.ground })
  into.box([25.7, 0.021, 16.7], { at: [0, 0.012, 8.43], colour: 0x918576 })
  into.box([24.05, 0.028, 11.06], { at: [0, 0.015, -5.72], colour: 0x777165 })
  for (let row = 0; row < 9; row += 1) {
    into.box([24.9, 0.008, 0.024], { at: [0, 0.027, 1.05 + row * 1.74], colour: 0x70685e })
  }
  for (const x of [-14.45, 14.45]) {
    into.box([0.34, 0.44, 17.7], { at: [x, 0.22, 7.59], colour: plant.mortar })
    for (let post = 0; post <= 9; post += 1) {
      into.box([0.135, 1.48, 0.135], {
        at: [x, 0.96, -0.92 + post * 1.92],
        colour: plant.metal,
      })
    }
    for (const y of [0.73, 1.49]) {
      into.box([0.063, 0.055, 17.7], { at: [x, y, 7.59], colour: plant.metal })
    }
  }
}

export function buildFactory(): THREE.Group {
  const into = new BanquetDetailBuilder(THREE)
  yard(into)
  brickWorkshop(into)
  roofAndChimney(into)
  equipment(into)
  return into.finish('meteor-city-neighborhood-factory')
}

const valley = {
  earth: 0x5c6555,
  road: 0x5f625e,
  shoulder: 0x8b8776,
  path: 0x9b947b,
  bark: 0x5c5343,
  needle: [0x32443b, 0x415647, 0x4e6050, 0x526755, 0x66765e],
  brush: [0x64745b, 0x68765b, 0x7d855f],
  metal: 0x485453,
  timber: 0x827057,
} as const

type Sample = (x: number, z: number) => number

const valleyHeight: Sample = (x, z) => {
  const roadCenter = -5.9 + Math.sin(z * 0.081) * 1.28
  const shoulderDistance = Math.abs(x - roadCenter) - 3.05
  const hills = Math.max(0, shoulderDistance) * 0.23
  const waves = Math.sin(z * 0.091 + x * 0.34) * 0.47 + Math.cos(z * 0.146 - x * 0.15) * 0.43
  const pathCut = 1 - Math.exp(-((z - 4.1 + (x + 2.6) * 0.19) ** 2) * 0.24)
  const eastern = THREE.MathUtils.smoothstep(x, -2.7, 11)
  return (
    Math.max(0, hills + waves * Math.min(1, Math.max(0, shoulderDistance))) *
    THREE.MathUtils.lerp(pathCut, 1, eastern)
  )
}

function valleyTerrain(into: BanquetDetailBuilder): void {
  const geometry = new THREE.PlaneGeometry(61, 88, 52, 72)
  geometry.rotateX(-Math.PI / 2)
  const positions = geometry.getAttribute('position')
  for (let i = 0; i < positions.count; i += 1) {
    positions.setY(i, valleyHeight(positions.getX(i), positions.getZ(i)) - 0.04)
  }
  geometry.computeVertexNormals()
  into.add(geometry, { at: [0, 0, 0], colour: valley.earth })
}

function ribbon(options: {
  center: (distance: number) => number
  length: readonly [number, number]
  width: number
  across: 'x' | 'z'
}): THREE.BufferGeometry {
  const [start, stop] = options.length
  const vertices: number[] = []
  const faces: number[] = []
  for (let i = 0; i <= 76; i += 1) {
    const travel = THREE.MathUtils.lerp(start, stop, i / 76)
    const center = options.center(travel)
    for (const offset of [-options.width / 2, options.width / 2]) {
      const other = center + offset
      const [x, z] = options.across === 'x' ? [other, travel] : [travel, other]
      vertices.push(x, valleyHeight(x, z) + 0.024, z)
    }
    if (!i) continue
    const a = i * 2 - 2
    const order = [a, a + 2, a + 1, a + 1, a + 2, a + 3]
    faces.push(...(options.across === 'x' ? order : order.reverse()))
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(faces)
  geometry.computeVertexNormals()
  return geometry
}

function roadCenter(z: number): number {
  return -5.9 + Math.sin(z * 0.081) * 1.28
}

function pathCenter(x: number): number {
  return 4.1 - (x + 2.6) * 0.19
}

function buildRoad(into: BanquetDetailBuilder): void {
  const asphalt = { center: roadCenter, length: [-43, 43], across: 'x' } as const
  into.add(ribbon({ ...asphalt, width: 6.07 }), { at: [0, 0, 0], colour: valley.shoulder })
  into.add(ribbon({ ...asphalt, width: 5.36 }), { at: [0, 0.012, 0], colour: valley.road })
  into.add(ribbon({ center: pathCenter, length: [-2.7, 24.4], width: 1.34, across: 'z' }), {
    at: [0, 0, 0],
    colour: valley.path,
  })
}

function busStop(into: BanquetDetailBuilder): void {
  into.box([4.0, 0.18, 2.05], { at: [-0.67, 0.04, 6.52], colour: 0x8b887c })
  for (const x of [-2.29, 0.87]) {
    for (const z of [5.75, 7.29]) {
      into.box([0.1, 2.26, 0.1], { at: [x, 1.12, z], colour: valley.metal })
    }
  }
  into.box([3.55, 0.14, 1.92], {
    at: [-0.72, 2.26, 6.56],
    colour: valley.metal,
    rotation: [0.067, 0, 0],
  })
  for (const y of [0.94, 1.12, 1.31, 1.5, 1.69, 1.88]) {
    into.box([3.2, 0.15, 0.062], { at: [-0.71, y, 7.26], colour: valley.timber })
  }
  for (const x of [-1.71, 0.24]) {
    into.box([0.1, 0.5, 0.4], { at: [x, 0.25, 6.75], colour: valley.metal })
  }
  into.box([2.35, 0.078, 0.45], { at: [-0.73, 0.52, 6.75], colour: valley.timber })
  into.cylinder(
    { radius: 0.035, height: 2.28, sides: 8 },
    {
      at: [-2.95, 1.14, 9.16],
      colour: valley.metal,
    },
  )
  into.box([0.33, 0.38, 0.052], { at: [-2.95, 2.27, 9.16], colour: 0xa9a48a })
  into.box([0.206, 0.125, 0.06], { at: [-2.95, 2.3, 9.19], colour: valley.metal })
  for (const x of [-3.02, -2.88]) {
    into.cylinder(
      { radius: 0.026, height: 0.07, sides: 10 },
      {
        at: [x, 2.23, 9.19],
        rotation: [Math.PI / 2, 0, 0],
        colour: valley.metal,
      },
    )
  }
}

function pine(
  into: BanquetDetailBuilder,
  options: { x: number; z: number; scale: number; seed: number },
): void {
  const { x, z, scale, seed } = options
  const foot = valleyHeight(x, z)
  into.cylinder(
    { radius: 0.11 * scale, bottom: 0.16 * scale, height: 4.1 * scale, sides: 7 },
    {
      at: [x, foot + 2.05 * scale, z],
      colour: valley.bark,
    },
  )
  for (let tier = 0; tier < 4; tier += 1) {
    const radius = (1.32 - tier * 0.235) * scale
    into.cylinder(
      { radius: radius * 0.14, bottom: radius, height: 2.14 * scale, sides: 8 },
      {
        at: [x + tier * scale * 0.027, foot + (3.03 + tier * 0.94) * scale, z],
        rotation: [0.03, (seed * 0.14 + tier) * 2, 0.04],
        colour: valley.needle[(seed + tier) % valley.needle.length],
      },
    )
  }
}

function scatterPines(into: BanquetDetailBuilder): void {
  const drift = (n: number) => Math.sin(n * 78.29) * 0.8
  for (let row = 0; row < 19; row += 1) {
    for (let lane = 0; lane < 11; lane += 1) {
      const seed = row * 11 + lane
      const z = -41 + row * 4.55 + drift(seed + 2)
      const x =
        lane < 4 ? -10.9 - lane * 4.46 + drift(seed) : 1.53 + (lane - 4) * 4.31 + drift(seed)
      const gap = Math.abs(z - pathCenter(x))
      if (x > -3.2 && gap < 2.8) continue
      pine(into, { x, z, scale: 0.68 + (seed % 11) * 0.067, seed })
    }
  }
}

function scatterUnderstory(into: BanquetDetailBuilder): void {
  for (let sample = 0; sample < 105; sample += 1) {
    const z = -40.35 + ((sample * 8.794) % 80)
    const distance = 4.33 + ((sample * 1.817) % 18)
    const x = roadCenter(z) + distance * (sample % 2 === 0 ? 1 : -1)
    if (x > -3.1 && Math.abs(z - pathCenter(x)) < 2.05) continue
    const height = valleyHeight(x, z)
    const wide = 0.58 + (sample % 5) * 0.15
    into.sphere([wide, wide * 0.51, wide * 0.71], {
      at: [x, height + 0.15, z],
      colour: valley.brush[sample % valley.brush.length],
    })
  }
}

export function buildMistValley(): THREE.Group {
  const into = new BanquetDetailBuilder(THREE)
  valleyTerrain(into)
  buildRoad(into)
  busStop(into)
  scatterPines(into)
  scatterUnderstory(into)
  return into.finish('meteor-city-mist-valley-wood')
}
