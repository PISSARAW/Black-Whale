import { type SetPiece, tiles, tau, cream, wood, iron, tree, hash } from '../exam/kit'
const ivory = 0xefe6d5,
  gold = 0xc79947,
  slate = 0x42546c,
  red = 0x982c38,
  jade = 0x284f46
function dome(p: SetPiece, x: number, z: number) {
  const main = x === 0,
    r = main ? 8 : 4.2,
    h = main ? 19 : 11
  p.add('pole', [x, h / 2, z], { size: [r, h, r], color: ivory })
  p.block([x, z], [r + 0.3, r + 0.3])
  for (const y of [0.5, h * 0.49, h - 0.6, h])
    p.add('pole', [x, y, z], { size: [r + 0.38, 0.42, r + 0.38], color: gold })
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18,
      s = Math.sin(a),
      c = Math.cos(a)
    p.add('box', [x + r * s, h * 0.72, z + r * c], {
      size: [r * 0.14, h * 0.31, 0.24],
      color: slate,
      rotation: [0, a, 0],
    })
    p.beam([x + r * s, h, z + r * c], [x + r * 0.82 * s, h + r * 0.62, z + r * 0.82 * c], {
      radius: 0.09,
      color: gold,
    })
    p.beam([x + r * 0.82 * s, h + r * 0.62, z + r * 0.82 * c], [x, h + r * 1.14, z], {
      radius: 0.085,
      color: gold,
    })
  }
  p.add('leaf', [x, h, z], { size: [r * 1.02, r * 1.13, r * 1.02], color: 0xb8c9cb })
  p.add('pole', [x, h + r * 1.23, z], { size: [0.16, r * 0.67, 0.16], color: gold })
  p.add('round', [x, h + r * 1.56, z], { size: [0.45, 0.58, 0.45], color: gold })
}
function orchard(p: SetPiece, x: number, z: number) {
  tree(p, [x, 0, z], 13)
  for (let j = 0; j < 500; j++) {
    const a = j * 2.4,
      r = Math.sqrt(j / 500) * 4.7,
      y = 7 + hash(j, x) * 3 + 0.14 * r
    p.add('round', [x + r * Math.cos(a), y, z + r * Math.sin(a)], {
      size: [0.18, 0.43, 0.18],
      color: j % 3 ? 0xb7c985 : 0xe4dd9f,
    })
  }
}
export function palace(p: SetPiece) {
  tiles(p, [54, 60], 0xc7bdae)
  p.limit = (x, z) => Math.abs(x) < 48 && z > -58 && z < 48
  p.box([0, 5, 31], [86, 10, 14], ivory)
  p.block([0, 31], [43.4, 7.3])
  for (let i = -20; i <= 20; i++) {
    p.box([i * 2, 6.1, 23.91], [0.91, 4.2, 0.26], slate)
    p.box([i * 2, 3, 23.6], [0.26, 6, 0.83], cream)
  }
  for (const y of [1, 9.7, 10.4]) p.box([0, y, 31], [88, 0.38, 15], gold)
  for (const x of [-38, -20, 0, 20, 38]) dome(p, x, 23)
  p.box([0, 3.8, 14.95], [7.8, 7.6, 1.1], slate)
  for (let j = -1; j <= 1; j++) p.box([j * 2.4, 3.1, 14.32], [2.16, 6.2, 0.22], wood)
  for (const s of [-1, 1]) {
    p.box([s * 49, 4, 0], [1, 8, 121], 0xabaaa4)
    p.box([0, 4, s * 60], [98, 8, 1], 0xabaaa4)
    p.box([s * 21, 0.05, -17], [28, 0.11, 64], 0x668745)
    for (let j = 0; j < 5; j++) orchard(p, s * (j % 2 ? 25 : 17), -41 + j * 12)
    for (let j = 0; j < 12; j++)
      p.add('cone', [s * 7, 1.64, -46 + j * 5], { size: [1.16, 3.32, 1.16], color: jade })
    p.block([s * 7, -18], [1, 29])
    p.box([s * 5, 0.046, -21], [0.26, 0.04, 71], gold)
  }
}
function atrium(p: SetPiece) {
  for (const s of [-1, 1]) {
    p.box([s * 16, 9, 0], [0.5, 18, 42], 0x635852)
    p.box([0, 9, s * 21], [32, 18, 0.5], 0x483e40)
    for (let i = -3; i <= 3; i++) {
      const z = i * 5.6
      p.add('pole', [s * 12, 8, z], { size: [0.69, 16, 0.69], color: ivory })
      for (const y of [0.45, 7.7, 15.55])
        p.add('pole', [s * 12, y, z], { size: [0.91, 0.54, 0.91], color: gold })
      p.block([s * 12, z], [1, 1])
    }
    p.box([s * 11.9, 7.8, 8], [8, 0.38, 26], ivory)
    for (let j = 0; j < 48; j++)
      p.add('pole', [s * 8.15, 8.62, j * 0.53 - 4.8], { size: [0.065, 1.36, 0.065], color: gold })
    p.box([s * 8.15, 9.33, 8], [0.17, 0.16, 26], wood)
  }
  p.box([0, 16.3, 0], [33, 0.5, 43], ivory)
  for (let j = 0; j < 48; j++) {
    const a = (j * tau) / 48,
      b = ((j + 1) * tau) / 48
    p.beam([10 * Math.sin(a), 15.6, 10 * Math.cos(a)], [10 * Math.sin(b), 15.6, 10 * Math.cos(b)], {
      radius: 0.35,
      color: gold,
    })
  }
  p.add('pole', [0, 15.94, 0], { size: [10, 0.22, 10], color: 0xffedb5 })
}
export function stairs(p: SetPiece) {
  p.indoor = true
  tiles(p, [16, 21], 0xdacdb9)
  atrium(p)
  p.limit = (x, z) => Math.abs(x) < 15.4 && Math.abs(z) < 20.3
  p.floor = (x, z) =>
    Math.abs(x) < 8 || z >= 12 ? Math.min(8, Math.max(0, Math.ceil((z + 4) * 2.5) * 0.2)) : 0
  for (let j = 0; j < 40; j++) {
    const y = (j + 1) * 0.2,
      z = -3.8 + j * 0.4
    p.box([0, y / 2, z], [16, y, 0.4], ivory)
    p.box([0, y - 0.045, z - 0.2], [16, 0.045, 0.04], 0xaf9879)
  }
  for (const s of [-1, 1]) p.block([s * 8, 4], [0.27, 8.27])
  p.box([0, 4, 16.5], [32, 8, 9], ivory)
  for (const s of [-1, 1]) p.block([s * 12, 12], [4, 0.29])
  p.box([0, 11.65, 20.6], [7, 7.3, 0.5], wood)
  for (const x of [-3.6, 0, 3.6]) p.box([x, 11.65, 20.29], [0.22, 7.4, 0.15], gold)
}
function board(p: SetPiece) {
  p.box([0, 0.52, 0], [1.86, 0.34, 1.86], 0xcf9048)
  p.block([0, 0], [1.1, 1.1])
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * 0.19
    p.box([x, 0.693, 0], [0.009, 0.008, 1.71], wood)
    p.box([0, 0.693, x], [1.71, 0.008, 0.009], wood)
  }
  for (const s of [-1, 1]) {
    p.box([s * 1.69, 0.097, 0], [1.17, 0.19, 1.38], gold)
    for (let i = -4; i <= 4; i++) {
      p.add('pole', [s * 0.76, 0.74, i * 0.19], {
        size: [0.082, 0.09, 0.082],
        color: s > 0 ? iron : cream,
      })
      p.add('pole', [s * 0.57, 0.74, i * 0.19], {
        size: [0.082, 0.09, 0.082],
        color: s > 0 ? iron : cream,
      })
    }
    for (const z of [-0.71, 0.71])
      p.add('pole', [s * 0.71, 0.18, z], { size: [0.1, 0.36, 0.1], color: wood })
  }
}
export function gungi(p: SetPiece) {
  p.indoor = true
  p.base(wood)
  p.limit = (x, z) => Math.abs(x) < 8.6 && Math.abs(z) < 7.6
  p.box([0, 7, 0], [18, 0.4, 16], cream)
  p.box([0, 0.013, 0], [13, 0.05, 12], red)
  for (const s of [-1, 1]) {
    p.box([s * 9, 3.5, 0], [0.4, 7, 16], jade)
    p.box([0, 3.5, s * 8], [18, 7, 0.4], ivory)
    p.box([s * 6.2, 0.046, 0], [0.1, 0.02, 11.5], gold)
    p.box([0, 0.046, s * 5.72], [12.5, 0.02, 0.1], gold)
    for (let j = -2; j <= 2; j++) {
      p.box([j * 3.48, 3.52, s * 7.7], [3.14, 5.84, 0.22], jade)
      p.box([j * 3.48, 3.52, s * 7.54], [2.77, 5.41, 0.14], 0x496453)
      for (const i of [-1, 1]) p.box([j * 3.48 + i * 1.24, 3.5, s * 7.45], [0.04, 5, 0.06], gold)
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = i * 1.03 - 5.7
    for (let j = 0; j < 4 + hash(i, 8) * 8; j++)
      p.add('box', [x, 0.076 + j * 0.139, 6.28], {
        size: [0.77, 0.135, 0.58],
        color: [jade, wood, slate, 0x805047][(i + j) % 4]!,
        rotation: [0, hash(i, j) * 0.56, 0],
      })
  }
  p.block([0, 6.28], [6.2, 0.65])
  board(p)
}
