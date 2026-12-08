import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'

const wood = [0x815b42, 0x8c6448, 0x91694c, 0x9b7052, 0x875e45, 0x966d50] as const
const floorWood = [0x75543e, 0x775743, 0x73523d, 0x7d5942, 0x805a44] as const
const trim = 0x513a2f
const iron = 0x2b2b29
const wall = 0x9f896d

const stageHeight = 1.06
const stageBack = -14.26
const stageLip = -7.24
const stageWidth = 15.5
const hallWidth = 19.2
const hallFront = 15.55
const wallHeight = 7.7
const rowStart = -5.13
const rowDepth = 1.49
const rowRise = 0.252
const rows = 12

function groundAndStage() {
  const b = new BanquetDetailBuilder(THREE)
  const stageDepth = stageLip - stageBack
  const stageZ = (stageBack + stageLip) / 2
  b.box([hallWidth, 0.18, hallFront - stageBack], {
    at: [0, -0.09, (hallFront + stageBack) / 2],
    colour: 0x766153,
  })
  b.box([stageWidth, stageHeight - 0.032, stageDepth], {
    at: [0, (stageHeight - 0.032) / 2, stageZ],
    colour: 0x6a4836,
  })
  const boards = 75
  const boardWidth = stageWidth / boards
  for (let index = 0; index < boards; index++) {
    const x = -stageWidth / 2 + boardWidth * (index + 0.5)
    const seam = stageBack + 1.2 + ((index * 0.761) % 4.65)
    const segments = [
      { from: stageBack, to: seam },
      { from: seam, to: stageLip },
    ]
    for (const { from, to } of segments) {
      b.box([boardWidth - 0.003, 0.033, to - from - 0.004], {
        at: [x, stageHeight - 0.0165, (from + to) / 2],
        colour: wood[(index + Math.floor(from * from)) % wood.length],
      })
    }
  }
  for (let index = 0; index < 70; index++) {
    const x = (index - 34.5) * 0.217
    b.box([0.213, 0.94, 0.035], {
      at: [x, 0.52, stageLip + 0.009],
      colour: floorWood[index % floorWood.length],
    })
  }
  for (const y of [0.105, 0.205, 0.305, 0.995]) {
    b.box([stageWidth + 0.08, 0.033, 0.14], {
      at: [0, y, stageLip + 0.017],
      colour: trim,
    })
  }
  for (const x of [-7, 7]) {
    for (let step = 0; step < 5; step++) {
      const height = (stageHeight * (step + 1)) / 5
      b.box([1.25, height, 0.27], {
        at: [x, height / 2, stageLip + (4.5 - step) * 0.27],
        colour: floorWood[step],
      })
    }
  }
  return b.finish('auditorium-stage-and-floor')
}

function benchRow(b: BanquetDetailBuilder, origin: { y: number; z: number }) {
  const { y, z } = origin
  const width = 2.85
  const centers = [-5.125, -2.275, 2.275, 5.125]
  for (const [section, x] of centers.entries()) {
    b.box([width - 0.014, 0.085, 0.46], {
      at: [x, y + 0.406, z + 0.08],
      colour: wood[(section + 2) % wood.length],
    })
    for (const rail of [0.59, 0.744, 0.898]) {
      b.box([width - 0.007, 0.133, 0.057], {
        at: [x, y + rail, z + 0.295],
        colour: wood[(section + Math.round(rail * 13)) % wood.length],
        rotation: [0.07, 0, 0],
      })
    }
  }
  for (const x of [-6.44, -4.83, -3.22, -1.61, 1.61, 3.22, 4.83, 6.44]) {
    b.box([0.063, 0.4, 0.42], { at: [x, y + 0.2, z + 0.08], colour: trim })
    b.box([0.049, 0.59, 0.08], {
      at: [x, y + 0.65, z + 0.26],
      colour: trim,
      rotation: [0.07, 0, 0],
    })
  }
}

function sideStairs(b: BanquetDetailBuilder, origin: { y: number; z: number }) {
  const { y, z } = origin
  const lower = y - rowRise / 2
  for (const [x, width] of [
    [-7.58, 1.97],
    [0, 1.7],
    [7.58, 1.97],
  ]) {
    b.box([width, lower, rowDepth / 2], {
      at: [x, lower / 2, z - rowDepth / 4],
      colour: 0x9b866f,
    })
    b.box([width, y, rowDepth / 2], {
      at: [x, y / 2, z + rowDepth / 4],
      colour: 0xa08c76,
    })
    b.box([width, 0.035, 0.06], {
      at: [x, y + 0.009, z + 0.029],
      colour: trim,
    })
  }
}

function tiers() {
  const b = new BanquetDetailBuilder(THREE)
  for (let index = 0; index < rows; index++) {
    const z = rowStart + rowDepth * index
    const y = rowRise * (index + 1)
    for (const x of [-3.71, 3.71]) {
      b.box([5.72, y, rowDepth], { at: [x, y / 2, z], colour: 0x816956 })
      b.box([5.72, 0.035, rowDepth - 0.012], {
        at: [x, y - 0.017, z],
        colour: floorWood[index % floorWood.length],
      })
      b.box([5.72, 0.04, 0.075], { at: [x, y - 0.02, z - rowDepth / 2], colour: trim })
    }
    sideStairs(b, { y, z })
    benchRow(b, { y, z })
  }
  const lastEdge = rowStart + rowDepth * (rows - 0.5)
  b.box([17.15, rows * rowRise, 2.4], {
    at: [0, (rows * rowRise) / 2, lastEdge + 1.2],
    colour: 0x857663,
  })
  for (const x of [-8.7, 8.7]) {
    b.box([0.13, 0.065, 18.1], {
      at: [x, 2.42, 3.08],
      colour: trim,
      rotation: [-Math.atan(rowRise / rowDepth), 0, 0],
    })
    for (let index = 0; index < 6; index++) {
      b.box([0.065, 0.95, 0.065], {
        at: [x, rowRise * (1 + index * 2) + 0.44, rowStart + rowDepth * index * 2],
        colour: iron,
      })
    }
  }
  return b.finish('tiered-seating-and-side-aisles')
}

function timberBackdrop(b: BanquetDetailBuilder) {
  const spacing = hallWidth / 102
  for (let index = 0; index < 102; index++) {
    b.box([spacing - 0.004, wallHeight, 0.17], {
      at: [-hallWidth / 2 + spacing * (index + 0.5), wallHeight / 2, stageBack - 0.06],
      colour: wood[(index * 3 + Math.floor(index / 5)) % wood.length],
    })
  }
  for (const x of [-8.91, -7.91, 7.91, 8.91]) {
    b.box([0.102, wallHeight, 0.25], { at: [x, wallHeight / 2, stageBack], colour: trim })
  }
  for (const y of [1.32, 7.21, 7.43]) {
    b.box([hallWidth, 0.07, 0.31], { at: [0, y, stageBack], colour: trim })
  }
}

function wallsAndEntrances() {
  const b = new BanquetDetailBuilder(THREE)
  timberBackdrop(b)
  for (const x of [-9.6, 9.6]) {
    b.box([0.19, wallHeight, 27.1], { at: [x, wallHeight / 2, -0.77], colour: wall })
    b.box([0.2, 1.02, 27.0], { at: [x * 0.993, 0.52, -0.77], colour: trim })
    b.box([0.25, 0.079, 27.0], { at: [x * 0.993, 6.05, -0.77], colour: 0x75614c })
    for (let column = 0; column < 8; column++) {
      b.box([0.19, wallHeight, 0.19], {
        at: [x * 0.983, wallHeight / 2, -13.06 + column * 3.48],
        colour: wood[0],
      })
    }
  }
  for (const z of [-12.6, -7.1, -1.6, 3.9, 9.4, 14.8]) {
    b.box([hallWidth, 0.22, 0.32], { at: [0, 7.36, z], colour: trim })
  }
  const rear = new BanquetDetailBuilder(THREE)
  rear.box([17.0, 2.8, 0.25], { at: [0, 6.35, 14.45], colour: wall })
  rear.box([19.2, 3.02, 0.25], { at: [0, 1.51, 14.45], colour: trim })
  rear.box([13.3, 2.1, 0.25], { at: [0, 4.06, 14.45], colour: wall })
  for (const x of [-8.6, 8.6]) {
    rear.box([0.72, 2.25, 0.25], { at: [x, 4.14, 14.45], colour: wall })
    rear.box([0.12, 2.0, 0.28], { at: [x * 0.767, 4.03, 14.44], colour: trim })
    rear.box([0.12, 2.0, 0.28], { at: [x * 0.965, 4.03, 14.44], colour: trim })
    rear.box([1.81, 0.12, 0.29], { at: [x * 0.867, 5.01, 14.44], colour: trim })
  }
  const balcony = new BanquetDetailBuilder(THREE)
  balcony.box([17.1, 0.32, 1.52], { at: [0, 5.39, 13.74], colour: trim })
  balcony.box([17.1, 0.12, 0.1], { at: [0, 6.19, 13.02], colour: wood[0] })
  for (let post = -16; post <= 16; post++)
    balcony.box([0.048, 0.7, 0.048], { at: [post * 0.51, 5.86, 13.02], colour: trim })
  const shell = b.finish('auditorium-timber-shell-and-open-entries')
  shell.add(rear.finish('auditorium-rear-wall'), balcony.finish('auditorium-balcony'))
  return shell
}

function speaker(b: BanquetDetailBuilder, x: number) {
  const y = 6.1
  const z = -13.91
  b.box([0.64, 0.65, 0.32], { at: [x, y, z], colour: iron })
  b.box([0.56, 0.57, 0.018], { at: [x, y, z + 0.165], colour: 0x736b60 })
  b.box([0.47, 0.48, 0.026], { at: [x, y, z + 0.172], colour: 0x383936 })
  for (let grille = 0; grille < 13; grille++) {
    b.box([0.44, 0.008, 0.012], {
      at: [x, y + (grille - 6) * 0.031, z + 0.193],
      colour: 0x565550,
    })
  }
}

function screenRig() {
  const x = 0
  const y = 4.2
  const z = -13.63
  const width = 8.55
  const height = 3.62
  const b = new BanquetDetailBuilder(THREE)
  const blank = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ color: 0xebe4d6, roughness: 0.96, side: THREE.DoubleSide }),
  )
  blank.name = 'projection-surface'
  blank.position.set(x, y, z)
  for (const side of [-1, 1]) {
    const edgeX = (side * (width + 0.075)) / 2
    b.box([0.08, height + 0.14, 0.065], { at: [edgeX, y, z], colour: 0x605447 })
    b.box([width + 0.16, 0.095, 0.083], {
      at: [x, y + (side * (height + 0.08)) / 2, z],
      colour: 0x594b40,
    })
    b.cylinder(
      { radius: 0.009, height: 1.02, sides: 8 },
      {
        at: [edgeX * 0.87, y + height / 2 + 0.53, z],
        colour: iron,
      },
    )
    speaker(b, side * 3.4)
  }
  const result = b.finish('suspended-screen-and-speakers')
  result.add(blank)
  return result
}

function projector() {
  const b = new BanquetDetailBuilder(THREE)
  for (const x of [-0.38, 0.38]) {
    for (const z of [-0.25, 0.25]) {
      b.box([0.05, 0.92, 0.05], { at: [x, 0.46, z], colour: iron })
    }
  }
  b.box([0.96, 0.055, 0.65], { at: [0, 0.91, 0], colour: 0x6c5140 })
  b.box([0.61, 0.24, 0.39], { at: [0.02, 1.052, 0], colour: 0x65645c })
  b.box([0.64, 0.07, 0.42], { at: [0.02, 0.975, 0], colour: 0x383830 })
  b.cylinder(
    { radius: 0.072, height: 0.14 },
    {
      at: [-0.14, 1.081, -0.23],
      colour: iron,
      rotation: [Math.PI / 2, 0, 0],
    },
  )
  b.sphere([0.043, 0.043, 0.021], { at: [-0.14, 1.081, -0.302], colour: 0x8eabb1 })
  b.box([0.39, 0.018, 0.013], { at: [0.05, 1.09, 0.199], colour: 0x242522 })
  for (let grille = 0; grille < 12; grille++) {
    b.box([0.013, 0.05, 0.009], { at: [-0.19 + grille * 0.039, 1.027, 0.199], colour: iron })
  }
  const result = b.finish('projector-and-stand')
  result.position.set(0.68, rows * rowRise, 13.56)
  return result
}

function microphone() {
  const b = new BanquetDetailBuilder(THREE)
  b.cylinder({ radius: 0.23, height: 0.036 }, { at: [0, 0.018, 0], colour: iron })
  b.cylinder({ radius: 0.016, height: 1.13 }, { at: [0, 0.565, 0], colour: 0x746e64 })
  b.cylinder(
    { radius: 0.036, height: 0.155 },
    {
      at: [0, 1.14, -0.047],
      colour: iron,
      rotation: [Math.PI / 3.2, 0, 0],
    },
  )
  b.sphere([0.043, 0.039, 0.044], { at: [0, 1.182, 0.017], colour: 0x85867c })
  const result = b.finish('removable-stage-microphone')
  result.position.set(-2.87, stageHeight, -9.58)
  return result
}

export function buildAuditorium(): THREE.Group {
  const room = new THREE.Group()
  room.name = 'meteor-city-auditorium'
  room.add(groundAndStage(), wallsAndEntrances(), tiers(), screenRig(), projector(), microphone())
  return room
}
