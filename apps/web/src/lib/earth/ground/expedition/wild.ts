import { type SetPiece, hash, grove, lawn, tau, wood, iron, cream } from '../exam/kit'
import { water, ridge } from './water'
const moss = 0x5e803f,
  rock = 0x495355
function giant(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 24, z], { size: [3.68, 49, 3.68], color: 0x483e35 })
  p.block([x, z], [3.93, 3.93])
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9,
      u = Math.sin(a),
      v = Math.cos(a)
    p.beam([x + u * 7.9, -0.6, z + v * 7.9], [x + u * 2, 9, z + v * 2], {
      radius: 1.53,
      color: 0x514f34,
      tip: 0,
    })
    p.beam([x + u * 3.4, 0, z + v * 3.4], [x + u * 3.61, 38, z + v * 3.61], {
      radius: 0.41,
      color: 0x64513c,
    })
    p.beam([x, 21, z], [x + u * 10, 34 + i, z + v * 10], { radius: 1.73, color: wood, tip: 0 })
    p.add('leaf', [x + u * 9, 37 + i, z + v * 9], {
      size: [12, 7, 10],
      color: i % 2 ? 0x264f42 : 0x416943,
      rotation: [0, a, 0],
    })
  }
}
export function dark(p: SetPiece) {
  p.base(0x697f42)
  p.mist = 244
  ridge(p, 137)
  lawn(p, (x, z) => Math.hypot(x, z) < 6)
  for (const s of [-1, 1]) {
    for (const z of [-32, 4, 36]) giant(p, s * (21 + hash(s, z) * 10), z)
    for (let i = 0; i < 32; i++) {
      const x = s * (6 + hash(i, s) * 23),
        z = hash(i, 8) * 72 - 36,
        h = 1 + hash(i, 7) * 7
      p.add('pole', [x, h / 2, z], { size: [h * 0.11, h, h * 0.11], color: 0xd0b680 })
      p.add('round', [x, h, z], {
        size: [h * 0.54, h * 0.23, h * 0.54],
        color: i % 2 ? 0xcc6037 : 0xcf9543,
      })
      p.block([x, z], [h * 0.11 + 0.18, h * 0.11 + 0.18])
    }
  }
  for (let i = 0; i < 27; i++) {
    const x = i * 2.7 - 35,
      y = 15 * Math.sin(i * 0.14) + 4
    p.add('round', [x, y, 59], { size: [3, 3.8, 3.9], color: i % 2 ? 0x456456 : 0x4e6953 })
    for (const s of [-1, 1])
      p.beam([x, y, 59 + s * 2], [x - 3, y - 6, 59 + s * 8], {
        radius: 0.68,
        color: 0x333733,
        tip: 0,
      })
  }
  p.add('round', [-36, 5, 59], { size: [5, 4.5, 4.2], color: 0x364235 })
}
export function forest(p: SetPiece) {
  p.base(0x405938)
  p.mist = 95
  grove(p, (x) => Math.abs(x) < 18)
  lawn(p, (x) => Math.abs(x) < 2.6)
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      const z = j * 15,
        x = s * (10 + hash(s, j) * 4)
      giant(p, x, z)
      for (let k = 0; k < 8; k++) {
        const u = x - s * (3 + hash(j, k) * 5),
          h = 10 + hash(k, j) * 13
        p.beam([u, 30, z + k], [u + 0.9, h, z + k], { radius: 0.112, color: 0x374b26 })
        p.add('leaf', [u + 0.9, h, z + k], { size: [0.52, 1.48, 0.49], color: moss })
      }
    }
  for (let i = 0; i < 460; i++) {
    const x = hash(i, 8) * 28 - 14,
      z = hash(i, 3) * 65 - 32
    p.add('round', [x, 0.25 + hash(i, 5) * 11, z], { size: [0.06, 0.07, 0.06], color: 0xf5e692 })
  }
}
export function gate(p: SetPiece) {
  p.base(0x626e53)
  grove(p, (x, z) => Math.abs(x) < 25 || z > 10)
  for (let i = -9; i <= 9; i++) p.box([0, 0.014, i * 4], [11, 0.07, 3.92], 0x999888)
  for (const s of [-1, 1]) {
    p.box([s * 31, 12, 16], [31, 24, 8], rock)
    p.block([s * 31, 16], [16, 4.4])
    for (let i = 0; i < 9; i++) {
      const y = 2 + i * 4
      p.box([s * 13, y, 12], [8.6, 3.86, 12.4], i % 2 ? 0x6a726a : 0x555f59)
      p.box([s * 13, y, 5.63], [4.3, 3.9, 0.55], 0x394845)
    }
    p.block([s * 13, 12], [4.6, 6.6])
    p.box([s * 4.52, 13, 12], [8.97, 26, 2], 0x40372e)
    for (let i = 0; i < 6; i++)
      p.box([s * (0.53 + i * 1.52), 13, 10.87], [0.31, 26, 0.36], 0x906738)
    for (const y of [2, 8, 19, 24]) p.box([s * 4.6, y, 10.48], [9.1, 0.84, 0.48], 0xb18a4d)
    for (let j = 0; j < 20; j++) {
      const a = (j * tau) / 20,
        b = ((j + 1) * tau) / 20
      p.beam(
        [s * 2.8 + 1.6 * Math.cos(a), 12 + 1.6 * Math.sin(a), 10],
        [s * 2.8 + 1.6 * Math.cos(b), 12 + 1.6 * Math.sin(b), 10],
        { radius: 0.18, color: 0xc59b56 },
      )
    }
  }
  p.box([0, 28, 12], [36, 5, 11], rock)
  p.block([0, 12], [9.5, 2.4])
  p.box([0, 31, 12], [39, 1.8, 14], 0x73845b)
  p.add('pole', [0, 28.27, 6.28], {
    size: [2.61, 0.71, 2.61],
    color: 0xae8b52,
    rotation: [tau / 4, 0, 0],
  })
}
export function pap(p: SetPiece) {
  water(p, -1)
  ridge(p, 160)
  p.mist = 220
  p.box([0, -1.5, -25], [160, 3, 80], 0x967f6d)
  p.limit = (x, z) => Math.abs(x) < 43 && z < 14 && z > -46
  for (const s of [-1, 1])
    for (let i = 0; i < 39; i++) {
      const x = s * (13 + hash(i, 4) * 38),
        z = hash(s, i) * 98 - 43,
        h = 9 + hash(i, s) * 30
      p.add('leaf', [x, -1, z], {
        size: [8, h, 10],
        color: i % 2 ? 0x736263 : 0x8c7771,
        rotation: [0, i, 0.09],
      })
      p.block([x, z], [7.88, 9.8])
    }
  for (let j = 0; j < 43; j++) {
    const s = j % 2 ? 1 : -1,
      x = s * (4 + hash(j, 8) * 5),
      z = hash(j, 5) * 33 - 22,
      h = 0.51 + hash(j, 1) * 2.1
    p.add('leaf', [x, h * 0.36, z], {
      size: [0.79, h, 0.72],
      color: j % 3 ? 0x5aadb4 : 0x92e5dd,
      rotation: [0, j, s * 0.32],
    })
    p.block([x, z], [0.92, 0.89])
  }
}
function rice(p: SetPiece, x: number, z: number) {
  for (let j = -2; j <= 2; j++) {
    const y = 1.6 + hash(x, j),
      u = x + j * 0.27
    p.beam([x, -0.4, z], [u, y, z], { radius: 0.035, color: 0x64732f })
    p.add('leaf', [u, y, z], {
      size: [0.13, 0.53, 0.14],
      color: 0xe8c468,
      rotation: [0, 0, -j * 0.21],
    })
  }
}
export function swamp(p: SetPiece) {
  water(p, -0.13, true)
  p.mist = 108
  grove(p, (x) => Math.abs(x) < 17, 235)
  p.limit = (x, z) => Math.abs(x - Math.sin(z * 0.14) * 2) < 1.76 && Math.abs(z) < 40
  for (let j = -80; j <= 80; j++) {
    const z = j * 0.5,
      x = Math.sin(z * 0.14) * 2
    p.box([x, 0, z], [4, 0.14, 0.475], j % 2 ? 0x655541 : 0x796c4d)
    if (j % 7 === 0)
      for (const s of [-1, 1])
        p.add('pole', [x + s * 1.97, -0.07, z], { size: [0.11, 1.43, 0.11], color: wood })
  }
  for (let j = 0; j < 40; j++) {
    const x = (j % 2 ? 1 : -1) * (8 + hash(j, 4) * 10),
      z = hash(j, 9) * 78 - 39,
      h = 4 + hash(j, 8) * 9
    p.beam([x, -1, z], [x + 2, h, z], { radius: 0.46, color: 0x444333, tip: 0 })
    p.beam([x + 1, h * 0.5, z], [x - 3, h * 0.75, z + 1], { radius: 0.21, color: 0x444333, tip: 0 })
  }
  for (let i = 0; i < 320; i++) {
    const z = hash(i, 2) * 89 - 44,
      x = Math.sin(z * 0.14) * 2 + (i % 2 ? 1 : -1) * (3.1 + hash(i, 8) * 15)
    rice(p, x, z)
    p.add('pole', [x, -0.126, z + 1], { size: [0.52, 0.04, 0.48], color: moss })
  }
}
export function spring(p: SetPiece) {
  water(p, -0.1)
  p.box([0, -0.55, -28], [120, 1.1, 64], 0x777e61)
  p.limit = (x, z) => Math.abs(x) < 22 && z > -40 && z < 3.6
  for (let i = 0; i < 80; i++) {
    const a = (i * tau) / 80,
      x = Math.sin(a) * 26,
      z = 10 + Math.cos(a) * 21
    if (z < 4 && Math.abs(x) < 21) continue
    p.add('leaf', [x, 2, z], { size: [6, 9 + hash(i, 4) * 9, 5], color: rock, rotation: [0, a, 0] })
  }
  falls(p)
  for (const s of [-1, 1])
    for (let j = 0; j < 14; j++) {
      const x = s * (14 + hash(j, s) * 8),
        z = 5 + j * 1.5
      p.add('leaf', [x, 1, z], { size: [5, 4 + hash(s, j) * 7, 4], color: 0x466459 })
    }
}
function falls(p: SetPiece) {
  for (let j = -1; j <= 1; j++) {
    for (let i = -5; i <= 5; i++)
      p.add('pole', [j * 10 + i * 0.44, 7, 24 + Math.cos(i) * 0.27], {
        size: [0.29, 14, 0.32],
        color: i % 2 ? 0x82c4c6 : 0xbce8e7,
      })
    for (let i = 0; i < 26; i++)
      p.add('round', [j * 10 + hash(i, j) * 7 - 3.5, 0, 23 + hash(j, i) * 3], {
        size: [1.28, hash(i, 5) * 1.3, 1.4],
        color: 0xe5f9ec,
      })
  }
  camp(p)
}
function camp(p: SetPiece) {
  for (const s of [-1, 1]) {
    for (const k of [-1, 1])
      p.add('box', [s * 9 + k * 1.51, 1.63, -3], {
        size: [0.17, 4.61, 7],
        color: 0xb18652,
        rotation: [0, 0, k * 0.73],
      })
    p.block([s * 9, -3], [3.5, 3.77])
    for (let i = 0; i < 4; i++) p.box([s * (4 + i * 1.3), 0.52, 1], [1.27, 1.04, 1.81], wood)
    p.block([s * 6, 1], [2.85, 1.22])
  }
}
function specimen(p: SetPiece, x: number, z: number) {
  const h = 1.6 + hash(x, z) * 1.6
  p.beam([x, 0, z], [x, h, z], { radius: 0.064, color: 0x43583f })
  for (let j = 0; j < 10; j++) {
    const a = j * 2.4,
      r = 0.63 - j * 0.029
    p.add('leaf', [x + Math.sin(a) * r, h * 0.35 + j * h * 0.061, z + Math.cos(a) * r], {
      size: [0.23, 0.1, 0.76],
      color: j % 2 ? 0x8cafad : 0xc2d0c3,
      rotation: [-0.39, a, 0],
    })
  }
  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6
    p.add('leaf', [x + 0.24 * Math.sin(a), h + 0.11, z + 0.24 * Math.cos(a)], {
      size: [0.18, 0.32, 0.28],
      color: 0x97b1cb,
      rotation: [-0.72, a, 0],
    })
  }
  p.add('round', [x, h + 0.33, z], { size: [0.21, 0.23, 0.21], color: 0xf6bc66 })
}
export function harvest(p: SetPiece) {
  p.base(0x44583e)
  grove(p, (x, z) => Math.hypot(x, z) < 23)
  lawn(p, (x) => Math.abs(x) < 2)
  for (let j = 0; j < 78; j++) {
    const x = (j % 2 ? 1 : -1) * (2.2 + hash(j, 4) * 16),
      z = hash(j, 5) * 36 - 18
    specimen(p, x, z)
    p.block([x, z], [0.53, 0.53])
  }
  for (const s of [-1, 1]) {
    p.box([s * 3, 0.49, 0], [1.87, 0.98, 1.1], iron)
    p.block([s * 3, 0], [1.19, 0.88])
    for (let j = -2; j <= 2; j++)
      p.add('pole', [s * 3 + j * 0.33, 1.13, 0], { size: [0.12, 0.33, 0.12], color: cream })
  }
  specimen(p, 0, 6)
  p.block([0, 6], [0.86, 0.86])
}
