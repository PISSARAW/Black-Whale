import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'
import { churchSkyline } from './churchSkyline'

const stone = 0xb5a58e
const masonry = 0x817366
const trim = 0xd3c0a3
const relief = 0x786456
const copper = 0x586365
const seam = 0x87908a
const oak = 0x654b3d
const oakEdge = 0x8c7157
const metal = 0x49443b
const brass = 0xa6804b
const plaster = 0xc3b29a

type Arch = { x: number; z: number; base: number; spring: number; width: number; rise: number }

function archLine({ x, z, spring, width, rise }: Arch): Point3[] {
  return Array.from({ length: 19 }, (_, i) => {
    const angle = (i / 18) * Math.PI
    return [x + width * Math.cos(angle), spring + rise * Math.sin(angle), z]
  })
}

function archMoulding(into: BanquetDetailBuilder, arch: Arch, colour: number) {
  const rim: Point3[] = [
    [arch.x + arch.width, arch.base, arch.z],
    ...archLine(arch),
    [arch.x - arch.width, arch.base, arch.z],
  ]
  into.curve(rim.slice(1, -1), 0.095, { at: [0, 0, 0], colour })
  for (const x of [arch.x - arch.width, arch.x + arch.width]) {
    const span = arch.spring - arch.base
    into.box([0.19, span, 0.19], { at: [x, arch.base + span / 2, arch.z], colour })
  }
}

/** Front masonry and vault panels with real arch openings. */
function headWall(into: BanquetDetailBuilder, arch: Arch, upper: number) {
  const underside = archLine(arch)
  const shape = new THREE.Shape()
  underside.forEach(([x, y], i) => {
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  })
  shape.lineTo(arch.x - arch.width, upper)
  shape.lineTo(arch.x + arch.width, upper)
  shape.closePath()
  into.add(new THREE.ExtrudeGeometry(shape, { depth: 0.34, bevelEnabled: false }), {
    at: [0, 0, arch.z - 0.17],
    colour: stone,
  })
}

function rosette(into: BanquetDetailBuilder, at: Point3, scale: number) {
  into.ring({ radius: scale, tube: scale * 0.09 }, { at, colour: trim })
  const petals = 8
  for (let i = 0; i < petals; i++) {
    const angle = (i / petals) * Math.PI * 2
    into.ring(
      { radius: scale * 0.22, tube: 0.023 },
      {
        at: [at[0] + Math.cos(angle) * scale * 0.63, at[1] + Math.sin(angle) * scale * 0.63, at[2]],
        colour: brass,
      },
    )
  }
  into.sphere([scale * 0.21, scale * 0.21, 0.045], { at, colour: relief })
}

function panel(into: BanquetDetailBuilder, { x, z, base, spring, width, rise }: Arch) {
  const arch = { x, z, base, spring, width, rise }
  const profile = new THREE.Shape()
  profile.moveTo(x + width, base)
  archLine(arch).forEach(([px, py]) => profile.lineTo(px, py))
  profile.lineTo(x - width, base)
  profile.closePath()
  into.add(new THREE.ExtrudeGeometry(profile, { depth: 0.035, bevelEnabled: false }), {
    at: [0, 0, z - 0.027],
    colour: relief,
  })
  archMoulding(into, arch, trim)
}

function radialColumns(
  into: BanquetDetailBuilder,
  {
    x,
    radius,
    height,
    z,
  }: {
    x: number
    radius: number
    height: number
    z: number
  },
) {
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    into.cylinder(
      { radius: 0.065, height: 1.65, sides: 8 },
      {
        at: [x + radius * Math.cos(angle), height, z + radius * Math.sin(angle)],
        colour: trim,
      },
    )
  }
}

function turret(
  into: BanquetDetailBuilder,
  {
    x,
    z,
    height,
    radius,
  }: {
    x: number
    z: number
    height: number
    radius: number
  },
) {
  into.cylinder({ radius, height, sides: 20 }, { at: [x, height / 2, z], colour: masonry })
  into.cylinder(
    { radius: radius * 0.99, height: 2.7, sides: 20 },
    {
      at: [x, height - 1.35, z],
      colour: stone,
    },
  )
  radialColumns(into, { x, z, height: height - 1.2, radius: radius * 0.97 })
  for (const y of [height - 2.27, height - 0.26, height]) {
    into.cylinder(
      { radius: radius + 0.065, height: 0.1, sides: 20 },
      { at: [x, y, z], colour: trim },
    )
  }
  into.profile(
    [
      [1.08, 0],
      [1.01, 0.16],
      [0.79, 0.96],
      [0.55, 2.13],
      [0.11, 4.1],
      [0.025, 4.48],
    ].map(([r, y]) => [r * radius, y] as const),
    { at: [x, height + 0.08, z], colour: copper },
  )
  into.sphere([0.085, 0.12, 0.085], { at: [x, height + 4.59, z], colour: brass })
}

const onionProfile = [
  [2.4, 0],
  [2.57, 0.32],
  [2.8, 0.77],
  [2.85, 1.29],
  [2.69, 1.83],
  [2.36, 2.35],
  [1.91, 2.87],
  [1.43, 3.34],
  [0.99, 3.75],
  [0.57, 4.2],
  [0.27, 4.7],
  [0.13, 5.0],
] as const

function cupola(into: BanquetDetailBuilder) {
  const z = -0.75
  into.cylinder({ radius: 2.42, height: 2.73, sides: 24 }, { at: [0, 8.82, z], colour: stone })
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6
    const radius = 2.415
    const x = radius * Math.sin(angle)
    const pz = z + radius * Math.cos(angle)
    into.box([0.23, 1.32, 0.065], {
      at: [x, 8.82, pz],
      rotation: [0, angle, 0],
      colour: relief,
    })
  }
  for (const y of [7.56, 9.91, 10.1]) {
    into.cylinder({ radius: 2.5, height: 0.1, sides: 24 }, { at: [0, y, z], colour: trim })
  }
  into.profile(onionProfile, { at: [0, 10.15, z], colour: copper })
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2
    into.curve(
      onionProfile.map(([radius, y]) => [
        Math.cos(angle) * (radius + 0.015),
        10.15 + y,
        z + Math.sin(angle) * (radius + 0.015),
      ]),
      0.017,
      { at: [0, 0, 0], colour: seam },
    )
  }
  for (const [y, r] of [
    [15.13, 0.24],
    [15.47, 0.15],
    [15.73, 0.095],
  ]) {
    into.sphere([r, r * 1.2, r], { at: [0, y, z], colour: brass })
  }
  into.box([0.035, 0.32, 0.035], { at: [0, 15.92, z], colour: brass })
}

function roof(
  into: BanquetDetailBuilder,
  style: { x: number; z: number; span: number; edge: number; rise: number; long: number },
) {
  const { x, z, span, edge, rise, long } = style
  for (const side of [-1, 1]) {
    into.box([Math.hypot(span, rise), 0.17, long], {
      at: [x + (side * span) / 2, edge + rise / 2, z],
      rotation: [0, 0, -side * Math.atan2(rise, span)],
      colour: copper,
    })
    for (let y = 0.14; y < 1; y += 0.14) {
      into.box([0.025, 0.035, long], {
        at: [x + side * (span * y), edge + rise * (1 - y) + 0.106, z],
        colour: seam,
      })
    }
  }
  into.box([0.18, 0.13, long], { at: [x, edge + rise + 0.08, z], colour: seam })
}

function gablePanel(into: BanquetDetailBuilder, z: number) {
  const shape = new THREE.Shape().moveTo(-4.99, 0).lineTo(0, 2.32).lineTo(4.99, 0).closePath()
  into.add(new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: false }), {
    at: [0, 5.79, z],
    colour: stone,
  })
}

function facadeCourses(into: BanquetDetailBuilder) {
  for (const side of [-1, 1]) {
    const x = side * 4.65
    for (let course = 0; course < 12; course++) {
      const y = 0.31 + course * 0.444
      const length = course % 2 === 0 ? 0.58 : 0.46
      into.box([length, 0.154, 0.11], {
        at: [x, y, 9.16],
        colour: course % 3 === 0 ? trim : masonry,
      })
    }
    for (const y of [0.27, 1.07, 3.38, 4.2]) {
      into.box([2.31, 0.023, 0.036], { at: [side * 3.42, y, 9.149], colour: masonry })
    }
  }
}

function portal(into: BanquetDetailBuilder) {
  const arch = { x: 0, z: 8.97, base: 0, spring: 2.55, width: 1.51, rise: 1.35 }
  for (const side of [-1, 1]) {
    into.box([3.44, 5.85, 0.34], { at: [side * 3.23, 2.925, 8.97], colour: stone })
    for (const offset of [1.72, 1.96]) {
      into.cylinder(
        { radius: 0.09, height: 2.53 },
        { at: [side * offset, 1.29, 9.2], colour: trim },
      )
      into.box([0.22, 0.11, 0.29], { at: [side * offset, 2.61, 9.2], colour: relief })
    }
    const leaf = side * 1.33
    into.box([0.13, 2.49, 1.38], { at: [leaf, 1.29, 8.2], colour: oak })
    for (const z of [7.64, 7.94, 8.24, 8.54]) {
      into.box([0.035, 2.26, 0.009], { at: [leaf - side * 0.068, 1.27, z], colour: oakEdge })
    }
  }
  headWall(into, arch, 5.85)
  archMoulding(into, { ...arch, z: 9.18 }, trim)
  archMoulding(into, { ...arch, z: 9.31, width: 1.97, rise: 1.56 }, relief)
  into.box([10.01, 0.16, 0.55], { at: [0, 5.72, 8.98], colour: trim })
  gablePanel(into, 8.82)
  facadeCourses(into)
  into.box([2.35, 1.47, 0.08], { at: [0, 4.98, 9.16], colour: masonry })
  rosette(into, [0, 4.99, 9.21], 0.55)
}

function sideShell(into: BanquetDetailBuilder) {
  for (const side of [-1, 1]) {
    const x = side * 4.85
    for (const z of [-6.65, -3.25, 0.15, 3.55, 6.95]) {
      into.box([0.36, 3.6, 3.4], { at: [x, 1.8, z], colour: stone })
      into.box([0.36, 0.72, 3.4], { at: [x, 5.49, z], colour: stone })
      into.box([0.36, 1.58, 2.22], { at: [x, 4.39, z - 0.59], colour: stone })
      into.box([0.043, 1.56, 1.16], { at: [x, 4.38, z + 1.11], colour: 0xb8c6b5, glass: true })
      into.box([0.37, 0.07, 1.3], { at: [x, 3.62, z + 1.1], colour: trim })
      into.box([0.085, 1.55, 0.03], { at: [x, 4.38, z + 1.1], colour: metal })
      into.box([0.085, 0.03, 1.15], { at: [x, 4.24, z + 1.1], colour: metal })
      into.box([0.45, 3.25, 0.13], { at: [x, 1.64, z - 1.6], colour: trim })
    }
    into.box([0.45, 0.16, 17.45], { at: [x, 5.69, 0.19], colour: trim })
  }
  into.box([10.09, 5.82, 0.37], { at: [0, 2.91, -8.55], colour: plaster })
  gablePanel(into, -8.73)
  roof(into, { x: 0, z: 0.22, span: 5.27, edge: 5.79, rise: 2.43, long: 18.06 })
}

function paving(into: BanquetDetailBuilder) {
  into.box([23, 0.19, 32], { at: [0, -0.156, 0], colour: 0x8f8070 })
  into.box([10.15, 0.17, 18.86], { at: [0, -0.081, 0.18], colour: relief })
  for (let row = 0; row < 19; row++) {
    for (let column = 0; column < 10; column++) {
      const colour = [0xc1b298, 0xbaa98c, 0xaca089, 0xb7aa93][(column * 5 + row * 7) % 4]
      into.box([0.975, 0.024, 0.95], {
        at: [column - 4.5, 0.012, -8.51 + row * 0.96],
        colour,
      })
    }
  }
  for (const side of [-1, 1]) {
    into.box([0.065, 0.004, 15], { at: [side * 0.914, 0.026, 0.6], colour: relief })
    into.box([0.095, 0.004, 15], { at: [side * 0.99, 0.026, 0.6], colour: trim })
  }
  for (let step = 0; step < 3; step++) {
    into.box([5.0 + step * 0.54, 0.075, 0.32], {
      at: [0, -step * 0.033, 9.74 + step * 0.32],
      colour: trim,
    })
  }
  for (let row = 0; row < 6; row++) {
    for (let column = 0; column < 6; column++) {
      into.box([0.48, 0.066, 0.54], {
        at: [(column - 2.5) * 0.49, -0.04, 10.62 + row * 0.55],
        colour: (row + column * 3) % 5 === 0 ? 0xa59781 : stone,
      })
    }
  }
}

function pilaster(into: BanquetDetailBuilder, x: number, z: number) {
  into.box([0.41, 0.11, 0.41], { at: [x, 0.09, z], colour: relief })
  into.box([0.36, 0.18, 0.36], { at: [x, 0.229, z], colour: trim })
  into.flutedShaft(
    { radius: 0.124, height: 3.87, flutes: 10 },
    { at: [x, 2.25, z], colour: plaster },
  )
  into.box([0.45, 0.13, 0.43], { at: [x, 4.22, z], colour: trim })
  into.box([0.53, 0.096, 0.5], { at: [x, 4.35, z], colour: relief })
}

function aisle(into: BanquetDetailBuilder) {
  for (const z of [-6.27, -2.94, 0.4, 3.73, 7.06]) {
    for (const side of [-1, 1]) {
      pilaster(into, side * 3.71, z)
      into.box([0.54, 0.19, 0.52], { at: [side * 3.71, 4.46, z], colour: plaster })
    }
    into.curve(archLine({ x: 0, z, base: 4.39, spring: 4.52, width: 3.73, rise: 1.61 }), 0.114, {
      at: [0, 0, 0],
      colour: trim,
    })
  }
  for (const side of [-1, 1]) {
    for (let row = 0; row < 8; row++) {
      const x = side * 2.4
      const z = -4.25 + 1.32 * row
      into.box([2.53, 0.075, 0.45], { at: [x, 0.46, z], colour: oakEdge })
      into.box([2.53, 0.34, 0.083], { at: [x, 0.66, z + 0.21], colour: oak })
      into.box([2.54, 0.06, 0.117], { at: [x, 0.83, z + 0.21], colour: oakEdge })
      for (const end of [-1, 1]) {
        into.box([0.09, 0.5, 0.5], { at: [x + end * 1.24, 0.264, z], colour: oak })
        into.box([0.108, 0.22, 0.155], { at: [x + end * 1.24, 0.6, z - 0.12], colour: oakEdge })
      }
    }
  }
}

function sanctuary(into: BanquetDetailBuilder) {
  const wallZ = -8.31
  into.box([8.75, 0.15, 2.88], { at: [0, 0.102, -7.11], colour: trim })
  into.box([8.2, 0.128, 2.45], { at: [0, 0.235, -7.34], colour: stone })
  into.box([8.8, 0.18, 0.18], { at: [0, 0.4, wallZ], colour: relief })
  into.box([9.34, 0.16, 0.16], { at: [0, 4.69, wallZ], colour: trim })
  for (const x of [-3.6, -1.84, 0, 1.84, 3.6]) {
    panel(into, { x, z: wallZ, base: 1.12, spring: 2.85, width: 0.62, rise: 0.82 })
    rosette(into, [x, 3.02, wallZ + 0.08], 0.23)
    into.box([1.41, 0.075, 0.12], { at: [x, 0.99, wallZ], colour: trim })
  }
  into.box([2.66, 0.095, 0.91], { at: [0, 1.08, -6.62], colour: trim })
  into.box([2.31, 0.64, 0.65], { at: [0, 0.68, -6.62], colour: oak })
  into.box([2.35, 0.09, 0.73], { at: [0, 0.36, -6.62], colour: oakEdge })
  into.box([0.065, 0.48, 0.06], { at: [0, 0.73, -6.28], colour: brass })
  into.box([0.23, 0.06, 0.06], { at: [0, 0.79, -6.28], colour: brass })
  for (const x of [-1.01, 1.01]) {
    into.cylinder({ radius: 0.09, height: 0.054 }, { at: [x, 1.153, -6.67], colour: brass })
    into.cylinder({ radius: 0.025, height: 0.22 }, { at: [x, 1.28, -6.67], colour: 0xe7d8b8 })
  }
}

function annex(into: BanquetDetailBuilder) {
  const x = 6.71
  const z = 4.74
  into.box([3.62, 0.16, 7.92], { at: [x, -0.052, z], colour: oakEdge })
  into.box([0.22, 3.7, 7.92], { at: [8.52, 1.85, z], colour: stone })
  into.box([3.72, 3.7, 0.26], { at: [x, 1.85, 0.72], colour: plaster })
  into.box([1.36, 3.7, 0.28], { at: [5.51, 1.85, 8.7], colour: stone })
  into.box([1.04, 3.7, 0.28], { at: [8.08, 1.85, 8.7], colour: stone })
  into.box([1.6, 1.18, 0.28], { at: [6.9, 3.11, 8.7], colour: stone })
  archMoulding(into, { x: 6.89, z: 8.88, base: 0, spring: 1.78, width: 0.72, rise: 0.65 }, trim)
  into.box([1.15, 2.9, 0.13], { at: [5.39, 1.45, 5.53], colour: plaster })
  into.box([1.2, 2.9, 0.13], { at: [8.02, 1.45, 5.53], colour: plaster })
  into.box([1.4, 0.51, 0.13], { at: [6.68, 2.66, 5.53], colour: oakEdge })
  roof(into, { x, z, span: 2, edge: 3.68, rise: 0.81, long: 8.12 })
  councilFurniture(into)
}

function councilFurniture(into: BanquetDetailBuilder) {
  const x = 6.68
  const z = 2.82
  into.box([1.26, 0.1, 2.16], { at: [x, 0.77, z], colour: oak })
  for (const rx of [-1, 1]) {
    for (const rz of [-1, 1]) {
      into.box([0.09, 0.72, 0.09], { at: [x + rx * 0.53, 0.38, z + rz * 0.96], colour: oak })
    }
    for (const rz of [-0.55, 0.55]) {
      into.box([0.59, 0.1, 0.54], { at: [x + rx * 0.97, 0.43, z + rz], colour: oakEdge })
      into.box([0.08, 0.72, 0.53], { at: [x + rx * 1.25, 0.66, z + rz], colour: oak })
      into.box([0.46, 0.42, 0.42], { at: [x + rx * 0.97, 0.23, z + rz], colour: oak })
    }
  }
  into.box([1.9, 1.26, 0.22], { at: [x, 1.22, 0.9], colour: oak })
  for (const shelf of [0.78, 1.19, 1.61]) {
    into.box([1.94, 0.053, 0.285], { at: [x, shelf, 1.01], colour: oakEdge })
    for (let i = 0; i < 13; i++) {
      const h = 0.17 + ((i * 3) % 7) * 0.021
      into.box([0.075 + (i % 3) * 0.017, h, 0.15], {
        at: [x - 0.82 + i * 0.128, shelf + 0.027 + h / 2, 1.095],
        colour: [0x917153, 0x8b5244, 0x71725c][i % 3],
      })
    }
  }
}

export function buildChurch(): THREE.Group {
  const exterior = new BanquetDetailBuilder(THREE)
  const interior = new BanquetDetailBuilder(THREE)
  paving(exterior)
  sideShell(exterior)
  portal(exterior)
  turret(exterior, { x: -5.39, z: 6.9, height: 7.87, radius: 1.14 })
  turret(exterior, { x: 5.14, z: -5.45, height: 8.62, radius: 1.28 })
  turret(exterior, { x: -4.48, z: -6.63, height: 7.1, radius: 0.82 })
  cupola(exterior)
  churchSkyline(exterior)
  aisle(interior)
  sanctuary(interior)
  annex(interior)
  const root = new THREE.Group()
  root.name = 'meteor-city-church'
  root.add(exterior.finish('church-masonry-and-roofs'), interior.finish('church-nave-and-annex'))
  return root
}
