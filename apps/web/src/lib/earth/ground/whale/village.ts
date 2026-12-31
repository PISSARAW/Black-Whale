import { elevation } from './land'
import type { Scenery, XYZ } from './shapes'
const wood = 0x663f2c,
  white = 0xfff0ce,
  roof = 0xad4632,
  glass = 0x416275
function cottage(p: Scenery, [x, z]: [number, number], color?: number) {
  const main = color === undefined
  const tiles = color ?? roof
  const h = elevation(x, z),
    s = main ? 1 : 0.64
  function box(
    [a, b, c]: XYZ,
    [w, y, d]: XYZ,
    { color: t, pitch: rx = 0, roll: rz = 0 }: { color: number; pitch?: number; roll?: number },
  ) {
    p.add('box', [x + s * a, h + s * b, z + s * c], {
      size: [w * s, y * s, d * s],
      color: t,
      rotation: [rx, 0, rz],
    })
  }
  p.block([x, z], [5 * s + 0.25, 3.55 * s + 0.22])
  box([0, 2.4, 0], [9.8, 6.6, 6.8], { color: white })
  box([0, 0.15, 0], [10, 0.65, 6.96], { color: 0x897768 })
  gable()
  function gable() {
    for (const i of [-1, 1]) {
      for (const j of [-1, 1]) box([i * 4.85, 3, j * 3.4], [0.22, 6, 0.22], { color: wood })
      box([0, 6.75, i * 1.94], [11, 0.3, 4.7], { color: tiles, pitch: i * 0.56 })
      for (let k = 0; k < 12; k++)
        box([0, 5.55 + k * 0.215, i * (3.92 - k * 0.31)], [11.04, 0.075, 0.22], {
          color: 0x813e32,
          pitch: i * 0.56,
        })
      for (let j = 0; j < 12; j++)
        box([i * 4.85, 5.79 + j * 0.17, 0], [0.14, 0.19, 6.8 - j * 0.56], { color: white })
    }
  }
  box([0, 8.05, 0], [11.1, 0.24, 0.25], { color: wood })
  box([-1.25, 8.05, 0.8], [0.93, 2, 0.86], { color: 0xbfa990 })
  box([-1.25, 9.06, 0.8], [1.08, 0.24, 1.04], { color: wood })
  for (const b of [0.6, 3.1, 5.54]) box([0, b, 0], [9.95, 0.16, 6.97], { color: wood })
  function window([a, b, c]: XYZ, w: number) {
    box([a, b, c], [w + 0.22, 1.68, 0.19], { color: wood })
    box([a, b, c - 0.11], [w, 1.42, 0.09], { color: glass })
    for (const i of [-1, 0, 1])
      box([a + i * w * 0.33, b + 0.03, c - 0.17], [0.057, 1.43, 0.05], { color: white })
    for (const i of [-1, 1]) box([a, b + i * 0.24, c - 0.17], [w, 0.054, 0.06], { color: white })
    box([a, b - 0.86, c - 0.1], [w + 0.36, 0.13, 0.43], { color: wood })
  }
  for (const i of [-1, 1]) {
    window([i * 2.15, 4.3, -3.45], 1.36)
    window([i * 3.52, 1.83, -3.46], 1.52)
    box([i * 2.75, 6.4, -3.06], [1.87, 1.7, 1.15], { color: wood })
    window([i * 2.75, 6.43, -3.69], 1.15)
    for (const j of [-1, 1])
      box([i * 2.75 + j * 0.58, 7.53, -2.62], [1.55, 0.18, 2.74], {
        color: tiles,
        pitch: 0,
        roll: -j * 0.75,
      })
  }
  box([0.8, 1.45, -3.52], [1.58, 2.73, 0.27], { color: wood })
  box([0.8, 1.48, -3.68], [1.33, 2.45, 0.07], { color: 0x447275 })
  p.add('round', [x + s * 0.34, h + 1.4 * s, z - 3.78 * s], {
    size: [0.09, 0.09, 0.09],
    color: 0xe8c062,
  })
  window([-1.3, 1.8, -3.5], 1.44)
  if (!main) return
  garden()
  function garden() {
    box([2.23, 1.56, -4.05], [2.43, 2.9, 1.4], { color: white })
    window([2.23, 1.8, -4.74], 2.14)
    box([1.44, 3.08, -4.21], [4.9, 0.26, 2.25], { color: roof, pitch: 0.23 })
    for (const a of [-0.79, 3.7]) box([a, 1.51, -5], [0.16, 2.83, 0.16], { color: wood })
    for (let i = 0; i < 4; i++)
      box([0.34, 0.32 - i * 0.105, -5 - i * 0.36], [2.1, 0.22, 0.52], { color: 0xa08060 })
    flowers()
  }
  function flowers() {
    for (let i = 0; i < 42; i++) {
      const a = -5 + i * 0.245
      if (a > -0.85 && a < 1.6) continue
      p.add('leaf', [x + a, h + 0.4, z - 5.31], {
        size: [0.39, 0.46, 0.39],
        color: i % 2 ? 0x38734b : 0x5c8c42,
      })
      p.add('round', [x + a, h + 0.81, z - 5.4], {
        size: [0.12, 0.13, 0.12],
        color: i % 3 ? 0xffbf89 : 0xe45850,
      })
    }
    for (const i of [-1, 1]) {
      for (let j = 0; j < 7; j++)
        box([i * 7, 0.46, -9 + j * 2], [0.15, 1.13, 0.14], { color: wood })
      for (const k of [0.41, 0.82]) box([i * 7, k, -3], [0.12, 0.1, 12], { color: 0xb59161 })
    }
  }
}
function boat(p: Scenery, [x, z]: [number, number], c: number) {
  const hull = 0x693e2b
  for (let j = 0; j < 13; j++) {
    const t = (j - 6) / 6,
      w = 1.81 - 0.95 * t * t
    p.add('box', [x, 0.62 + 0.29 * t * t, z + j * 0.65 - 4], {
      size: [w * 2, 1.19, 0.69],
      color: c,
    })
    p.add('box', [x, 1.25 + 0.29 * t * t, z + j * 0.65 - 4], {
      size: [w * 2 + 0.15, 0.21, 0.69],
      color: white,
    })
    p.add('box', [x, 1.39 + 0.29 * t * t, z + j * 0.65 - 4], {
      size: [w * 2 - 0.25, 0.12, 0.69],
      color: hull,
    })
  }
  p.add('box', [x, 2.43, z - 1], { size: [2.5, 2, 2.9], color: white })
  for (const side of [-1, 1]) {
    p.add('box', [x + side * 1.25, 2.78, z - 1], { size: [0.08, 0.83, 2.42], color: glass })
    p.add('box', [x + side * 0.56, 2.78, z + 0.47], { size: [0.95, 0.83, 0.08], color: glass })
  }
  p.add('box', [x, 3.55, z - 1], { size: [2.88, 0.27, 3.35], color: c })
  p.beam([x, 1.4, z + 1], [x, 9, z + 1], { radius: 0.09, color: wood })
  for (const k of [-1, 1])
    p.beam([x, 8.6, z + 1], [x + k * 1.3, 1.58, z + k * 3], { radius: 0.025, color: wood })
  p.add('box', [x + 0.71, 8.46, z + 1], { size: [1.45, 0.82, 0.055], color: 0xe45137 })
}
export function village(p: Scenery) {
  cottage(p, [-10, -21])
  for (const i of [-1, 1])
    for (let j = 0; j < 3; j++)
      cottage(p, [i * (9 + j * 8), -43 + j * 1.4], [0x417588, roof, 0x857756][j]!)
  pier(p)
  boat(p, [-5.7, -68], 0x266583)
  boat(p, [6.5, -72], 0xb44936)
  boat(p, [17, -66], 0x568b78)
  crates(p)
  market(p)
}

function pier(p: Scenery) {
  for (let i = 0; i < 70; i++) {
    const z = -54 - i * 0.39
    p.add('box', [0, 0.69, z], { size: [5, 0.32, 0.38], color: i % 3 ? 0xb68554 : 0xc99765 })
    if (i % 8 === 0)
      for (const x of [-2.4, 2.4]) {
        p.add('pole', [x, 0.49, z], { size: [0.18, 2.4, 0.18], color: wood })
        p.add('pole', [x, 1.52, z], { size: [0.19, 0.18, 0.19], color: white })
        if (i < 64) p.beam([x, 1.35, z], [x, 1.35, z - 3.12], { radius: 0.044, color: 0xb29c69 })
      }
  }
}

function crates(p: Scenery) {
  for (let j = 0; j < 5; j++) {
    const a: XYZ = [-1.68, 1.27 + (j > 2 ? 0.85 : 0), -54.9 - (j % 3) * 1.13]
    p.add('box', a, { size: [1, 0.83, 1], color: 0xb68650 })
    for (const l of [-1, 1])
      p.add('box', [a[0], a[1] + l * 0.31, a[2]], { size: [1.03, 0.095, 1.025], color: wood })
  }
  p.block([-1.7, -56], [0.65, 1.85])
}

function market(p: Scenery) {
  for (let j = 0; j < 6; j++) {
    const x = (j % 2 ? 1 : -1) * (5 + Math.floor(j / 2) * 5.5)
    const y = elevation(x, -51)
    p.block([x, -51], [2.15, 1.26])
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        p.add('pole', [x + a * 1.85, y + 1.35, -51 + b], { size: [0.065, 2.8, 0.065], color: wood })
    for (let k = 0; k < 9; k++)
      p.add('box', [x - 2 + k * 0.5, y + 2.72, -51], {
        size: [0.5, 0.15, 2.83],
        color: k % 2 ? white : j % 2 ? 0x318e8b : 0xde5941,
        rotation: [0.14, 0, 0],
      })
    p.add('box', [x, y + 0.47, -51], { size: [4, 0.97, 1.72], color: 0x98633e })
    for (let k = 0; k < 9; k++)
      p.add('round', [x - 1.65 + k * 0.4, y + 1, -51], {
        size: [0.17, 0.14, 0.65],
        color: k % 2 ? 0xc0ccd0 : 0x7796a1,
        rotation: [0, 0.24, 0],
      })
  }
}
