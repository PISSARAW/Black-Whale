import { fixtures } from '../neighborhood/fixtures'
import { type SetPiece, hash, hills, tree, wood, cream, iron, glass, tau, tiles } from '../exam/kit'
import { hut } from './forest'
function sea(p: SetPiece) {
  p.base(0x2989a1, -0.38, 490)
  for (let i = 0; i < 320; i++)
    p.add('leaf', [hash(i, 6) * 200 - 100, -0.36, hash(i, 9) * 122], {
      size: [3, 0.055, 0.15],
      color: 0x83ccda,
    })
}
export function mitene(p: SetPiece) {
  sea(p)
  p.floor = (_, z) => Math.min(11, (-z - 4) * 0.52 + 4)
  for (let i = 0; i < 107; i++) {
    const z = -4 - i * 0.5,
      h = p.floor(0, z)
    p.box([0, h / 2 - 0.5, z], [110, h + 1, 0.51], 0x819d53)
  }
  for (let j = 0; j < 90; j++) {
    const x = hash(j, 8) * 98 - 49
    p.add('round', [x, 1, -3], { size: [2, 2 + hash(j, 6) * 2, 2], color: 0x797065 })
  }
  p.limit = (x, z) => Math.abs(x) < 44 && z < -4 && z > -48
  for (let j = 0; j < 12; j++) {
    const x = ((j % 5) - 2) * 34 + hash(j, 2) * 12,
      z = 26 + Math.floor(j / 5) * 32 + hash(j, 3) * 18
    p.add('leaf', [x, -1.8, z], { size: [18, 4, 13], color: 0xe9cc91 })
    p.add('leaf', [x, -1.4, z], { size: [16, 6 + hash(j, 1) * 10, 11], color: 0x447c59 })
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4,
        r = hash(i, j) * 13
      p.add('leaf', [x + Math.sin(a) * r, 2 + (13 - r) * 0.42, z + Math.cos(a) * r * 0.71], {
        size: [3, 2 + hash(i, 8) * 3, 3],
        color: i % 2 ? 0x407850 : 0x5d9348,
      })
    }
  }
  for (const s of [-1, 1]) {
    tree(p, [s * 7, p.floor(0, -7), -7], 8)
  }
}
export function rokario(p: SetPiece) {
  hills(p)
  p.base(0x8caa58)
  p.box([0, 0.021, 0], [9, 0.04, 111], 0xb29b77)
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      tree(p, [s * 15, 0, 10 * j], 11)
      p.add('pole', [s * 6, 4, j * 12], { size: [0.15, 8, 0.15], color: wood })
      p.box([s * 6, 7.44, j * 12], [2, 0.17, 0.2], wood)
      p.beam([s * 6, 7.56, j * 12], [s * 6, 7.56, j * 12 + 12], { radius: 0.031, color: iron })
    }
  }
  p.box([-3, 0.91, 4], [2.65, 0.71, 7], iron)
  p.block([-3, 4], [1.6, 3.8])
  p.box([-3, 2, 2], [2.72, 2, 2.4], 0x4c755b)
  p.box([-3, 2.37, 0.74], [2.33, 0.81, 0.17], glass)
  p.box([-3, 2.26, 5.55], [2.72, 2.54, 4.52], 0xaca17b)
  for (const s of [-1, 1])
    for (const z of [1.73, 6.1])
      p.add('pole', [-3 + s * 1.29, 0.6, z], {
        size: [0.62, 0.36, 0.62],
        color: 0x22252c,
        rotation: [0, 0, tau / 4],
      })
  p.sign([6, 3, 11.8], 'NGL   ↑', { width: 4.8, bg: '#315850', fg: '#ffedcd' })
}
export function hass(p: SetPiece) {
  hills(p)
  p.base(0x8a9444)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 22; j++) {
      const x = s * (4 + j * 1.71)
      p.box([x, 0.11, 0], [1.29, 0.23, 80], j % 3 ? 0xc0ad4a : 0xa29544)
      for (let k = 0; k < 50; k++)
        p.add('leaf', [x, 0.47, k * 1.57 - 39], {
          size: [0.57, 0.54, 0.79],
          color: j % 2 ? 0xc8be53 : 0xe1b957,
        })
    }
    for (let j = 0; j < 7; j++) tree(p, [s * (7 + j * 5), 0, 34], 9)
    hut(p, s * 9, 19)
  }
  p.box([0, 0.01, 0], [5.41, 0.03, 100], 0xcfad74)
  p.add('cone', [0, 8, 66], { size: [39, 46, 37], color: 0x777e81 })
}
export function west(p: SetPiece) {
  sea(p)
  p.box([0, -0.51, -32], [149, 1, 72], 0xb7af97)
  p.limit = (x, z) => Math.abs(x) < 43 && z > -47 && (z < 3.6 || (Math.abs(x) < 2.9 && z < 27))
  for (let i = 0; i < 60; i++) p.box([0, 0.04, i * 0.45], [6, 0.1, 0.43], wood)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      p.add('pole', [s * 3, 0.32, j * 5], { size: [0.23, 1.43, 0.23], color: 0x604231 })
    for (let i = 0; i < 4; i++) {
      const x = s * (8 + i * 12),
        z = 14 + hash(i, s) * 19
      p.add('round', [x, 0.12, z], { size: [3.6, 1.31, 1.66], color: 0x703931 })
      p.beam([x, 1, z], [x, 10, z], { radius: 0.081, color: wood })
      p.add('cone', [x, 5.79, z], { size: [2.13, 7.43, 0.13], color: cream })
    }
  }
  p.add('pole', [23, 0, 46], { size: [9, 2, 9], color: 0x635f55 })
  for (let j = 0; j < 5; j++)
    p.add('pole', [23, 2 + j * 3, 46], {
      size: [3 - j * 0.23, 3, 3 - j * 0.23],
      color: j % 2 ? 0xb64c41 : cream,
    })
  p.add('pole', [23, 16, 46], { size: [2.45, 2, 2.45], color: 0xffda73 })
  p.add('cone', [23, 18, 46], { size: [3, 2, 3], color: iron })
}
export function east(p: SetPiece) {
  hills(p)
  p.base(0x849349)
  p.box([0, 0.02, 0], [11, 0.06, 110], 0x777772)
  for (const s of [-1, 1]) {
    p.box([s * 30, 3.2, 12], [48, 6.4, 1], 0x96948a)
    p.block([s * 30, 12], [24.3, 0.8])
    for (let j = 0; j < 6; j++) tree(p, [s * 8, 0, -4 - j * 7], 9)
    p.box([s * 8, 6, 11], [4, 12, 5], 0x89887e)
    p.box([s * 8, 11, 11], [5.6, 2.28, 6], glass)
    p.box([s * 8, 12.41, 11], [6, 0.55, 6.4], iron)
    p.box([s * 5, 4, 10], [1.63, 8, 0.37], 0x95222d)
    for (let i = 0; i < 8; i++) p.box([s * (8 + i * 5), 4, 39], [4, 8, 9], 0xbba98e)
  }
  p.box([0, 8.48, 11], [15, 1.33, 2], iron)
  p.sign([0, 8.48, 9.91], 'EAST GORTEAU', { width: 10, bg: '#762733', fg: '#efcd87' })
}
function block(p: SetPiece, x: number, z: number) {
  const h = 7 + Math.floor(hash(x, z) * 4) * 3
  p.box(
    [x, h / 2, z],
    [9, h, 9.95],
    [0xb89c81, 0xd1bb93, 0xacc2c2, 0xdfad81][Math.floor(hash(z, x) * 4)]!,
  )
  p.block([x, z], [4.75, 5.12])
  const u = x - Math.sign(x) * 4.54
  p.box([x, h, z], [9.6, 0.39, 10], iron)
  fixtures(p, [x, h + 0.2, z], iron)
  for (let j = 0; j < 3; j++)
    for (let y = 2; y < h - 1; y += 3) {
      p.box([u, y, z + (j - 1) * 3], [0.17, 1.95, 1.6], glass)
      p.box([u, y - 0.99, z + (j - 1) * 3], [0.38, 0.13, 1.92], cream)
    }
}
export function peijin(p: SetPiece) {
  tiles(p, [42, 46], 0xd0bc9c)
  hills(p)
  for (const s of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      block(p, s * 10, j * 10)
      if (j % 2 === 0) tree(p, [s * 4.2, 0, j * 10 + 2], 6.1)
      p.box([s * 4.73, 4.1, j * 10], [1.29, 0.19, 7.9], 0x95413b)
    }
  for (let j = 0; j < 4; j++) {
    p.beam([-6, 7, j * 12], [6, 7, j * 12], { radius: 0.034, color: iron })
    for (let i = -5; i <= 5; i++)
      p.box([i, 6.46, j * 12], [0.65, 1.12, 0.06], i % 2 ? 0xb43930 : 0xf5c363)
  }
}
export function nebaska(p: SetPiece) {
  tiles(p, [46, 48], 0xb5b3aa)
  hills(p)
  for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) block(p, s * 19, i * 10)
  for (let j = -2; j <= 2; j++) block(p, 10 * j, 29)
  for (const s of [-1, 1]) {
    tree(p, [s * 9, 0, 7], 9)
    for (let j = 0; j < 3; j++) {
      const a = (j * tau) / 3
      p.beam([s * 3, 1.54, 0], [s * 3 + Math.sin(a), 0, Math.cos(a)], {
        radius: 0.061,
        color: iron,
      })
    }
    p.box([s * 3, 1.77, 0], [0.62, 0.47, 0.86], iron)
    p.block([s * 3, 0], [0.92, 0.92])
    p.add('pole', [s * 3, 1.77, 0.5], {
      size: [0.19, 0.4, 0.19],
      color: glass,
      rotation: [tau / 4, 0, 0],
    })
  }
  p.box([0, 4, 12], [14, 8, 0.5], 0x274d69)
  p.block([0, 12], [7.4, 0.62])
  p.sign([0, 5.21, 11.68], 'NEBASKA', { width: 12, bg: '#274d69', fg: '#fbebc0' })
  p.sign([0, 2.66, 11.68], 'NEWS', { width: 6, bg: '#a12b37', fg: '#fffdf0' })
}
export function hotel(p: SetPiece) {
  tiles(p, [46, 48], 0xbeb9ac)
  for (const s of [-1, 1]) {
    for (let i = -4; i <= 4; i++) block(p, s * 22, i * 10)
    tree(p, [s * 10, 0, 1], 8)
    for (let j = -4; j <= 4; j++) p.box([j * 1.25, 0.04, s * 5], [0.72, 0.05, 3], cream)
  }
  p.box([0, 12, 17], [27, 24, 12], 0xf1daba)
  p.block([0, 17], [13.4, 6.3])
  for (let i = -5; i <= 5; i++)
    for (let j = 0; j < 5; j++) p.box([i * 2.35, 9 + j * 3.1, 10.87], [1.64, 2.25, 0.22], glass)
  p.box([0, 4, 9], [18, 0.7, 6], 0x87343f)
  p.sign([0, 5.37, 5.91], 'TRI-ORB HOTEL', { width: 13, bg: '#6a2638', fg: '#ffdf9a' })
  for (let j = -1; j <= 1; j++)
    p.add('round', [j * 1.5, 7.87 - Math.abs(j) * 0.52, 6], {
      size: [0.81, 0.81, 0.81],
      color: 0xf6bb55,
    })
  p.box([0, 2, 10.8], [8, 4, 0.34], glass)
  p.box([0, 4, -25], [32, 8, 10], 0x988474)
  p.block([0, -25], [16.3, 5.25])
  for (let i = -6; i <= 6; i++) p.box([i * 2.3, 2.5, -19.8], [1.86, 5, 0.31], glass)
  p.add('pole', [0, 8, -19.55], {
    size: [2.11, 0.42, 2.11],
    color: cream,
    rotation: [tau / 4, 0, 0],
  })
  p.beam([0, 8, -19.26], [0, 9.44, -19.26], { radius: 0.088, color: iron })
  p.beam([0, 8, -19.26], [1, 7.52, -19.26], { radius: 0.088, color: iron })
}
