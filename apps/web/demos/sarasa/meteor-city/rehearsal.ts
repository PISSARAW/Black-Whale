import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const tones = {
  plaster: 0x877b60,
  patched: 0x9b896d,
  timber: 0x574432,
  darkWood: 0x3e3228,
  wood: 0x856747,
  edge: 0xa48965,
  strap: 0x4c4940,
  tin: 0x767970,
  olive: 0x656856,
  paper: 0xd7cbb0,
  ink: 0x858073,
  canvas: 0x948263,
}
const planks = [0x9e8866, 0x907954, 0x967f5d, 0xa38d6a, 0x947d59, 0x99805d, 0x896f51]
const boxes = [0x9c7951, 0x775e47, 0x8c8268, 0x666a5f, 0x927966, 0x8d6755]

function plankFloor(into: BanquetDetailBuilder) {
  into.box([13.4, 0.22, 9.4], { at: [0, -0.125, 0], colour: tones.darkWood })
  for (let lane = 0; lane < 36; lane++) {
    const x = (lane - 17.5) * 0.37
    const seam = -2.35 + ((lane * 7) % 17) * 0.19
    const stops = [-4.7, seam, seam + 3.08, 4.7]
    for (let board = 0; board < 3; board++) {
      const first = stops[board]!
      const last = stops[board + 1]!
      into.box([0.361, 0.022, last - first - 0.012], {
        at: [x, -0.011, (first + last) / 2],
        colour: planks[(lane * 3 + board * 5) % planks.length]!,
      })
    }
  }
}

function rearWall(into: BanquetDetailBuilder) {
  into.box([13.4, 2.98, 0.18], { at: [0, 1.49, -4.7], colour: tones.plaster })
  const lowerBoards = [tones.wood, tones.timber, tones.edge, tones.wood]
  for (let board = 0; board < 30; board++) {
    into.box([0.44, 1.06, 0.045], {
      at: [(board - 14.5) * 0.4465, 0.53, -4.59],
      colour: lowerBoards[board % lowerBoards.length]!,
    })
  }
  into.box([13.4, 0.105, 0.09], { at: [0, 1.075, -4.55], colour: tones.timber })
  for (const x of [-4.35, -1.6, 1.15, 3.9]) {
    into.box([0.2, 2.98, 0.16], { at: [x, 1.49, -4.54], colour: tones.timber })
    into.box([2.4, 0.71, 0.023], { at: [x + 1.35, 2.11, -4.594], colour: tones.patched })
  }
}

function doorwayWall(into: BanquetDetailBuilder) {
  into.box([8.05, 2.98, 0.18], { at: [-2.64, 1.49, 4.7], colour: tones.patched })
  into.box([3.9, 2.98, 0.18], { at: [4.74, 1.49, 4.7], colour: tones.plaster })
  into.box([1.37, 0.67, 0.18], { at: [2.12, 2.645, 4.7], colour: tones.plaster })
  for (const x of [1.43, 2.81]) {
    into.box([0.16, 2.34, 0.24], { at: [x, 1.17, 4.65], colour: tones.timber })
  }
  into.box([1.54, 0.16, 0.25], { at: [2.12, 2.35, 4.65], colour: tones.timber })
  into.box([1.48, 0.034, 0.32], { at: [2.12, -0.017, 4.74], colour: tones.edge })
}

function structure(into: BanquetDetailBuilder) {
  plankFloor(into)
  rearWall(into)
  doorwayWall(into)
  for (const x of [-6.7, 6.7]) {
    into.box([0.18, 2.98, 9.4], { at: [x, 1.49, 0], colour: tones.plaster })
    into.box([0.08, 0.23, 9.36], { at: [x * 0.978, 0.115, 0], colour: tones.timber })
  }
  for (const z of [-3.1, -0.95, 1.2, 3.35]) {
    into.box([13.46, 0.205, 0.17], { at: [0, 2.84, z], colour: tones.timber })
    for (const x of [-6.53, 6.53]) {
      into.box([0.16, 2.74, 0.17], { at: [x, 1.37, z], colour: tones.wood })
    }
  }
  into.box([13.48, 0.09, 9.55], { at: [0, 3.025, 0], colour: 0x746550 })
}

type Container = { at: Point3; size: Point3; colour: number }

function crate(into: BanquetDetailBuilder, { at, size, colour }: Container) {
  const [x, y, z] = at
  const [width, height, depth] = size
  into.box(size, { at, colour })
  for (const edge of [-0.39, 0.39]) {
    into.box([0.066, height + 0.01, 0.038], {
      at: [x + width * edge, y, z + depth * 0.5],
      colour: tones.edge,
    })
  }
  for (const seam of [-0.23, 0.17]) {
    into.box([width - 0.032, 0.013, 0.013], {
      at: [x, y + height * seam, z + depth * 0.5],
      colour: tones.darkWood,
    })
  }
  into.box([width * 0.25, 0.041, 0.018], {
    at: [x, y + height * 0.27, z + depth * 0.5],
    colour: tones.strap,
  })
}

function basket(into: BanquetDetailBuilder, { at, size, colour }: Container) {
  const [x, y, z] = at
  const [radius, height] = size
  const clay = tones.timber
  into.cylinder(
    { radius, bottom: radius * 0.75, height, sides: 14, open: true },
    { at, colour: clay },
  )
  into.cylinder(
    { radius: radius * 0.755, height: 0.028, sides: 14 },
    { at: [x, y - height / 2, z], colour: clay },
  )
  for (let band = 0; band < 7; band++) {
    const progress = band / 6
    into.ring(
      { radius: radius * (0.765 + progress * 0.235), tube: band === 6 ? 0.023 : 0.009 },
      { at: [x, y + (progress - 0.5) * height, z], rotation: [Math.PI / 2, 0, 0], colour },
    )
  }
  for (let cane = 0; cane < 20; cane++) {
    const angle = (cane * Math.PI) / 10
    const direction = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
    const ribs: Point3[] = [0, 0.5, 1].map((progress) => [
      x + direction.x * radius * (0.75 + progress * 0.25),
      y + (progress - 0.5) * height,
      z + direction.z * radius * (0.75 + progress * 0.25),
    ])
    into.curve(ribs, 0.01, { at: [0, 0, 0], colour })
  }
}

function drawerCabinet(into: BanquetDetailBuilder, { at, size, colour }: Container) {
  const [x, y, z] = at
  const [width, height, depth] = size
  into.box(size, { at, colour })
  into.box([width + 0.11, height * 0.055, depth + 0.095], {
    at: [x, y + height / 2, z],
    colour: tones.edge,
  })
  for (let drawer = 0; drawer < 5; drawer++) {
    const level = y + height * ((drawer - 2) / 5.7)
    const front = z + depth * 0.53
    into.box([width * 0.87, height * 0.155, 0.05], {
      at: [x, level, front],
      colour: drawer % 2 ? tones.wood : 0x947453,
    })
    into.box([width * 0.2, 0.043, 0.064], {
      at: [x, level, front + 0.05],
      colour: tones.strap,
    })
  }
}

function cupboard(into: BanquetDetailBuilder, { at, size, colour }: Container) {
  const [x, y, z] = at
  const [width, height, depth] = size
  into.box(size, { at, colour })
  into.box([width * 1.105, 0.12, depth + 0.1], {
    at: [x, y + height / 2, z],
    colour: tones.timber,
  })
  for (const side of [-1, 1]) {
    into.box([width * 0.458, height * 0.91, 0.028], {
      at: [x + side * width * 0.236, y, z + depth * 0.51],
      colour: tones.edge,
    })
    into.box([width * 0.35, height * 0.78, 0.02], {
      at: [x + side * width * 0.236, y, z + depth * 0.538],
      colour,
    })
    into.box([0.033, 0.12, 0.033], {
      at: [x + side * width * 0.055, y - 0.13, z + depth * 0.59],
      colour: tones.strap,
    })
  }
}

function stockedShelves(into: BanquetDetailBuilder, at: Point3) {
  const [x, y, z] = at
  into.box([1.54, 1.99, 0.07], { at: [x, y + 0.99, z - 0.26], colour: tones.darkWood })
  for (const side of [-1, 1]) {
    into.box([0.105, 2.05, 0.59], { at: [x + side * 0.75, y + 1.025, z], colour: tones.wood })
  }
  for (let shelf = 0; shelf < 4; shelf++) {
    const level = y + 0.12 + shelf * 0.59
    into.box([1.48, 0.07, 0.57], { at: [x, level, z], colour: tones.edge })
    for (let parcel = 0; parcel < 3; parcel++) {
      const width = 0.24 + 0.04 * ((shelf + parcel) % 3)
      const height = 0.16 + 0.077 * ((shelf * 3 + parcel * 2) % 4)
      crate(into, {
        at: [x + (parcel - 1) * 0.44, level + 0.035 + height / 2, z - 0.04],
        size: [width, height, 0.33],
        colour: boxes[(shelf * 3 + parcel) % boxes.length]!,
      })
    }
  }
}

function homeFurniture(into: BanquetDetailBuilder) {
  drawerCabinet(into, { at: [-4.9, 0.54, -3.88], size: [1.57, 1.08, 0.68], colour: tones.wood })
  drawerCabinet(into, { at: [2.62, 0.51, -4.04], size: [1.09, 1.02, 0.71], colour: tones.olive })
  cupboard(into, { at: [0.3, 0.99, -4.04], size: [1.62, 1.98, 0.83], colour: tones.wood })
  cupboard(into, { at: [5.14, 1.13, -3.87], size: [1.62, 2.26, 0.78], colour: 0x6a6857 })
  stockedShelves(into, [-2.96, 0, -4.18])
  stackedCrates(into)
}

function stackedCrates(into: BanquetDetailBuilder) {
  const stacks: Array<{ x: number; z: number; width: number; levels: number }> = [
    { x: -5.15, z: -3.95, width: 0.62, levels: 2 },
    { x: -5.88, z: -3.02, width: 0.71, levels: 2 },
    { x: -0.96, z: -3.76, width: 0.71, levels: 2 },
    { x: 1.65, z: -3.65, width: 0.72, levels: 2 },
    { x: 3.65, z: -3.91, width: 0.78, levels: 3 },
    { x: 5.67, z: -2.98, width: 0.61, levels: 2 },
  ]
  stacks.forEach(({ x, z, width, levels }, stack) => {
    const first = stack === 0 ? 1.12 : 0
    for (let row = 0; row < levels; row++) {
      crate(into, {
        at: [x + row * 0.043, first + 0.18 + row * 0.36, z],
        size: [width - row * 0.07, 0.36, 0.57 - row * 0.055],
        colour: boxes[(stack + row) % boxes.length]!,
      })
    }
  })
  basket(into, { at: [-4.59, 1.335, -3.86], size: [0.26, 0.41, 0], colour: tones.canvas })
  basket(into, { at: [3.05, 0.22, -2.82], size: [0.31, 0.41, 0], colour: 0xa89064 })
  basket(into, { at: [5.27, 0.25, -2.29], size: [0.38, 0.49, 0], colour: 0x8e7958 })
}

function sideFurniture() {
  const group = new THREE.Group()
  const west = new BanquetDetailBuilder(THREE)
  const east = new BanquetDetailBuilder(THREE)
  stockedShelves(west, [1.25, 0, 0])
  cupboard(west, { at: [-0.55, 0.94, 0], size: [1.56, 1.88, 0.69], colour: 0x827052 })
  drawerCabinet(east, { at: [-0.56, 0.61, 0], size: [1.32, 1.22, 0.66], colour: 0x6f685c })
  for (const x of [-1.4, 0.27, 0.86]) {
    crate(east, { at: [x, 0.23, -0.13], size: [0.57, 0.46, 0.56], colour: 0x957957 })
  }
  basket(east, { at: [1.1, 0.295, 0.39], size: [0.32, 0.56, 0], colour: 0xa38a68 })
  const westWall = west.finish('rehearsal-west-storage')
  westWall.rotation.y = Math.PI / 2
  westWall.position.set(-6.19, 0, -0.95)
  const eastWall = east.finish('rehearsal-east-storage')
  eastWall.rotation.y = -Math.PI / 2
  eastWall.position.set(6.11, 0, 0.64)
  group.add(westWall, eastWall)
  return group
}

function scriptPage(into: BanquetDetailBuilder, rotation: number) {
  into.box([0.235, 0.004, 0.318], {
    at: [0, 0.185, 0],
    rotation: [0, rotation, 0],
    colour: tones.paper,
  })
  for (let row = 0; row < 7; row++) {
    const line = -0.098 + row * 0.031
    const width = 0.094 + ((row * 7) % 4) * 0.022
    into.box([width, 0.001, 0.004], {
      at: [Math.sin(rotation) * line, 0.188, Math.cos(rotation) * line],
      rotation: [0, rotation, 0],
      colour: tones.ink,
    })
  }
}

function handmadeProps() {
  const root = new THREE.Group()
  root.name = 'rehearsal-scripts-and-handmade-props'
  const papers = [
    { x: -2.48, z: 2.04, angle: -0.18 },
    { x: -2.78, z: 1.85, angle: 0.23 },
    { x: -2.59, z: 1.68, angle: 0.63 },
    { x: -3.01, z: 1.73, angle: -0.32 },
  ]
  for (const { x, z, angle } of papers) {
    const into = new BanquetDetailBuilder(THREE)
    scriptPage(into, angle)
    const page = into.finish('rehearsal-script-page')
    page.position.set(x, 0, z)
    root.add(page)
  }

  const bench = new BanquetDetailBuilder(THREE)
  bench.box([1.32, 0.076, 0.72], { at: [-2.6, 0.145, 1.86], colour: tones.darkWood })
  for (const x of [-3.11, -2.08]) {
    bench.box([0.1, 0.11, 0.51], { at: [x, 0.055, 1.86], colour: tones.wood })
  }
  bench.box([0.42, 0.015, 0.14], {
    at: [-2.165, 0.192, 2.04],
    rotation: [0, -0.34, 0],
    colour: tones.strap,
  })
  for (const shift of [0, 0.14, 0.26]) {
    bench.box([0.89, 0.027, 0.045], {
      at: [2.45 + shift, 0.025, 2.44 - shift],
      rotation: [0, -0.63 + shift, 0],
      colour: tones.edge,
    })
  }
  bench.ring(
    { radius: 0.153, tube: 0.022 },
    {
      at: [3.08, 0.027, 2.52],
      rotation: [Math.PI / 2, 0, 0],
      colour: tones.canvas,
    },
  )
  root.add(bench.finish('rehearsal-low-prop-board'))
  return root
}

export function buildRehearsal(): THREE.Group {
  const room = new THREE.Group()
  room.name = 'meteor-city-rehearsal'
  const shell = new BanquetDetailBuilder(THREE)
  const collected = new BanquetDetailBuilder(THREE)
  structure(shell)
  homeFurniture(collected)
  room.add(
    shell.finish('rehearsal-shell'),
    collected.finish('rehearsal-rear-storage'),
    sideFurniture(),
    handmadeProps(),
  )
  return room
}
