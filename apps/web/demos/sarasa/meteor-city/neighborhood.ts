import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const soil = 0x8e7960
const timber = 0x574939
const trim = 0x746047
const plaster = 0xaf9675
const shelter = 0x4e4137
const stone = 0x8a8070

type Builder = BanquetDetailBuilder
type Front = {
  at: Point3
  side: -1 | 1
  width: number
  height: number
  wall: number
  roof: number
  cloth: number
  kind: 'house' | 'stall' | 'nurse'
}

const fronts: readonly Front[] = [
  {
    at: [-4.18, 0, 0],
    side: -1,
    width: 5.2,
    height: 3.13,
    wall: 0xad9477,
    roof: 0x6e6252,
    cloth: 0xb7a180,
    kind: 'nurse',
  },
  {
    at: [-4.38, 0, 6],
    side: -1,
    width: 5.7,
    height: 3.8,
    wall: 0x857866,
    roof: 0x695f51,
    cloth: 0x8e8870,
    kind: 'stall',
  },
  {
    at: [-4.3, 0, 12.22],
    side: -1,
    width: 5.85,
    height: 3.05,
    wall: 0xb8a385,
    roof: 0x726052,
    cloth: 0xa9997c,
    kind: 'house',
  },
  {
    at: [-4.1, 0, -6.08],
    side: -1,
    width: 5.8,
    height: 3.55,
    wall: 0xa48e74,
    roof: 0x68665c,
    cloth: 0x898c79,
    kind: 'stall',
  },
  {
    at: [-4.36, 0, -12.35],
    side: -1,
    width: 6.05,
    height: 3.3,
    wall: 0x92836a,
    roof: 0x645546,
    cloth: 0xb29b76,
    kind: 'house',
  },
  {
    at: [4.25, 0, 0.6],
    side: 1,
    width: 5.12,
    height: 3.5,
    wall: 0xa89075,
    roof: 0x68584e,
    cloth: 0x917d69,
    kind: 'stall',
  },
  {
    at: [4.14, 0, 6.4],
    side: 1,
    width: 5.7,
    height: 3.25,
    wall: 0xb7a487,
    roof: 0x696b5d,
    cloth: 0xada489,
    kind: 'house',
  },
  {
    at: [4.34, 0, 12.48],
    side: 1,
    width: 5.85,
    height: 4.02,
    wall: 0x98846f,
    roof: 0x6d5f55,
    cloth: 0xa38d6b,
    kind: 'stall',
  },
  {
    at: [4.2, 0, -5.33],
    side: 1,
    width: 5.75,
    height: 3.7,
    wall: 0x9c937b,
    roof: 0x5b6258,
    cloth: 0x8a8b7b,
    kind: 'stall',
  },
  {
    at: [4.38, 0, -11.42],
    side: 1,
    width: 5.64,
    height: 3.1,
    wall: 0xb7a081,
    roof: 0x6c5a50,
    cloth: 0xad997c,
    kind: 'house',
  },
]

function variation(index: number) {
  return ((index * 67 + 53) % 271) / 271
}

function streetGround() {
  const b = new BanquetDetailBuilder(THREE)
  b.box([26, 0.18, 49], { at: [0, -0.09, 0], colour: soil })
  const darks = [0x837058, 0x887459, 0x9d8769, 0x927c61, 0x9a8063]
  for (let i = 0; i < 104; i++) {
    const t = variation(i)
    b.sphere([0.06 + t * 0.14, 0.006 + t * 0.01, 0.04 + t * 0.23], {
      at: [(variation(i * 5 + 2) - 0.5) * 8.3, 0.003, (variation(i * 3 + 97) - 0.5) * 40],
      colour: darks[i % darks.length],
    })
  }
  for (const x of [-3.21, 3.21]) {
    for (let i = 0; i < 51; i++) {
      const t = variation(i + x * 100 + 330)
      b.box([0.29, 0.12, 0.55 + t * 0.12], {
        at: [x + 0.09 * t, 0.04, i * 0.69 - 16.9],
        colour: darks[i % darks.length],
        rotation: [t * 0.14, (t - 0.5) * 0.24, 0],
      })
    }
  }
  return b.finish('neighborhood-dirt-road')
}

function windowFrame(b: Builder, at: Point3) {
  const [x, y, z] = at
  b.box([0.76, 0.68, 0.045], { at, colour: shelter })
  b.box([0.92, 0.078, 0.22], { at: [x, y - 0.32, z], colour: trim })
  for (const s of [-1, 1]) {
    b.box([0.085, 0.7, 0.11], { at: [x + 0.38 * s, y, z + 0.02], colour: timber })
    b.box([0.076, 0.66, 0.055], { at: [x + 0.11 * s, y, z + 0.035], colour: trim })
  }
}

function buildingShell(b: Builder, front: Front) {
  const { width, height, wall, roof } = front
  b.box([width, 0.16, 3.53], { at: [0, 0.035, -1.68], colour: stone })
  b.box([width, height, 0.18], { at: [0, height / 2, -3.32], colour: wall })
  for (const x of [-width / 2, width / 2]) {
    b.box([0.16, height, 3.38], { at: [x, height / 2, -1.69], colour: wall })
    b.box([0.14, height, 0.17], { at: [x, height / 2, 0.02], colour: timber })
  }
  b.box([width + 0.42, 0.14, 3.98], {
    at: [0, height + 0.09, -1.63],
    rotation: [-0.12, 0, 0],
    colour: roof,
  })
  b.box([width + 0.38, 0.11, 0.15], { at: [0, height + 0.21, 0.29], colour: timber })
  const count = Math.floor(width / 0.23)
  for (let i = 0; i < count; i++) {
    b.box([0.018, 0.03, 3.9], {
      at: [((i + 0.5) * width) / count - width / 2, height + 0.165, -1.63],
      rotation: [-0.12, 0, 0],
      colour: timber,
    })
  }
}

function houseFront(b: Builder, front: Front) {
  b.box([front.width, front.height, 0.14], {
    at: [0, front.height / 2, -0.025],
    colour: front.wall,
  })
  for (let i = 0; i < 14; i++) {
    const x = ((i + 0.5) / 14 - 0.5) * front.width
    b.box([0.022, front.height - 0.1, 0.035], {
      at: [x, front.height / 2 + 0.025, 0.057],
      colour: trim,
    })
  }
  b.box([0.95, 1.94, 0.09], { at: [0.64, 1.06, 0.09], colour: timber })
  b.box([0.72, 1.74, 0.056], { at: [0.64, 1.02, 0.155], colour: 0x8d7558 })
  b.sphere([0.035, 0.035, 0.035], { at: [0.88, 1.02, 0.204], colour: 0x423e37 })
  windowFrame(b, [-1.23, 1.52, 0.095])
  windowFrame(b, [1.88, 1.46, 0.095])
}

function clothHeight(u: number, v: number) {
  return 2.62 - v * 0.37 - Math.sin(Math.PI * v) * 0.09 + Math.sin(u * Math.PI * 7) * v * 0.037
}

function canopyMesh(width: number, colour: number) {
  const geometry = new THREE.PlaneGeometry(width, 1.86, 21, 7)
  const position = geometry.getAttribute('position')
  const colors = []
  const base = new THREE.Color(colour)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    const v = 0.5 - position.getY(i) / 1.86
    const u = x / width + 0.5
    position.setXYZ(i, x, clothHeight(u, v), 0.13 + 1.86 * v)
    const shade = 0.92 + 0.07 * Math.cos(Math.floor(u * 7) * 2)
    colors.push(base.r * shade, base.g * shade, base.b * shade)
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  const cloth = new THREE.Mesh(
    geometry,
    new THREE.MeshLambertMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
    }),
  )
  cloth.name = 'street-sailcloth'
  return cloth
}

function stallFrame(b: Builder, front: Front) {
  const half = front.width * 0.5
  const side = half - 0.57
  const lintel = front.height - 2.38
  b.box([front.width, lintel, 0.14], {
    at: [0, 2.38 + lintel / 2, -0.045],
    colour: front.wall,
  })
  for (const sign of [-1, 1]) {
    b.box([0.87, 2.43, 0.16], { at: [sign * (half - 0.43), 1.23, -0.04], colour: front.wall })
    b.box([0.09, 2.26, 0.09], { at: [sign * side, 1.13, 1.95], colour: trim })
    b.box([0.48, 0.73, 1.18], {
      at: [sign * (half - 0.57), 0.48, -0.77],
      colour: shelter,
    })
  }
  b.box([front.width - 0.55, 0.13, 0.16], { at: [0, 2.42, 0.04], colour: timber })
  b.box([front.width - 0.76, 0.06, 0.069], { at: [0, 2.23, 1.95], colour: timber })
  for (let i = 0; i < 13; i++) {
    const x = ((i + 0.5) / 13 - 0.5) * (front.width - 0.52)
    b.box([0.19, 0.14 + 0.035 * variation(i), 0.035], {
      at: [x, 2.18 - variation(i) * 0.027, 1.985],
      colour: front.cloth,
    })
  }
}

function crate(b: Builder, at: Point3, scale = 1) {
  const [x, y, z] = at
  b.box([0.58 * scale, 0.325 * scale, 0.43 * scale], {
    at: [x, y + 0.1625 * scale, z],
    colour: 0x9c815b,
  })
  for (const end of [-1, 1]) {
    b.box([0.058 * scale, 0.34 * scale, 0.447 * scale], {
      at: [x + end * 0.241 * scale, y + 0.17 * scale, z],
      colour: trim,
    })
    b.box([0.53 * scale, 0.034 * scale, 0.014 * scale], {
      at: [x, y + 0.121 * scale, z + end * 0.219 * scale],
      colour: timber,
    })
  }
}

function basket(b: Builder, at: Point3, scale = 1) {
  const [x, y, z] = at
  b.cylinder(
    { radius: 0.21 * scale, bottom: 0.15 * scale, height: 0.23 * scale, sides: 12, open: true },
    {
      at: [x, y + 0.116 * scale, z],
      colour: 0x9e8153,
    },
  )
  b.cylinder(
    { radius: 0.157 * scale, height: 0.015 * scale, sides: 12 },
    {
      at: [x, y + 0.028 * scale, z],
      colour: 0x72583e,
    },
  )
  for (const band of [0.08, 0.14, 0.224]) {
    b.ring(
      { radius: (0.15 + band * 0.26) * scale, tube: 0.012 * scale },
      {
        at: [x, y + band * scale, z],
        colour: 0xad9366,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
  }
}

function workbench(b: Builder, kind: 'stall' | 'nurse') {
  const nursed = kind === 'nurse'
  const center: Point3 = nursed ? [-0.5, 0.74, 0.19] : [0.28, 0.71, 0.57]
  const [x, y, z] = center
  b.box([2.28, 0.075, 0.69], { at: center, colour: 0x9c805e })
  for (const dx of [-0.96, 0.96]) {
    for (const dz of [-0.26, 0.26]) {
      b.box([0.1, y, 0.1], { at: [x + dx, y / 2, z + dz], colour: timber })
    }
  }
  b.box([0.52, 0.028, 0.45], { at: [x - 0.11, y + 0.05, z + 0.028], colour: 0xac977d })
  basket(b, [x + 0.71, y + 0.04, z - 0.06], 0.95)
  crate(b, [x - 0.73, y + 0.039, z - 0.043], 0.62)
  crate(b, [1.61, 0.04, 0.79], 1)
  basket(b, [-1.23, 0.04, 1.15], 1.25)
}

function workShelves(b: Builder, kind: 'stall' | 'nurse') {
  for (const x of [-1.72, 1.69]) {
    b.box([0.11, 1.92, 0.15], { at: [x, 1.04, -2.91], colour: trim })
  }
  for (const y of [0.5, 1.04, 1.61]) {
    b.box([3.44, 0.074, 0.43], { at: [0, y, -2.91], colour: timber })
    basket(b, [-1.21, y + 0.037, -2.83], 0.76 + y * 0.16)
    crate(b, [0.95, y + 0.037, -2.91], 0.7)
  }
  if (kind === 'nurse') {
    for (let i = 0; i < 5; i++) {
      const x = 1.34 + i * 0.12
      b.box([0.094, 0.46 + 0.06 * i, 0.075], { at: [x, 1.96, -0.35 - i * 0.16], colour: plaster })
    }
    b.box([0.74, 0.34, 0.53], { at: [0.74, 0.26, -0.63], colour: trim })
  }
}

function buildFront(front: Front) {
  const b = new BanquetDetailBuilder(THREE)
  buildingShell(b, front)
  if (front.kind === 'house') houseFront(b, front)
  else {
    stallFrame(b, front)
    workbench(b, front.kind)
    workShelves(b, front.kind)
  }
  const group = b.finish(
    front.kind === 'nurse' ? 'sarasa-nurse-open-work-area' : 'residential-front',
  )
  if (front.kind !== 'house') group.add(canopyMesh(front.width - 0.59, front.cloth))
  group.rotation.y = (-front.side * Math.PI) / 2
  group.position.set(...front.at)
  return group
}

function handcart() {
  const b = new BanquetDetailBuilder(THREE)
  b.box([0.86, 0.11, 1.12], { at: [0, 0.49, 0], colour: trim })
  b.box([1.13, 0.1, 0.09], { at: [0, 0.39, 0], colour: timber })
  for (const x of [-0.5, 0.5]) {
    const rotation: Point3 = [0, Math.PI / 2, 0]
    b.ring({ radius: 0.31, tube: 0.027 }, { at: [x, 0.34, 0], rotation, colour: timber })
    for (let i = 0; i < 6; i++) {
      b.box([0.033, 0.57, 0.034], {
        at: [x, 0.34, 0],
        rotation: [(i * Math.PI) / 6, 0, 0],
        colour: trim,
      })
    }
    b.box([0.045, 0.08, 1.05], { at: [x * 0.64, 0.52, 0.99], colour: timber })
  }
  crate(b, [0.04, 0.54, -0.08], 0.97)
  basket(b, [-0.124, 0.55, 0.34], 0.73)
  const root = b.finish('neighborhood-handcart')
  root.position.set(1.58, 0, -8.67)
  root.rotation.y = -0.28
  return root
}

function distantFronts() {
  const b = new BanquetDetailBuilder(THREE)
  for (const end of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      const h = 2.4 + variation(i + 100) * 2.2
      b.box([2.1, h, 2.8], {
        at: [i * 3.48 + 1.15, h / 2, end * (19 + variation(i + 80) * 2)],
        colour: plaster,
      })
      b.box([2.41, 0.14, 3.15], {
        at: [i * 3.48 + 1.15, h + 0.03, end * (19 + variation(i + 80) * 2)],
        colour: timber,
      })
    }
  }
  return b.finish('neighborhood-roofline')
}

export function buildNeighborhood(): THREE.Group {
  const root = new THREE.Group()
  root.name = 'meteor-city-neighborhood'
  root.add(streetGround(), distantFronts(), handcart(), ...fronts.map(buildFront))
  return root
}
