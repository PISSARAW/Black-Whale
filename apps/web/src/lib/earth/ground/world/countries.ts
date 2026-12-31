import {
  type SetPiece,
  hash,
  iron,
  red,
  cream,
  wood,
  tiles,
  tree,
  hills,
  lawn,
  tau,
} from '../exam/kit'
import { water, ridge } from '../expedition/water'
import { gilt, ink, jade } from '../york/city'
function gate(p: SetPiece, z: number) {
  for (const s of [-1, 1]) {
    const x = s * 4
    p.add('pole', [x, 4.6, z], { size: [0.43, 9.2, 0.43], color: red })
    p.add('pole', [x, 0.67, z], { size: [0.48, 1.34, 0.48], color: ink })
    p.block([x, z], [0.65, 0.65])
    p.beam([s * 5, 9.4, z], [s * 7, 9.84, z], { radius: 0.41, color: ink })
  }
  p.box([0, 7, z], [11, 0.53, 0.45], red)
  p.box([0, 8.94, z], [13, 0.77, 0.94], red)
  p.box([0, 9.47, z], [10.5, 0.51, 1.26], ink)
  p.box([0, 8, z], [1.2, 1.63, 0.67], gilt)
}
export function jappon(p: SetPiece) {
  water(p, -0.45)
  ridge(p, 219)
  p.limit = (x, z) => Math.abs(x) < 8 && Math.abs(z) < 39
  p.box([0, -1, 0], [17, 2, 80], 0x83945c)
  for (let i = -25; i <= 25; i++) p.box([0, 0.021, i * 1.55], [5, 0.06, 1.53], 0xb8ac94)
  for (const z of [-14, 3, 20]) gate(p, z)
  for (const s of [-1, 1])
    for (let i = -4; i <= 4; i++) {
      const x = s * 7,
        z = i * 9
      p.beam([x, 0, z], [x - s, 6, z], { radius: 0.44, color: wood })
      p.block([x, z], [0.77, 0.77])
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8
        p.add('leaf', [x - s + Math.sin(a) * 2, 6 + hash(i, j) * 3, z + Math.cos(a) * 2], {
          size: [2.5, 2, 2.4],
          color: j % 2 ? 0xefafae : 0xf5cdd1,
        })
      }
    }
  p.add('cone', [0, 18, 101], { size: [61, 58, 61], color: 0x5d7e94 })
  p.add('cone', [0, 39, 101], { size: [21, 18, 21], color: 0xfff8ee })
}
function mill(p: SetPiece, x: number, z: number) {
  p.add('pole', [x, 5, z], { size: [3, 10, 3], color: cream })
  p.block([x, z], [3.3, 3.3])
  p.add('cone', [x, 12, z], { size: [3.95, 5, 3.95], color: red })
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4 + x
    p.beam([x, 9, z - 3.5], [x + Math.sin(a) * 8, 9 + Math.cos(a) * 8, z - 3.5], {
      radius: 0.15,
      color: wood,
    })
    p.add('box', [x + Math.sin(a) * 5, 9 + Math.cos(a) * 5, z - 3.55], {
      size: [1.6, 5.75, 0.15],
      color: 0xffe6aa,
      rotation: [0, 0, -a],
    })
  }
  p.add('round', [x, 9, z - 3.6], { size: [0.64, 0.64, 0.64], color: wood })
}
export function kotoritana(p: SetPiece) {
  hills(p)
  p.base(0x91a453)
  lawn(p, (x) => Math.abs(x) < 3)
  p.box([0, 0.01, 0], [5, 0.02, 120], 0xc8ab76)
  for (const s of [-1, 1]) {
    for (let j = -4; j <= 4; j++) {
      const z = j * 10
      p.add('pole', [s * 4, 0.72, z], { size: [0.11, 1.44, 0.11], color: wood })
      p.box([s * 4, 0.91, z], [0.13, 0.14, 10], wood)
      tree(p, [s * 28, 0, z], 9 + hash(j, s) * 7)
    }
    mill(p, s * 12, s * 12 + 12)
    mill(p, s * 23, 36)
    for (let i = 0; i < 680; i++) {
      const x = s * (5 + hash(i, s) * 19),
        z = hash(s, i) * 90 - 45
      p.add('leaf', [x, 0.53, z], {
        size: [0.27, 0.89, 0.26],
        color: i % 2 ? 0xdfb146 : 0xe9ca71,
        rotation: [0, 0, 0.24],
      })
    }
  }
  p.limit = (x, z) => Math.abs(x) < 3.8 && Math.abs(z) < 44
}
export function egypersia(p: SetPiece) {
  p.base(0xd8ae72, 0, 500)
  p.mist = 280
  for (let j = 0; j < 36; j++) {
    const a = (j * tau) / 36
    p.add('leaf', [Math.cos(a) * 102, -5, Math.sin(a) * 102], {
      size: [44, 12 + hash(j, 3) * 18, 38],
      color: 0xc18a52,
    })
  }
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 2; j++) {
      const x = s * 7,
        z = j * 8
      p.add('pole', [x, 5, z], { size: [1.16, 10, 1.16], color: 0xe8bc7b })
      for (const y of [0.51, 8.2, 9.6])
        p.add('pole', [x, y, z], { size: [1.48, 0.65, 1.48], color: y === 8.2 ? jade : gilt })
      p.block([x, z], [1.62, 1.62])
    }
    p.box([s * 7, 10.65, -4], [3.6, 1.5, 45], 0xb57b42)
    for (let i = 0; i < 40; i++)
      p.box([s * 46, i * 0.71, 49], [49 - i * 1.2, 0.74, 49 - i * 1.2], 0xd59f63)
    p.block([s * 46, 49], [25, 25])
    for (let j = 0; j < 16; j++)
      p.box([s * 11, 1 + j * 1.25, 28], [16 - j * 0.27, 1.3, 16 - j * 0.32], 0xc28b4d)
    p.block([s * 11, 28], [8.3, 8.3])
  }
  p.box([0, 14, 28], [12, 8, 12], 0xcd975a)
  p.box([0, 14, 21.88], [10, 1.2, 0.32], jade)
  p.add('pole', [0, 14, 21.54], {
    size: [1.77, 0.57, 1.77],
    color: 0xf3bd4d,
    rotation: [tau / 4, 0, 0],
  })
  p.box([0, 5, 34], [7, 10, 1], ink)
  p.block([0, 34], [4, 1])
}
export function yul(p: SetPiece) {
  p.indoor = true
  tiles(p, [20, 35], 0x514b49)
  p.limit = (x, z) => Math.abs(x) < 12 && Math.abs(z) < 28
  p.box([0, 15, 0], [28, 1, 62], ink)
  for (const s of [-1, 1]) {
    p.box([s * 13, 7, 0], [1, 15, 62], ink)
    p.box([0, 7, s * 29], [27, 15, 1], iron)
    p.box([s * 3, 0.02, 0], [0.19, 0.04, 57], gilt)
    for (let j = -4; j <= 4; j++) {
      const z = j * 6
      p.add('pole', [s * 7, 7, z], { size: [0.71, 14, 0.71], color: jade })
      p.block([s * 7, z], [0.96, 0.96])
      for (const y of [0.45, 12.7, 13.8])
        p.add('pole', [s * 7, y, z], { size: [0.99, 0.58, 0.99], color: gilt })
      p.box([s * 7, 14, z], [14, 0.8, 0.58], gilt)
      bullion(p, s * 10, z)
    }
  }
  for (const [r, z, c] of [
    [7, 28, ink],
    [6.26, 27, gilt],
    [5.72, 26, iron],
    [2, 25, gilt],
  ] as const)
    p.add('pole', [0, 7, z], { size: [r, 1, r], color: c, rotation: [tau / 4, 0, 0] })
  for (let i = 0; i < 12; i++) {
    const a = (i * tau) / 12
    p.beam([0, 7, 25], [4.83 * Math.sin(a), 7 + 4.83 * Math.cos(a), 25], {
      radius: 0.2,
      color: gilt,
    })
  }
  p.block([0, 27], [7, 3])
}
function bullion(p: SetPiece, x: number, z: number) {
  p.block([x, z], [2.1, 2.2])
  p.box([x, 0.69, z], [4, 1.38, 4], 0x382630)
  for (let j = 0; j < 6; j++)
    for (let k = 0; k < 6 - j; k++)
      for (let i = -1; i <= 1; i++)
        p.box(
          [x + (k - (5 - j) / 2) * 0.61, 1.56 + j * 0.38, z + i * 1.21],
          [0.57, 0.35, 1.17],
          (j + k) % 2 ? 0xf9bd40 : 0xe89b26,
        )
}
export function lubo(p: SetPiece) {
  p.base(0x847362)
  p.mist = 115
  p.limit = (x, z) => Math.abs(x) < 4.8 && Math.abs(z) < 43
  for (const s of [-1, 1])
    for (let i = -5; i <= 5; i++) {
      const z = i * 8,
        x = 5.8 * s
      p.beam([x, 0, z], [x + s * 0.9, 8, z], { radius: 0.18, color: wood })
      p.box([x + s * 0.9, 7.8, z], [2.5, 0.18, 0.22], iron)
      for (const k of [-1, 1]) {
        const u = x + s * 0.9 + k
        p.beam([u, 7.9, z], [u, 7.15, z + 4], { radius: 0.037, color: ink })
        p.beam([u, 7.15, z + 4], [u, 7.9, z + 8], { radius: 0.037, color: ink })
      }
    }
  ridge(p, 106)
  ruins(p)
}
function ruins(p: SetPiece) {
  for (const s of [-1, 1]) {
    for (let j = -4; j <= 4; j++) {
      const z = j * 11,
        x = s * (13 + hash(s, j) * 5)
      p.box([x, 2, z], [12, 4, 10], 0x645655)
      p.block([x, z], [6.3, 5.3])
      for (let k = -2; k <= 2; k++) {
        const h = hash(j * s, k) * 13 + 2
        p.box([x + k * 2.35, h / 2 + 3, z], [2.33, h, 9], 0x998778)
        for (let y = 5; y < h + 2; y += 3) p.box([x + k * 2.35, y, z - 4.54], [1.44, 2, 0.19], ink)
        p.beam([x + k * 2.35, h + 3, z], [x + k * 2.35 + 0.6, h + 5, z], {
          radius: 0.067,
          color: iron,
        })
      }
    }
    for (let i = 0; i < 290; i++) {
      const x = s * (3 + hash(s, i) * 8),
        z = hash(i, s) * 84 - 42
      p.add('round', [x, 0, z], {
        size: [0.86, hash(i, 8) * 1.48, 0.81],
        color: i % 2 ? 0x594e48 : 0x9b8270,
      })
    }
  }
  barricades(p)
}
function barricades(p: SetPiece) {
  for (const z of [-8, 12, 32])
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 5; k++) {
        const x = (z === 12 ? -1 : 1) * (2.2 + k * 1.49 + (j % 2) * 0.46)
        p.add('leaf', [x, 0.28 + j * 0.49, z], { size: [0.93, 0.36, 0.56], color: 0x978564 })
        p.block([x, z], [1, 0.71])
      }
}
