import { type SetPiece, hash, tree, iron, wood, cream, tau } from '../exam/kit'
import { water, ridge } from '../expedition/water'
const rope = 0xc8b082,
  slate = 0x424859
function spray(p: SetPiece, x: number, z: number) {
  for (let j = 0; j < 20; j++) {
    const a = (j * tau) / 20
    p.add('round', [x + 3.4 * Math.sin(a), -0.13, z + 3.4 * Math.cos(a)], {
      size: [1.22, hash(x, j) * 0.42, 0.84],
      color: 0xc2eded,
    })
  }
}
export function coast(p: SetPiece) {
  water(p, -0.16)
  p.mist = 265
  p.limit = (x, z) => Math.abs(x) < 6 && Math.abs(z) < 43
  p.box([0, -0.7, 0], [12, 1.4, 88], 0x3e4650)
  for (let i = 0; i < 42; i++) {
    const z = i * 2.15 - 44
    for (const s of [-1, 1]) {
      const r = hash(i, s)
      p.add('pole', [s * 6.6, -0.84, z], { size: [1.6, 1.9, 1.7], color: i % 2 ? 0x535360 : slate })
      p.add('leaf', [s * (12 + r * 8), -1, z], { size: [4, 2 + hash(s, i) * 6, 4], color: slate })
      if (i % 5 === 0) spray(p, s * (12 + r * 8), z)
    }
  }
  basaltArch(p)
}
function basaltArch(p: SetPiece) {
  for (let i = 0; i < 64; i++) {
    const a = i * 2.4,
      x = Math.sin(a) * 58,
      z = Math.cos(a) * 69,
      h = 8 + hash(i, 8) * 49
    if (z > 0 && Math.abs(x) < 16) continue
    p.add('pole', [x, h / 2 - 2, z], { size: [5.3, h, 6], color: i % 2 ? 0x625e68 : slate })
    p.add('pole', [x, h - 2, z], { size: [5.41, 0.84, 6.12], color: 0x57704d })
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 10; j++) {
      const h = 14 + hash(s, j) * 18,
        x = s * (9 + hash(j, s) * 6),
        z = 18 + j * 2
      p.add('pole', [x, h / 2 - 1, z], { size: [3.3, h, 3.8], color: j % 2 ? slate : 0x505568 })
    }
    p.beam([s * 11, 18, 24], [s * 3, 26, 24], { radius: 3.7, color: slate })
  }
  p.box([0, 26, 24], [10, 5.5, 7], slate)
  // The trees grow above the path and must not obstruct the passage below.
  for (let i = 0; i < 8; i++) {
    const x = hash(i, 1) * 9 - 4.5,
      h = 32 + hash(i, 4) * 6,
      z = 23 + hash(i, 5) * 2
    p.beam([x, 28, z], [x, h, z], { radius: 0.41, color: wood })
    p.add('leaf', [x, h, z], { size: [3, 3.8, 3], color: 0x507943 })
  }
}
function palm(p: SetPiece, x: number, z: number) {
  p.block([x, z], [0.88, 0.88])
  const dx = Math.sin(z) * 2,
    h = 5 + hash(x, z) * 6
  p.beam([x, 0, z], [x + dx, h, z], { radius: 0.41, color: wood })
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.add('leaf', [x + dx + Math.sin(a) * 2, h + 0.14, z + Math.cos(a) * 2], {
      size: [0.83, 0.26, 2.77],
      color: i % 2 ? 0x397956 : 0x73a243,
      rotation: [i % 2 ? 0.28 : -0.24, a, 0],
    })
  }
}
export function landing(p: SetPiece) {
  water(p, -0.47)
  ridge(p, 212)
  p.mist = 314
  p.box([0, -0.71, 39], [146, 1.42, 83], 0xf3d29c)
  p.limit = (x, z) =>
    (Math.abs(x) < 36 && z < 44 && z > -1.8) || (Math.abs(x) < 2.64 && z > -35 && z < 0)
  pier(p)
}
function pier(p: SetPiece) {
  for (let j = 0; j < 71; j++)
    p.box([0, 0.01, -35 + j * 0.51], [5.8, 0.084, 0.49], j % 2 ? 0x976646 : 0xb58756)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const z = -34 + j * 4
      p.add('pole', [s * 2.87, -0.37, z], { size: [0.16, 3.45, 0.16], color: wood })
      if (j > 0)
        p.beam([s * 2.87, 1.17, z], [s * 2.87, 1.17, z - 4], { radius: 0.062, color: rope })
    }
    for (let i = 0; i < 30; i++) palm(p, s * (6 + hash(i, s) * 38), 4 + hash(s, i) * 34)
    for (let i = 0; i < 34; i++) tree(p, [s * (3 + hash(i, 2) * 37), 0, 30 + hash(i, s) * 16], 12)
    cargo(p, s)
    p.add('pole', [s * 3.1, 3.55, 0], { size: [0.083, 7.1, 0.083], color: iron })
    p.box([s * 4.44, 6.27, 0], [2.68, 1.51, 0.081], 0xb94831)
    p.add('pole', [s * 4.44, 6.29, -0.06], {
      size: [0.49, 0.062, 0.49],
      color: cream,
      rotation: [tau / 4, 0, 0],
    })
  }
  for (let j = 0; j < 65; j++)
    p.add('round', [hash(j, 2) * 92 - 46, -0.44, -3 - hash(j, 8) * 2], {
      size: [2, 0.19, 0.41],
      color: 0xc9f1e8,
    })
}
function vessel(p: SetPiece) {
  water(p, -1.7)
  p.limit = (x, z) => Math.abs(x) < 6.6 && z > -21 && z < 12
  p.box([0, -1.43, -4.5], [14, 2.86, 34], 0x283c4a)
  for (let i = -13; i <= 13; i++)
    p.box([i * 0.51, 0, -4.5], [0.49, 0.045, 34], i % 2 ? 0x875738 : 0x986b47)
  for (const s of [-1, 1]) {
    for (let j = 0; j <= 16; j++)
      p.add('pole', [s * 6.84, 0.6, 12 - j * 2], { size: [0.068, 1.2, 0.068], color: cream })
    for (const y of [0.57, 1.12])
      p.beam([s * 6.84, y, -21], [s * 6.84, y, 12], { radius: 0.06, color: cream })
    p.box([s * 5, 1.23, -4], [2.56, 2.46, 4], 0x344c61)
    p.block([s * 5, -4], [1.64, 2.36])
    p.beam([s * 6.84, 1.12, 12], [0, 1.12, 12], { radius: 0.06, color: cream })
  }
  p.box([0, 4, -18], [13, 8, 7], cream)
  p.block([0, -18], [6.8, 3.83])
  for (let j = -3; j <= 3; j++) p.box([j * 1.75, 6, -14.4], [1.58, 2, 0.29], slate)
}
export function mobius(p: SetPiece) {
  vessel(p)
  p.mist = 440
  ridge(p, 294)
  for (let i = 0; i < 25; i++) {
    const a = i * 2.4,
      r = 89 + hash(i, 7) * 155,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r
    p.add('leaf', [x, -4, z], { size: [39, 9, 24], color: 0xd4b988 })
    for (let j = 0; j < 11; j++)
      p.add('leaf', [x + Math.cos(j) * 20, 0, z + Math.sin(j) * 13], {
        size: [15, 6 + hash(i, j) * 27, 11],
        color: j % 2 ? 0x3d7c61 : 0x719550,
        rotation: [0, j, 0],
      })
  }
  for (const s of [-1, 1]) {
    p.add('pole', [s * 5, 10, 6], { size: [0.21, 20, 0.21], color: wood })
    p.block([s * 5, 6], [0.49, 0.49])
    p.beam([s * 5, 19, 6], [s * 6.8, 1, -9], { radius: 0.047, color: rope })
    p.beam([s * 5, 19, 6], [s * 6.8, 1, 12], { radius: 0.047, color: rope })
    p.add('box', [s * 5, 13, 6], {
      size: [3.5, 8, 0.13],
      color: cream,
      rotation: [0, 0, -s * 0.12],
    })
  }
  p.add('pole', [0, 0.56, 4], { size: [0.59, 1.12, 0.59], color: wood })
  p.block([0, 4], [1.06, 1.06])
  p.add('pole', [0, 1.12, 4], { size: [0.86, 0.13, 0.86], color: 0xc69853 })
  p.add('pole', [0, 1.2, 4], { size: [0.72, 0.05, 0.72], color: 0x22414c })
  for (let i = 0; i < 8; i++) {
    const a = (tau * i) / 8
    p.beam([0, 1.24, 4], [0.67 * Math.sin(a), 1.24, 4 + 0.67 * Math.cos(a)], {
      radius: 0.116,
      color: i === 0 ? 0xcf5037 : cream,
      tip: 0,
    })
  }
}
export function sea(p: SetPiece) {
  vessel(p)
  p.mist = 207
  for (let j = 0; j < 3; j++) {
    const x = [-48, 11, 67][j]!,
      z = [85, 133, 106][j]!
    for (let i = 0; i < 52; i++) {
      const r = 1.6 + i * i * 0.008
      p.add('round', [x + Math.sin(i * 0.108) * 6, i * 1.27, z], {
        size: [r, 2.5, r],
        color: i % 3 ? 0x657785 : 0x899aa3,
        rotation: [0, i, 0.09],
      })
    }
    spray(p, x, z)
  }
  for (let i = 0; i < 93; i++)
    p.add('round', [hash(i, 4) * 300 - 150, 69 + hash(i, 6) * 24, hash(i, 2) * 165], {
      size: [34, 14, 32],
      color: 0x526372,
    })
  for (const s of [-1, 1]) {
    p.add('pole', [s * 5, 2.4, 10], { size: [0.14, 4.8, 0.14], color: iron })
    p.add('round', [s * 5, 4.86, 10], { size: [0.33, 0.46, 0.33], color: 0xff932d })
    p.block([s * 5, 10], [0.39, 0.39])
  }
}

function cargo(p: SetPiece, s: number) {
  for (let i = 0; i < 6; i++) {
    const x = s * (4 + i * 1.72)
    p.box([x, 0.72, 1], [1.59, 1.44, 2], i % 2 ? 0x536d61 : 0x9a6543)
    p.block([x, 1], [1, 1.3])
    for (const k of [-1, 1]) p.box([x + k * 0.47, 0.73, 1], [0.086, 1.51, 2.04], rope)
  }
}
