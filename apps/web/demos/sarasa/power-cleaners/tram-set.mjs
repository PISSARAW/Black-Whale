import * as T from 'three'
import {
  ball,
  bar,
  box,
  cream,
  cylinder,
  group,
  ink,
  line,
  mesh,
  teal,
  world,
} from './tram-rig.mjs'

let randomSeed = 395

export function rand() {
  randomSeed = (1664525 * randomSeed + 1013904223) >>> 0
  return randomSeed / 4294967296
}

for (const [x, w] of [
  [-13, 23],
  [17.2, 20.4],
]) {
  box(world, 0x4d6371, { x, y: -0.29, z: 0, w, h: 0.58, d: 5 })
  box(world, 0xc07767, { x, y: -0.03, z: -2.35, w, h: 0.15, d: 0.7 })
  box(world, 0xc07767, { x, y: -0.03, z: 2.37, w, h: 0.15, d: 0.7 })
  for (const z of [-0.69, 0.69]) {
    box(world, 0x273b4d, { x, y: 0.035, z, w, h: 0.07, d: 0.1 })
    box(world, 0xb4bdaf, { x, y: 0.082, z, w, h: 0.035, d: 0.065 })
  }
  for (let i = 0; i < w; i += 0.72) {
    box(world, 0x3f515d, {
      x: x - w / 2 + i,
      y: 0.009,
      z: 0,
      w: 0.13,
      h: 0.038,
      d: 1.72,
      outline: false,
    })
  }
  for (const z of [-2.57, 2.57]) {
    for (let i = 0; i < w - 0.3; i += 1.45) {
      const railX = x - w / 2 + i
      box(world, 0x304459, { x: railX, y: 0.53, z, w: 0.07, h: 1.03, d: 0.07, outline: false })
    }
    box(world, 0x314254, { x, y: 1.02, z, w, h: 0.085, d: 0.08 })
  }
}

for (const x of [-10.2, -2.7, 8, 15.8]) {
  box(world, 0x5c5a6a, { x, y: -5, z: 0, w: 1.7, h: 9.5, d: 1.8 })
  for (const z of [-2.26, 2.26]) {
    bar(world, 0x33394d, { a: [x, -5.8, z], b: [x - 3.2, -0.56, z], radius: 0.13 })
    bar(world, 0x33394d, { a: [x, -5.8, z], b: [x + 3.2, -0.56, z], radius: 0.13 })
  }
}

export const rubble = []

for (let i = 0; i < 96; i++) {
  const x = rand() * 43 - 21
  const y = -10.2 + rand() * 4
  const z = rand() * 17 - 8
  const lump = box(world, [0x634459, 0x4b526b, 0xa26469, 0x725469][i % 4], {
    x,
    y,
    z,
    w: 0.25 + 2.5 * rand(),
    h: 0.24 + rand(),
    d: 0.28 + 2.3 * rand(),
    outline: i < 20,
  })
  lump.rotation.set(rand(), rand() * 4, rand() - 0.5)
  rubble.push({ lump, x, y })
}

for (let i = 0; i < 49; i++) {
  const x = rand() * 110 - 55
  const z = -13 - rand() * 30
  const h = 2 + rand() * 14
  const y = h / 2 - 8
  const w = 1.5 + rand() * 4.1
  const facade = group(world, { x, y, z })
  box(facade, [0x6d627c, 0x775e71, 0x836576, 0x906879][i % 4], {
    x: 0,
    y: 0,
    z: 0,
    w,
    h,
    d: 1.8,
    outline: i % 4 === 0,
  })
  if (i < 25) {
    box(facade, 0x4d526b, { x: 0, y: h / 2 + 0.25, z: 0, w: w * 0.8, h: 0.5, d: 1.55 })
    for (let row = -h / 2 + 1; row < h / 2 - 0.6; row += 1.27) {
      for (const column of [-w * 0.24, w * 0.24]) {
        box(facade, rand() < 0.33 ? 0xf2b27f : 0x4f536b, {
          x: column,
          y: row,
          z: 0.915,
          w: w * 0.2,
          h: 0.32,
          d: 0.028,
          outline: false,
        })
      }
    }
  }
}

export const wheel = group(world)

const rimMesh = mesh(wheel, new T.TorusGeometry(0.35, 0.07, 7, 20), {
  color: 0x40525e,
  x: 0,
  y: 0,
  z: 0,
})

rimMesh.add(new T.LineSegments(new T.EdgesGeometry(rimMesh.geometry, 39), line))

for (let i = 0; i < 5; i++) {
  const a = i * Math.PI * 0.4
  bar(wheel, cream, { a: [0, 0, 0], b: [Math.cos(a) * 0.33, Math.sin(a) * 0.33, 0], radius: 0.035 })
}

export const tram = group(world)

box(tram, ink, { x: 0, y: 0.31, z: 0, w: 6.05, h: 0.34, d: 1.94 })

box(tram, teal, { x: 0, y: 0.78, z: 0, w: 6.08, h: 0.64, d: 1.97 })

box(tram, cream, { x: 0, y: 1.025, z: 0, w: 6.13, h: 0.165, d: 2.02 })

box(tram, 0x273d50, { x: 0, y: 2.59, z: 0, w: 6.13, h: 0.26, d: 2.1 })

box(tram, teal, { x: 0, y: 2.77, z: 0, w: 5.9, h: 0.15, d: 1.98 })

for (const x of [-2.96, -1.94, -0.85, 0.29, 1.39, 2.94]) {
  for (const z of [-0.95, 0.95]) box(tram, cream, { x, y: 1.83, z, w: 0.13, h: 1.1, d: 0.12 })
}

for (const x of [-2.46, -1.38, -0.28, 0.84, 1.88]) {
  box(tram, 0x9acaad, { x, y: 1.79, z: -0.978, w: 0.88, h: 0.93, d: 0.045 })
  box(tram, 0x7d9488, { x, y: 1.14, z: 0.63, w: 0.17, h: 0.27, d: 0.58 })
}

for (const z of [-0.64, 0.64]) {
  ball(tram, 0xffc674, { x: 3.052, y: 0.87, z, sx: 0.09, sy: 0.15, sz: 0.15 })
  box(tram, 0xf8ddaa, { x: 3.04, y: 2.41, z, w: 0.055, h: 0.15, d: 0.52 })
  box(tram, 0xb4ceba, { x: 2.98, y: 1.83, z, w: 0.07, h: 1.1, d: 0.12 })
}

for (const x of [-2.18, 2.15]) {
  for (const z of [-0.74, 0.74]) {
    const bogie = mesh(tram, cylinder, { color: 0x283342, x, y: 0.22, z })
    bogie.rotation.x = Math.PI / 2
    bogie.scale.set(0.33, 0.22, 0.33)
    const hub = ball(tram, 0x8c9794, {
      x,
      y: 0.22,
      z: z + Math.sign(z) * 0.12,
      sx: 0.16,
      sy: 0.16,
      sz: 0.06,
    })
    hub.rotation.z = x
  }
}

box(tram, 0x283b53, { x: 0, y: 2.9, z: 0, w: 1.15, h: 0.17, d: 0.68 })

bar(tram, 0x343d52, { a: [-0.58, 2.93, 0], b: [0.2, 3.54, 0], radius: 0.052 })

bar(tram, 0x343d52, { a: [0.2, 3.54, 0], b: [1.01, 3.32, 0], radius: 0.052 })

export const deck = group(world)

box(deck, 0xc67143, { x: 0, y: 0, z: 0, w: 7.24, h: 0.17, d: 1.27 })

for (let i = 0; i < 13; i++) {
  box(deck, i % 2 ? 0xc99565 : 0xa86a48, {
    x: i * 0.55 - 3.3,
    y: 0.105,
    z: 0,
    w: 0.52,
    h: 0.045,
    d: 1.18,
    outline: i % 3 === 0,
  })
}

for (const z of [-0.65, 0.65]) {
  box(deck, 0xe7a454, { x: 0, y: 0.05, z, w: 7.28, h: 0.17, d: 0.085 })
}

const coupling = group(world, { x: 7.27, y: 0.165, z: 0.95 })

box(coupling, 0x2a4551, { x: 0, y: 0.3, z: 0, w: 0.68, h: 0.59, d: 0.65 })

box(coupling, 0xc08d58, { x: 0, y: 0.64, z: 0, w: 0.25, h: 0.11, d: 0.76 })

export const latch = box(coupling, 0xffcc67, { x: 0, y: 0.75, z: 0.38, w: 0.15, h: 0.36, d: 0.1 })

export const cable = bar(world, 0xd8c19b, { a: [0, 0, 0], b: [1, 0, 0], radius: 0.045 })

export const deckCable = bar(world, 0xf2c57d, { a: [0, 0, 0], b: [1, 0, 0], radius: 0.028 })
