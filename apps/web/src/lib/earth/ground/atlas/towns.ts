import {
  type SetPiece,
  hash,
  cream,
  wood,
  iron,
  glass,
  red,
  tree,
  tiles,
  hills,
  tau,
} from '../exam/kit'
import { ink, jade, claret, gilt } from '../york/city'
import { avenue, clock } from '../ants/streets'
import { hall } from './shops'

const labels: Record<number, string> = {
  165: 'LAPET',
  167: 'FĀNLĪN',
  168: 'VARVARD',
  169: 'MIWAL',
  184: 'ZEGIN',
}
export function campus(p: SetPiece, id: number) {
  const wall = id === 167 ? 0xe4ebe5 : id === 169 ? 0xd4bf8e : 0x9b5140
  hills(p)
  if (id !== 165) p.base(0x77965b)
  p.limit = (x, z) => Math.abs(x) < 26 && z > -36 && z < 5.4
  p.box([0, 0.025, -20], [7.5, 0.05, 63], 0xc1ac91)
  for (const s of [-1, 1])
    for (let i = -5; i <= 0; i++) tree(p, [s * 9, 0, i * 6], id === 184 ? 13 : 8)
  p.box([0, 7, 17], [40, 14, 14], wall)
  for (let j = 0; j < 4; j++) {
    const y = 2 + j * 3.4
    p.box([0, y + 1.54, 17], [41, 0.32, 14.4], cream)
    for (let i = -6; i <= 6; i++) {
      p.box([i * 3, y, 9.91], [1.76, 2.38, 0.24], glass)
      p.box([i * 3, y, 9.71], [0.12, 2.38, 0.17], cream)
    }
  }
  p.box([0, 2.4, 9.5], [5, 4.8, 0.68], wood)
  for (const x of [-7, -4, 4, 7]) {
    p.add('pole', [x, 3.8, 6.6], { size: [0.52, 7.6, 0.52], color: cream })
    p.add('pole', [x, 0.42, 6.6], { size: [0.84, 0.85, 0.84], color: cream })
  }
  p.box([0, 7.83, 8], [17, 0.84, 5.1], cream)
  p.sign([0, 6.79, 5.47], labels[id]!, { width: 7.6, bg: '#233a42', fg: '#fbe3af' })
  top(p, id)
  grounds(p, id)
}
function top(p: SetPiece, id: number) {
  if (id === 167) {
    p.box([0, 16, 14], [1.64, 6, 1.3], red)
    p.box([0, 16.9, 14], [5, 1.64, 1.31], red)
    return
  }
  if (id === 184) {
    for (const s of [-1, 1]) {
      p.add('box', [0, 16, 17 + s * 4], {
        size: [42, 0.46, 9.9],
        color: ink,
        rotation: [s * 0.49, 0, 0],
      })
      for (let i = 0; i < 20; i++) p.box([s * (4 + i), 1.45, 5.9], [0.11, 2.9, 0.13], iron)
      p.box([s * 13.4, 2, 5.9], [19, 0.15, 0.13], iron)
    }
    return
  }
  if (id === 168) {
    p.box([0, 17, 14], [6, 9, 7], 0x974737)
    clock(p, 18, 10.43)
    p.add('cone', [0, 25, 14], { size: [5.3, 8, 5.3], color: ink })
    return
  }
  p.add('round', [0, 14, 17], { size: [8, 7.5, 7.5], color: id === 165 ? jade : gilt })
  p.beam([0, 20, 17], [0, 26, 17], { radius: 0.13, color: iron })
  p.box([2, 24, 17], [4, 2, 0.1], id === 165 ? claret : jade)
}
export function shanha(p: SetPiece, id: number) {
  tiles(p, [42, 40], 0xb79e80)
  hills(p)
  p.limit = (x, z) => Math.abs(x) < 10 && Math.abs(z) < 31
  for (const s of [-1, 1])
    for (let j = -4; j <= 4; j++) {
      const z = j * 8,
        x = s * 15,
        h = 5 + hash(j, s) * 4
      p.box([x, h / 2, z], [8, h, 7.67], j % 2 ? 0xf5c598 : 0xe6d4ae)
      for (const a of [-1, 1]) {
        p.add('box', [x + a * 2.08, h + 0.9, z], {
          size: [4.92, 0.3, 8.52],
          color: 0x9b5036,
          rotation: [0, 0, -a * 0.42],
        })
        p.box([s * 10.91, 3.4, z + a * 2], [0.21, 2.31, 2.2], jade)
        p.box([s * 10.76, 3.4, z + a * 2], [0.16, 2.3, 0.15], cream)
      }
      p.box([s * 10.9, 1.45, z], [0.23, 2.9, 1.72], wood)
      if (j % 2 === 0) tree(p, [s * 8.6, 0, z], 7)
    }
  if (id === 174) totoria(p)
  else square(p)
}
function square(p: SetPiece) {
  for (let j = -15; j <= 15; j++)
    for (let i = -4; i <= 4; i++)
      p.box([i * 1.5, 0.04, j * 2], [1.47, 0.08, 1.94], (i + j) % 2 ? 0xbbada0 : 0xc9bbab)
  for (const x of [-6, 6]) p.box([x, 3.6, 24], [0.35, 7.2, 0.35], wood)
  p.sign([0, 6, 24], 'SHANHA', { width: 12, bg: '#275e5a', fg: '#ffeccd' })
}
function totoria(p: SetPiece) {
  p.block([0, 7], [3.8, 3.8])
  p.box([0, 8, 7], [5.7, 16, 5.7], 0xc08d60)
  for (const y of [0.6, 9.4, 14.8, 16]) p.box([0, y, 7], [6.62, 0.52, 6.62], cream)
  clock(p, 12, 4.09)
  p.add('cone', [0, 19, 7], { size: [5, 6.41, 5], color: jade })
  for (let j = 0; j < 12; j++) {
    const x = Math.sin((j * tau) / 12) * 5,
      z = 7 + Math.cos((j * tau) / 12) * 5
    p.add('pole', [x, 0.51, z], { size: [0.17, 1.02, 0.17], color: iron })
    p.block([x, z], [0.4, 0.4])
  }
}
export function glam(p: SetPiece) {
  avenue(p, 175, claret)
  for (let i = 0; i < 6; i++) {
    const z = i * 8 - 8
    for (const s of [-1, 1]) {
      p.box([s * 7, 6, z], [0.38, 12, 0.4], gilt)
      p.block([s * 7, z], [0.5, 0.5])
      p.box([s * 6, 7.6, z], [1.9, 4.5, 0.22], i % 2 ? jade : claret)
      for (let j = 0; j < 8; j++)
        p.add('round', [s * 6.86, 5.6 + j * 0.57, z - 0.18], {
          size: [0.16, 0.16, 0.16],
          color: 0xffda73,
        })
    }
    p.beam([-7, 11, z], [7, 11, z], { radius: 0.034, color: iron })
    for (let j = -8; j <= 8; j++)
      p.add('round', [j * 0.81, 10.8, z], {
        size: [0.19, 0.24, 0.19],
        color: j % 2 ? 0xff7396 : 0xffe399,
      })
  }
  p.sign([0, 7.3, 0], 'GLAM GAS LAND', { width: 10, bg: '#672040', fg: '#ffdc88' })
}
export function show(p: SetPiece, id: number) {
  const royal = id === 177,
    c = royal ? claret : 0x353964
  hall(p, c, 10)
  p.box([0, 0.03, -3], [3, 0.06, 20], c)
  p.box([0, 0.62, 9], [19, 1.24, 7], wood)
  p.limit = (x, z) => Math.abs(x) < 9.36 && z > -12.4 && z < 5.1
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++)
      p.add('pole', [s * (5.6 + j * 0.76), 5, 7], {
        size: [0.65, 10, 0.65],
        color: j % 2 ? c : 0x601f37,
      })
    for (let j = 0; j < 8; j++)
      for (let i = 0; i < (royal ? 6 : 4); i++) {
        const x = s * (2.3 + i * 1.15),
          z = j * 1.72 - 10
        p.box([x, 0.52, z], [1, 0.64, 0.94], c)
        p.box([x, 1.04, z - 0.46], [1, 1.4, 0.18], c)
        p.box([x, 1.76, z - 0.46], [1, 0.07, 0.19], gilt)
        p.block([x, z], [0.73, 0.71])
      }
  }
  stage(p, c, royal)
}
function stage(p: SetPiece, c: number, royal: boolean) {
  p.box([0, 8.6, 7], [19, 2.8, 0.72], c)
  for (let i = -12; i <= 12; i++)
    p.add('round', [i * 0.65, 7.2, 6.57], { size: [0.16, 0.16, 0.16], color: 0xffedb5 })
  p.sign([0, 5.2, 12.71], royal ? 'ROYAL GLAM' : 'BAR JACK PRINCESS', {
    width: 9,
    bg: '#301a32',
    fg: '#ffdc84',
  })
  if (!royal)
    for (const y of [1.32, 1.8, 2.26])
      p.add('pole', [0, y, 9], {
        size: [2.5 - y * 0.58, 0.5, 2.5 - y * 0.58],
        color: y === 1.8 ? cream : claret,
      })
}
export function sunaka(p: SetPiece) {
  avenue(p, 178, 0xcc8242)
  p.block([0, 16], [9, 4])
  for (const s of [-1, 1]) {
    p.add('pole', [s * 6, 6, 16], { size: [2.3, 12, 2.3], color: 0xc99157 })
    p.add('cone', [s * 6, 15, 16], { size: [3.3, 6, 3.3], color: jade })
    for (let i = 0; i < 4; i++) p.box([s * (2 + i), 6.8, 15], [0.6, 1.48, 2], cream)
  }
  p.box([0, 3.3, 16], [12, 6.6, 3.1], 0xcfad7d)
  p.box([0, 2.52, 14.33], [4, 5.04, 0.29], wood)
  p.sign([0, 5.85, 14.27], 'SUNAKA', { width: 5.7, bg: '#683b28', fg: '#ffe2ad' })
}

// Interpret the unlocated institutions through their functions and collections.
function grounds(p: SetPiece, id: number) {
  if (id === 165) {
    tiles(p, [24, 34], 0xc29d78)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const x = s * 5.8,
          z = -17 + i * 4
        p.beam([x, 0, z], [x, 7, z], { radius: 0.07, color: iron })
        p.box([x + s, 6, z], [2, 1.3, 0.1], jade)
        p.add('box', [x + s, 6, z - 0.09], {
          size: [0.61, 0.61, 0.08],
          color: cream,
          rotation: [0, 0, Math.PI / 4],
        })
        p.block([x, z], [0.4, 0.4])
      }
  }
  if (id === 167) medicalWing(p)
  if (id === 168) libraryCourt(p)
  if (id === 169) reflectingPools(p)
  if (id === 184) estate(p)
}
function medicalWing(p: SetPiece) {
  for (const s of [-1, 1]) {
    const x = s * 15
    p.box([x, 5, -4], [8, 10, 26], 0xe4ebe5)
    p.block([x, -4], [4.4, 13.4])
    for (let i = 0; i < 3; i++) {
      p.box([x, 2 + i * 3, -4], [8.2, 1.7, 26.24], 0x367383)
      for (let j = -4; j <= 4; j++)
        p.box([s * 10.78, 2 + i * 3, -4 + j * 3], [0.16, 1.8, 0.14], cream)
    }
    p.box([s * 4, 2.4, 1], [0.2, 4.8, 0.2], iron)
    p.block([s * 4, 1], [0.42, 0.42])
  }
  p.box([0, 5, 5], [9.2, 0.28, 9.3], jade)
  p.box([0, 2.25, 8.9], [6, 4.5, 0.36], glass)
}
function libraryCourt(p: SetPiece) {
  for (const s of [-1, 1])
    for (const z of [-18, -11, -4, 3]) {
      const x = 5.6 * s
      p.block([x, z], [1.04, 2.12])
      p.box([x, 0.52, z], [1.2, 0.22, 3.8], wood)
      for (const a of [-1, 1]) p.box([x, 0.24, z + a * 1.35], [0.85, 0.5, 0.33], iron)
      p.box([x + s * 0.52, 1, z], [0.14, 0.89, 3.8], wood)
      p.box([x, 0.69, z], [0.61, 0.13, 0.89], claret)
    }
  for (const s of [-1, 1]) p.box([s * 4.8, 10.8, 9.27], [1.81, 5.9, 0.27], claret)
}
function reflectingPools(p: SetPiece) {
  for (const s of [-1, 1]) {
    const x = s * 6
    p.box([x, 0.18, -8], [4.4, 0.36, 20], cream)
    p.box([x, 0.38, -8], [3.9, 0.06, 19.5], 0x43989d)
    p.block([x, -8], [2.46, 10.3])
    for (const z of [-14, -8, -2]) {
      p.add('pole', [x, 1.04, z], { size: [0.29, 1.5, 0.29], color: cream })
      p.add('pole', [x, 1.74, z], { size: [1.1, 0.24, 1.1], color: gilt })
      for (let j = 0; j < 8; j++) {
        const a = (j * tau) / 8
        p.beam(
          [x + Math.sin(a), 1.72, z + Math.cos(a)],
          [x + Math.sin(a) * 1.44, 0.39, z + Math.cos(a) * 1.44],
          { radius: 0.055, color: 0x92d6d8 },
        )
      }
    }
  }
}
function estate(p: SetPiece) {
  for (const s of [-1, 1]) {
    p.box([s * 3.4, 2.6, -6], [0.86, 5.2, 0.86], 0x984d38)
    p.block([s * 3.4, -6], [0.7, 0.7])
    p.add('round', [s * 3.4, 5.48, -6], { size: [0.54, 0.54, 0.54], color: cream })
    p.block([s * 14, -6], [10.56, 0.48])
    for (let i = 4; i <= 24; i++) p.box([s * i, 1.85, -6], [0.12, 3.7, 0.16], iron)
    for (const y of [0.65, 3.22]) p.box([s * 14, y, -6], [20.7, 0.13, 0.19], iron)
    for (const z of [1, 3]) {
      p.box([s * 4.5, 0.86, z], [1.62, 1.74, 1.6], wood)
      p.add('box', [s * 4.5, 0.86, z - 0.82], {
        size: [2.11, 0.16, 0.11],
        color: 0xb58a5b,
        rotation: [0, 0, 0.8],
      })
      p.block([s * 4.5, z], [1.1, 1.1])
    }
  }
}
