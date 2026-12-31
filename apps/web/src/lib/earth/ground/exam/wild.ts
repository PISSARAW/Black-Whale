import { water } from '../whale/land'
import { type SetPiece, wood, cream, red, iron, tau, hash, grove, hills, lawn } from './kit'
const board = (z: number) => 2.7 * Math.sin(z * 0.124)
export function swamp(p: SetPiece) {
  p.mist = 43
  p.sky = 0xb9c7bc
  p.base(0x41665b, -0.18, 190)
  p.limit = (x, z) => Math.abs(z) < 43 && Math.abs(x - board(z)) < 3.12
  for (let j = -54; j <= 54; j++) {
    p.box([board(j), -0.22, j], [6.9, 0.45, 1.08], j % 2 ? 0x797746 : 0x757447)
    for (const i of [-1, 1]) {
      const x = board(j) + i * 3.27
      p.add('leaf', [x, -0.12, j], { size: [0.85, 0.37, 0.79], color: 0x526539 })
      for (let k = 0; k < 6; k++)
        p.beam([x, -0.17, j], [x + hash(j, k) - 0.5, 0.4 + hash(k, j) * 1.32, j + 0.33], {
          radius: 0.073,
          color: 0x697f40,
          tip: 0,
        })
    }
  }
  grove(p, (x, z) => Math.abs(x - board(z)) < 5, 580)
  for (let j = 0; j < 390; j++) {
    const x = hash(j, 8) * 70 - 35,
      z = hash(j, 4) * 84 - 42
    if (Math.abs(x - board(z)) < 5) continue
    p.add('pole', [x, -0.16, z], { size: [0.62, 0.04, 0.47], color: 0x779153 })
    p.add('leaf', [x, -0.03, z], { size: [0.58, 0.22, 0.59], color: 0x3e613e })
  }
}
export function park(p: SetPiece) {
  p.base(0x8eaa4c)
  grove(p, (x, z) => Math.abs(x) < 20 && Math.abs(z) < 22)
  hills(p)
  lawn(p, (x, z) => Math.abs(x) < 15 && Math.abs(z) < 20)
  p.box([0, 0.01, 0], [29, 0.02, 36], 0xd4b478)
  for (const s of [-1, 1]) {
    p.box([s * 7, 4.35, 12], [1.16, 8.7, 1.24], wood)
    p.box([s * 7, 8.21, 12], [1.56, 0.36, 1.57], iron)
    for (let j = 0; j < 17; j++)
      p.box([s * (7.68 + j * 0.8), 2.71, 12], [0.78, 5.42, 0.84], j % 2 ? 0x866043 : 0x775035)
    p.block([s * 14, 12], [7.63, 0.8])
    for (let j = 0; j < 4; j++) kitchen(p, s * 6, -10 + j * 5.4)
  }
  p.box([0, 8.7, 12], [17, 0.8, 1.6], wood)
  p.box([0, 9.33, 12], [18, 0.7, 2.4], 0x394b48)
  p.sign([0, 7.39, 11.21], 'BISKA', { width: 8.4, bg: '#405437', fg: '#ffeca2' })
  p.box([0, 0.29, 8], [6, 0.58, 2.6], wood)
  p.block([0, 8], [3.2, 1.52])
  p.box([0, 1.05, 8], [2.5, 1.05, 1.5], red)
  p.box([0, 1.95, 8.62], [2.55, 1.6, 0.41], red)
}
function kitchen(p: SetPiece, x: number, z: number) {
  p.block([x, z], [2.31, 1.23])
  p.box([x, 0.53, z], [4.12, 1.06, 1.74], 0x977153)
  p.box([x, 1.12, z], [4.33, 0.16, 2], cream)
  p.add('pole', [x, 1.26, z], { size: [0.68, 0.17, 0.68], color: iron })
  p.add('pole', [x, 1.64, z], { size: [0.6, 0.66, 0.6], color: 0x586165 })
  p.add('pole', [x, 1.97, z], { size: [0.65, 0.07, 0.65], color: 0xb4bbb2 })
  p.add('round', [x, 2.07, z], { size: [0.13, 0.14, 0.13], color: wood })
  for (const i of [-1, 1]) p.box([x + i * 1.36, 1.27, z], [0.94, 0.13, 1.42], wood)
}
function nest(p: SetPiece, x: number, y: number) {
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 18; i++) {
      const a = (tau * (i + j * 0.5)) / 18,
        r = 1.38 + j * 0.25
      p.add('box', [x + r * Math.sin(a), y + j * 0.26, 5 + r * Math.cos(a)], {
        size: [0.85, 0.24, 0.31],
        color: j % 2 ? wood : 0x976947,
        rotation: [0, a, 0.13],
      })
    }
  for (let i = 0; i < 5; i++)
    p.add('round', [x + 0.89 * Math.cos(i * 1.26), y + 0.77, 5 + 0.89 * Math.sin(i * 1.26)], {
      size: [0.51, 0.83, 0.51],
      color: i % 2 ? cream : 0xf9edce,
    })
}
export function split(p: SetPiece) {
  p.limit = (x, z) => Math.abs(x) < 33 && z < -3.58 && z > -35
  p.sky = 0x94c6e7
  p.mist = 245
  for (const s of [-1, 1]) {
    const z = s === 1 ? 38 : -24
    p.box([0, -38, z], [83, 75.6, 41], 0x8d6851)
    p.box([0, -0.16, z], [83, 0.32, 41], 0x8b9b48)
    for (let i = 0; i < 38; i++) {
      const x = i * 2.15 - 40
      p.add('pole', [x, -37.4, z - s * 19], {
        size: [1.5 + hash(i, 55), 73 + hash(i, 5) * 1.34, 1.7],
        color: i % 2 ? 0xba8557 : 0x9d7157,
      })
    }
    for (let j = 0; j < 6; j++)
      p.box([0, -4 - j * 10, z - s * 20], [82, 1 + hash(j, 15), 1.6], 0x734e39)
  }
  for (let j = -3; j <= 3; j++) {
    const x = j * 8,
      y = -4 - Math.abs(j) * 1.88
    for (const d of [-1, 1]) {
      p.beam([x + d * 2, -0.12, -3.45], [x, y, 5], { radius: 0.06, color: cream })
      p.beam([x, y, 5], [x + d * 4, -0.14, 17.4], { radius: 0.06, color: cream })
    }
    nest(p, x, y)
  }
  for (let j = 0; j < 22; j++)
    p.add('leaf', [hash(j, 5) * 180 - 90, -57, hash(j, 9) * 40 - 15], {
      size: [16, 8, 11],
      color: 0xf1fbff,
    })
  for (let j = 0; j < 16; j++)
    p.add('leaf', [j * 10 - 80, -6, 74], { size: [18, 11 + hash(j, 4) * 19, 18], color: 0x658781 })
}
const beach = (x: number, z: number) =>
  Math.min(
    Math.hypot(x, z - 24) - 25,
    Math.hypot(x, z + 27) - 21,
    Math.max(Math.abs(x) - 5.8, Math.abs(z) - 15),
  )
export function zevil(p: SetPiece) {
  const sea = water(false)
  sea.position.y = -0.44
  p.root.add(sea)
  p.limit = (x, z) => beach(x, z) < -0.6
  for (const [z, r] of [
    [24, 25],
    [-27, 21],
  ] as const) {
    p.add('pole', [0, -0.42, z], { size: [r, 0.83, r], color: 0xebcb91 })
    p.add('pole', [0, -0.39, z], { size: [r - 2, 0.78, r - 2], color: 0x88a74b })
  }
  p.box([0, -0.36, 0], [11.6, 0.71, 30], 0xe8c785)
  grove(p, (x, z) => beach(x, z) > -3 || Math.abs(x) < 3.8 || Math.abs(z) < 13, 960)
  lawn(p, (x, z) => beach(x, z) > -2 || Math.abs(x) < 1.9 || Math.abs(z) < 11)
  for (let j = 0; j < 830; j++) {
    const x = hash(j, 9) * 27 - 13.5,
      z = hash(j, 6) * 17 - 32
    if (Math.abs(x) < 2) continue
    p.beam([x, 0, z], [x + 0.28, hash(j, 5) * 1.18 + 0.36, z + 0.2], {
      radius: 0.062,
      color: j % 2 ? 0x9f9e3f : 0x7d8d2f,
      tip: 0,
    })
  }
  for (let j = 0; j < 18; j++) {
    const x = hash(j, 51) * 9 - 4.5,
      z = hash(j, 42) * 13 - 23,
      y = hash(j, 55) * 2 + 0.75
    for (const s of [-1, 1])
      p.add('leaf', [x + s * 0.094, y, z], {
        size: [0.13, 0.025, 0.095],
        color: 0xef8131,
        rotation: [0, j * 0.06, s * 0.65],
      })
  }
}
