import * as THREE from 'three'
import { BanquetDetailBuilder, type Point3 } from '../../../src/lib/tour/banquetDetailBuilder'

const tones = {
  plaster: 0xb8a998,
  arch: 0xd0bfa5,
  dust: 0x857462,
  wood: 0x6e5140,
  darkWood: 0x563e31,
  edge: 0xa68263,
  charcoal: 0x393334,
  black: 0x202426,
  steel: 0x7d7776,
  paper: 0xd8c8a9,
}

function planks(builder: BanquetDetailBuilder) {
  builder.box([7.44, 0.18, 6.44], { at: [0, -0.105, 0], colour: tones.darkWood })
  const grain = [0x887052, 0x85694d, 0x8e7154, 0x987c5d, 0x907456]
  for (let lane = 0; lane < 31; lane++) {
    const x = (lane - 15) * 0.24
    const seam = (lane % 4) * 0.36
    const lengths = [2.4 + seam, 2.45 - seam, 1.55]
    let edge = -3.2
    lengths.forEach((length, index) => {
      builder.box([0.235, 0.017, length - 0.009], {
        at: [x, -0.0085, edge + length / 2],
        colour: grain[(lane * 7 + index * 3) % grain.length]!,
      })
      edge += length
    })
  }
}

function architecture(builder: BanquetDetailBuilder) {
  builder.box([7.44, 3.34, 0.17], { at: [0, 1.67, -3.21], colour: tones.plaster })
  for (const x of [-3.65, 3.65]) {
    builder.box([0.16, 3.34, 6.4], { at: [x, 1.67, 0], colour: tones.plaster })
    builder.box([0.045, 0.13, 6.36], { at: [x * 0.974, 0.065, 0], colour: tones.wood })
    builder.box([0.047, 0.085, 6.36], { at: [x * 0.974, 0.99, 0], colour: tones.edge })
  }
  for (const y of [0.06, 0.99, 3.23]) {
    builder.box([7.29, 0.105, 0.045], { at: [0, y, -3.108], colour: tones.wood })
  }
  for (const z of [-2.7, -0.95, 0.8, 2.55]) {
    builder.box([7.28, 0.16, 0.17], { at: [0, 3.25, z], colour: tones.wood })
  }
  for (const x of [-2.93, -2.29, 1.64, 2.36, 3.05]) {
    builder.box([0.012, 0.79, 0.018], { at: [x, 0.53, -3.108], colour: tones.dust })
  }
}

function entrance() {
  const builder = new BanquetDetailBuilder(THREE)
  const doorX = -2.02
  builder.box([1.13, 2.58, 0.21], { at: [-3.13, 1.29, 3.18], colour: tones.plaster })
  builder.box([5.195, 2.58, 0.21], { at: [1.1225, 1.29, 3.18], colour: tones.plaster })
  builder.box([7.44, 0.78, 0.21], { at: [0, 2.97, 3.18], colour: tones.plaster })
  for (const offset of [-0.565, 0.565]) {
    builder.box([0.11, 2.47, 0.26], {
      at: [doorX + offset, 1.235, 3.17],
      colour: tones.darkWood,
    })
  }
  builder.box([1.24, 0.11, 0.26], { at: [doorX, 2.48, 3.17], colour: tones.darkWood })
  const root = builder.finish('av-room-reverse-wall')
  const leaf = doorLeaf()
  leaf.position.set(-2.51, 0, 3.2)
  leaf.rotation.y = -0.52
  root.add(leaf)
  return root
}

function doorLeaf() {
  const door = new BanquetDetailBuilder(THREE)
  door.box([0.97, 2.38, 0.058], { at: [0.485, 1.207, 0], colour: tones.wood })
  for (const y of [0.55, 1.64]) {
    door.box([0.78, 0.87, 0.023], { at: [0.485, y, -0.029], colour: tones.darkWood })
    door.box([0.72, 0.8, 0.011], { at: [0.485, y, -0.044], colour: tones.edge })
  }
  door.box([0.052, 0.16, 0.016], { at: [0.86, 1.05, -0.04], colour: tones.steel })
  door.sphere([0.028, 0.028, 0.04], { at: [0.86, 1.06, -0.07], colour: 0xa78a58 })
  return door.finish('av-room-door-leaf')
}

function archiveFurniture(builder: BanquetDetailBuilder) {
  const sx = -2.37
  builder.box([1.58, 1.68, 0.05], { at: [sx, 0.99, -3.04], colour: tones.darkWood })
  for (const offset of [-0.8, 0.8]) {
    builder.box([0.045, 1.73, 0.39], { at: [sx + offset, 0.99, -2.84], colour: tones.wood })
  }
  for (const y of [0.17, 0.7, 1.24, 1.85]) {
    builder.box([1.64, 0.048, 0.42], { at: [sx, y, -2.81], colour: tones.edge })
  }
  const jackets = [0x705543, 0x796c56, 0x677079, 0x855b56, 0x7d7756, 0x48484b]
  for (const shelf of [0.725, 1.265]) {
    for (let index = 0; index < 12; index++) {
      const h = 0.18 + (index % 4) * 0.021
      const x = sx - 0.53 + index * 0.048
      builder.box([0.038, h, 0.151], {
        at: [x, shelf + h / 2, -2.67],
        colour: jackets[(index * 5 + Math.round(shelf * 4)) % jackets.length]!,
      })
      builder.box([0.028, 0.039, 0.002], {
        at: [x, shelf + h * 0.7, -2.594],
        colour: tones.paper,
      })
    }
    builder.box([0.4, 0.21, 0.28], {
      at: [sx + 0.43, shelf + 0.105, -2.75],
      colour: 0x8c785f,
    })
  }
  builder.box([0.68, 0.33, 0.36], { at: [sx, 0.36, -2.85], colour: 0x807777 })
  builder.box([0.45, 0.045, 0.015], { at: [sx, 0.4, -2.666], colour: tones.charcoal })
}

function wallWindow(builder: BanquetDetailBuilder) {
  const x = 0.77
  builder.box([1.41, 1.31, 0.06], { at: [x, 2.17, -3.096], colour: tones.darkWood })
  builder.box([1.26, 1.15, 0.03], { at: [x, 2.17, -3.053], colour: 0x677579 })
  for (const offset of [-0.55, 0, 0.55]) {
    builder.box([0.044, 1.16, 0.036], { at: [x + offset, 2.17, -3.027], colour: tones.edge })
  }
  builder.box([1.24, 0.043, 0.035], { at: [x, 2.14, -3.026], colour: tones.edge })
  builder.box([1.48, 0.061, 0.22], { at: [x, 1.52, -3.001], colour: tones.arch })
  for (const offset of [-0.69, -0.62, 0.62, 0.69]) {
    builder.box([0.1, 1.23, 0.071], {
      at: [x + offset, 2.18, -2.983],
      colour: offset > 0 ? 0x9e886e : 0x94806b,
    })
  }
}

function videoCart(builder: BanquetDetailBuilder) {
  for (const x of [-0.48, 0.48]) {
    for (const z of [-0.25, 0.25]) {
      builder.box([0.055, 0.77, 0.055], { at: [x, 0.42, z], colour: tones.charcoal })
      builder.cylinder(
        { radius: 0.039, height: 0.034, sides: 14 },
        {
          at: [x, 0.041, z],
          rotation: [Math.PI / 2, 0, 0],
          colour: tones.black,
        },
      )
    }
  }
  for (const y of [0.27, 0.51, 0.81]) {
    builder.box([1.06, 0.042, 0.62], { at: [0, y, 0], colour: tones.wood })
    builder.box([1.08, 0.017, 0.017], { at: [0, y, 0.32], colour: tones.edge })
  }
}

function vcr(builder: BanquetDetailBuilder) {
  builder.box([0.48, 0.1, 0.33], { at: [-0.1, 0.583, 0.035], colour: tones.charcoal })
  builder.box([0.465, 0.092, 0.016], { at: [-0.1, 0.583, 0.207], colour: 0x4c4947 })
  builder.box([0.25, 0.027, 0.009], { at: [-0.175, 0.602, 0.22], colour: tones.black })
  builder.box([0.075, 0.026, 0.009], { at: [0.061, 0.606, 0.22], colour: 0x2d3b35 })
  builder.box([0.035, 0.005, 0.003], { at: [0.061, 0.607, 0.226], colour: 0x84a185 })
  for (const x of [-0.263, -0.224, -0.185, -0.146, -0.107]) {
    builder.box([0.023, 0.008, 0.009], { at: [x, 0.568, 0.222], colour: tones.steel })
  }
}

function tape(builder: BanquetDetailBuilder, at: Point3) {
  const [x, y, z] = at
  builder.box([0.187, 0.025, 0.104], { at, colour: tones.black })
  builder.box([0.13, 0.002, 0.036], { at: [x, y + 0.014, z + 0.018], colour: tones.paper })
  for (const offset of [-0.047, 0.047]) {
    builder.cylinder(
      { radius: 0.014, height: 0.002, sides: 12 },
      {
        at: [x + offset, y + 0.014, z - 0.025],
        colour: tones.steel,
      },
    )
  }
}

function cathodeTube() {
  const width = 0.6
  const height = 0.44
  const geometry = new THREE.PlaneGeometry(width, height, 24, 18)
  const position = geometry.getAttribute('position')
  for (let index = 0; index < position.count; index++) {
    const u = position.getX(index) / (width / 2)
    const v = position.getY(index) / (height / 2)
    const corner = 1 - 0.065 * Math.abs(u * v) ** 4
    position.setXYZ(
      index,
      position.getX(index) * corner,
      position.getY(index) * corner,
      0.027 * (1 - (u * u + v * v) / 2),
    )
  }
  geometry.computeVertexNormals()
  const material = new THREE.MeshStandardMaterial({
    color: 0x465b55,
    roughness: 0.26,
    metalness: 0.22,
  })
  const screen = new THREE.Mesh(geometry, material)
  screen.name = 'av-crt-screen'
  screen.position.set(-0.066, 1.162, 0.257)
  return screen
}

function crtCabinet(builder: BanquetDetailBuilder) {
  builder.box([0.86, 0.644, 0.508], { at: [0, 1.153, -0.036], colour: tones.charcoal })
  builder.box([0.796, 0.592, 0.033], { at: [0, 1.153, 0.228], colour: 0x504843 })
  builder.box([0.638, 0.49, 0.016], { at: [-0.066, 1.163, 0.247], colour: tones.black })
  builder.box([0.7, 0.45, 0.083], { at: [0, 1.14, -0.314], colour: tones.black })
  for (let slot = 0; slot < 11; slot++) {
    builder.box([0.084, 0.006, 0.004], {
      at: [0.31, 1.13 + slot * 0.014, 0.247],
      colour: tones.black,
    })
  }
  for (const y of [1.03, 1.08]) {
    builder.cylinder(
      { radius: 0.022, height: 0.024, sides: 18 },
      {
        at: [0.308, y, 0.253],
        colour: tones.steel,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
  }
  builder.box([0.014, 0.009, 0.003], { at: [0.308, 0.986, 0.248], colour: 0x974745 })
}

function playbackStation() {
  const builder = new BanquetDetailBuilder(THREE)
  videoCart(builder)
  vcr(builder)
  tape(builder, [0.22, 0.542, 0.14])
  tape(builder, [0.16, 0.301, 0.13])
  crtCabinet(builder)
  const root = builder.finish('av-playback-station')
  root.add(cathodeTube())
  root.position.set(2.44, 0, -0.42)
  root.rotation.y = -Math.PI / 2
  return root
}

function microphone() {
  const builder = new BanquetDetailBuilder(THREE)
  const mx = 1.19
  const mz = -0.16
  builder.cylinder(
    { radius: 0.175, height: 0.04, sides: 28 },
    {
      at: [mx, 0.022, mz],
      colour: tones.charcoal,
    },
  )
  builder.cylinder({ radius: 0.016, height: 1.04 }, { at: [mx, 0.53, mz], colour: tones.steel })
  builder.cylinder({ radius: 0.023, height: 0.07 }, { at: [mx, 0.83, mz], colour: tones.charcoal })
  builder.cylinder(
    { radius: 0.021, height: 0.165 },
    {
      at: [mx - 0.031, 1.082, mz],
      colour: tones.black,
      rotation: [0, 0, Math.PI / 2.45],
    },
  )
  builder.sphere([0.046, 0.042, 0.037], {
    at: [mx - 0.107, 1.107, mz],
    colour: 0x888280,
  })
  for (const y of [1.084, 1.096, 1.108, 1.12, 1.132]) {
    const radius = 0.036 * Math.sqrt(1 - ((y - 1.108) / 0.039) ** 2)
    builder.ring(
      { radius, tube: 0.0015 },
      {
        at: [mx - 0.107, y, mz],
        colour: tones.charcoal,
        rotation: [Math.PI / 2, 0, 0],
      },
    )
  }
  builder.curve(
    [
      [mx + 0.045, 1.05, mz],
      [mx + 0.13, 0.94, mz + 0.06],
      [mx + 0.09, 0.31, mz + 0.1],
      [mx + 0.12, 0.013, mz + 0.22],
      [mx + 0.46, 0.009, mz + 0.44],
      [2.17, 0.015, 0.07],
      [2.65, 0.017, -0.17],
      [2.69, 0.51, -0.34],
    ],
    0.006,
    { at: [0, 0, 0], colour: tones.black },
  )
  return builder.finish('av-recording-microphone')
}

export function buildAvRoom(): THREE.Group {
  const builder = new BanquetDetailBuilder(THREE)
  architecture(builder)
  planks(builder)
  archiveFurniture(builder)
  wallWindow(builder)
  const root = builder.finish('meteor-city-av-room')
  root.add(entrance(), playbackStation(), microphone())
  return root
}
