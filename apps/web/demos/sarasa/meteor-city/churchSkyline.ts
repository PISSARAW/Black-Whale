import * as THREE from 'three'
import { BanquetDetailBuilder } from '../../../src/lib/tour/banquetDetailBuilder'

const stone = 0xb9a68c
const cornice = 0xd1bc9e
const shadow = 0x746052
const timber = 0x71533d
const slate = 0x586165
const copper = 0x69716a
const brass = 0xab8453

type Wing = { x: number; z: number; width: number; depth: number; height: number }

function timberWing(into: BanquetDetailBuilder, wing: Wing) {
  const { x, z, width, depth, height } = wing
  const front = z + depth / 2
  const ridge = height + 1.56
  into.box([width, height, depth], { at: [x, height / 2, z], colour: stone })
  const gable = new THREE.Shape()
    .moveTo(-width / 2, 0)
    .lineTo(0, 1.56)
    .lineTo(width / 2, 0)
    .closePath()
  into.add(new THREE.ExtrudeGeometry(gable, { depth: 0.19, bevelEnabled: false }), {
    at: [x, height, front - 0.1],
    colour: timber,
  })
  for (const sign of [-1, 1]) {
    const half = width / 2 + 0.22
    const roofAngle = Math.atan2(1.67, half)
    into.box([Math.hypot(half, 1.67), 0.16, depth + 0.66], {
      at: [x + (sign * half) / 2, height + 0.83, z],
      rotation: [0, 0, -sign * roofAngle],
      colour: slate,
    })
    into.box([Math.hypot(half, 1.67), 0.15, 0.15], {
      at: [x + (sign * half) / 2, height + 0.74, front + 0.34],
      rotation: [0, 0, -sign * roofAngle],
      colour: cornice,
    })
  }
  into.box([0.13, 0.16, depth + 0.82], { at: [x, ridge + 0.1, z], colour: copper })
  for (const column of [-0.31, 0, 0.31]) {
    const wx = x + width * column
    into.box([0.47, 1.46, 0.09], { at: [wx, height * 0.55, front], colour: shadow })
    into.box([0.045, 1.3, 0.06], { at: [wx, height * 0.55, front + 0.05], colour: cornice })
    into.box([0.6, 0.11, 0.14], { at: [wx, height * 0.55 - 0.72, front + 0.08], colour: timber })
  }
  for (const span of [-0.45, -0.16, 0.16, 0.45]) {
    into.box([0.1, height, 0.12], {
      at: [x + span * width, height / 2, front + 0.035],
      colour: timber,
    })
  }
}

function domeTower(
  into: BanquetDetailBuilder,
  {
    x,
    z,
    base,
    radius,
    roof,
  }: { x: number; z: number; base: number; radius: number; roof: number },
) {
  into.cylinder({ radius, height: base, sides: 24 }, { at: [x, base / 2, z], colour: stone })
  for (const y of [base * 0.34, base - 1.55, base - 0.22, base]) {
    into.cylinder(
      { radius: radius + 0.13, height: 0.13, sides: 24 },
      { at: [x, y, z], colour: cornice },
    )
  }
  for (let index = 0; index < 12; index++) {
    const angle = (index * Math.PI) / 6
    into.box([0.23, 0.91, 0.05], {
      at: [x + radius * Math.sin(angle), base - 0.86, z + radius * Math.cos(angle)],
      rotation: [0, angle, 0],
      colour: shadow,
    })
  }
  const silhouette = [
    [1, 0],
    [1.06, 0.15],
    [1.13, 0.32],
    [1.06, 0.53],
    [0.83, 0.72],
    [0.43, 0.88],
    [0.08, 1],
  ]
  into.profile(
    silhouette.map(([r, y]) => [r * radius, y * roof] as const),
    {
      at: [x, base + 0.03, z],
      colour: copper,
    },
  )
  for (let index = 0; index < 12; index++) {
    const turn = (index * Math.PI) / 6
    into.curve(
      silhouette.map(([r, y]) => [
        x + (r * radius + 0.023) * Math.cos(turn),
        base + 0.03 + y * roof,
        z + (r * radius + 0.023) * Math.sin(turn),
      ]),
      0.016,
      { at: [0, 0, 0], colour: slate },
    )
  }
  into.sphere([0.16, 0.21, 0.16], { at: [x, base + roof + 0.17, z], colour: brass })
  into.box([0.043, 0.72, 0.043], { at: [x, base + roof + 0.47, z], colour: brass })
}

function squareTower(into: BanquetDetailBuilder) {
  const x = 9.0
  const z = -0.8
  const tiers = [
    { w: 4.12, floor: 0, height: 6.35 },
    { w: 3.68, floor: 6.35, height: 2.2 },
    { w: 3.04, floor: 8.55, height: 1.45 },
    { w: 2.44, floor: 10, height: 1.32 },
  ]
  for (const { w, floor, height } of tiers) {
    const front = z + w / 2
    into.box([w, height, w], { at: [x, floor + height / 2, z], colour: stone })
    for (const level of [0.11, height - 0.17, height - 0.36]) {
      into.box([w + 0.22, 0.15, w + 0.22], {
        at: [x, floor + level, z],
        colour: level === 0.11 ? shadow : cornice,
      })
    }
    for (const offset of [-0.26, 0, 0.26]) {
      into.box([w * 0.13, height * 0.35, 0.06], {
        at: [x + w * offset, floor + 0.46 * height, front + 0.02],
        colour: shadow,
      })
    }
    for (let column = 0; column < 10; column++) {
      into.box([0.11, 0.27, 0.1], {
        at: [x + ((column - 4.5) * w) / 10, floor + height - 0.47, front + 0.056],
        colour: timber,
      })
    }
  }
  into.add(new THREE.CylinderGeometry(0.61, 1.65, 1.38, 4), {
    at: [x, 12.02, z],
    rotation: [0, Math.PI / 4, 0],
    colour: slate,
  })
  into.box([0.14, 0.59, 0.14], { at: [x, 12.88, z], colour: brass })
}

export function churchSkyline(into: BanquetDetailBuilder) {
  timberWing(into, { x: -7.0, z: 5.85, width: 3.55, depth: 4.3, height: 4.15 })
  timberWing(into, { x: 7.3, z: 6.52, width: 3.98, depth: 4.3, height: 4.61 })
  domeTower(into, { x: -8.24, z: 1.88, base: 6.9, radius: 1.45, roof: 2.6 })
  domeTower(into, { x: -3.64, z: -6.9, base: 9.55, radius: 1.28, roof: 3.8 })
  squareTower(into)
  const x = -11.2
  into.box([1.66, 0.42, 1.66], { at: [x, 0.21, 3.5], colour: shadow })
  into.add(new THREE.CylinderGeometry(0.095, 0.65, 6.4, 4), {
    at: [x, 3.62, 3.5],
    rotation: [0, Math.PI / 4, 0],
    colour: stone,
  })
  for (const side of [-1, 1]) {
    for (let tier = 0; tier < 4; tier++) {
      into.box([6.7, 0.12, 0.83 - tier * 0.13], {
        at: [side * 6.0, 0.06 + tier * 0.12, 9.45 - tier * 0.2],
        colour: tier % 2 ? cornice : stone,
      })
    }
  }
}
