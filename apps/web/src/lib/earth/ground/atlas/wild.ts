import { type SetPiece, hash, grove, tree, hills, wood, cream, iron, tau } from '../exam/kit'
import { jade, ink, gilt } from '../york/city'
export function forest(p: SetPiece, id: number) {
  const dense = id === 160
  hills(p)
  p.mist = dense ? 68 : 104
  p.base(dense ? 0x536242 : 0x68884e)
  grove(p, (x, z) => Math.abs(x) < 4 + Math.sin(z * 0.2) * 1.3, 455)
  for (let i = 0; i < 64; i++) {
    const z = i * 1.3 - 40,
      x = Math.sin(z * 0.2)
    p.add('leaf', [x, 0.01, z], { size: [3.56, 0.05, 1.9], color: dense ? 0x857057 : 0xbba16d })
    if (i % 4 === 0) tree(p, [(i % 8 ? 1 : -1) * 5.5, 0, z], dense ? 22 : 12)
  }
  if (!dense)
    for (const x of [-4, 4]) {
      p.box([x, 2, 2], [0.44, 4, 0.47], wood)
      p.box([x, 3.8, 2], [1.8, 0.33, 1.75], 0x819388)
      p.block([x, 2], [0.65, 0.65])
    }
}
export function kirimori(p: SetPiece) {
  hills(p)
  p.mist = 69
  p.base(0x46685b)
  p.limit = (x, z) => Math.abs(x) < 2.5 && Math.abs(z) < 32
  p.box([0, 0, 0], [5.8, 0.1, 68], 0x908372)
  p.box([6, 0.02, 0], [6.4, 0.13, 90], 0x459995)
  for (const s of [-1, 1])
    for (let i = -16; i <= 16; i++) {
      const z = i * 3,
        h = 10 + hash(i, s) * 23
      p.add('round', [s * 15, h * 0.2, z], {
        size: [s < 0 ? 11 : 6, h, 7],
        color: i % 2 ? 0x546765 : 0x616d65,
      })
      tree(p, [s < 0 ? -4 : 10, 0, z], 7 + hash(s, i) * 7)
    }
  for (let j = 0; j < 20; j++)
    p.beam([4 + j * 0.24, 29, 25], [3 + j * 0.29, 0, 24], {
      radius: 0.19,
      color: j % 2 ? 0x9bc7cb : 0x67a8ab,
    })
}
export function zazan(p: SetPiece) {
  p.base(0x625356)
  p.mist = 110
  p.limit = (x, z) => Math.abs(x) < 12 && z > -35 && z < 5
  for (let i = 0; i < 80; i++) {
    const a = i * 2.4,
      r = 29 + hash(i, 8) * 21,
      h = 6 + hash(i, 6) * 17
    p.box([Math.sin(a) * r, h / 2, Math.cos(a) * r], [9, h, 9], i % 2 ? 0x494852 : 0x825c52)
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 5,
      h = 30 - Math.abs(i) * 6
    p.add('round', [x, h * 0.28, 17], {
      size: [6, h * 0.76, 10],
      color: i % 2 ? 0x9c6e71 : 0x77485e,
    })
    p.add('cone', [x, h, 17], { size: [3, 8, 4], color: 0x57374c })
  }
  p.add('round', [0, 1.4, 7.56], { size: [3.6, 5.7, 1.97], color: ink })
  for (const s of [-1, 1]) web(p, s * 6)
}
function web(p: SetPiece, x: number) {
  const point = (i: number, r: number): [number, number, number] => [
    x + Math.cos((i * tau) / 12) * r,
    9 + Math.sin((i * tau) / 12) * r,
    5.9 - r * 0.13,
  ]
  for (let i = 0; i < 12; i++) {
    p.beam(point(i, 0), point(i, 8), { radius: 0.042, color: cream })
    for (let r = 1; r < 8; r++)
      p.beam(point(i, r), point(i + 1, r), { radius: 0.029, color: cream })
  }
}
export function cave(p: SetPiece, id: number) {
  p.indoor = true
  p.mist = 56
  p.limit = (x, z) => Math.abs(x) < 6 && Math.abs(z) < 22
  p.base(0x394550)
  for (const s of [-1, 1])
    for (let i = -14; i <= 14; i++) {
      const z = i * 2
      p.add('round', [s * 13, 4, z], {
        size: [6.7, 9 + hash(i, s) * 5, 5],
        color: i % 2 ? 0x3f4356 : 0x495867,
      })
      p.add('cone', [s * hash(i, s) * 8, 10, z], {
        size: [1.1, 3 + hash(i, 5) * 6, 1.1],
        color: 0x535160,
        rotation: [Math.PI, 0, 0],
      })
    }
  for (const s of [-1, 1]) p.add('round', [0, 4, s * 33], { size: [19, 19, 10], color: ink })
  p.box([0, 13, 0], [38, 3, 68], ink)
  if (id === 163) mine(p)
  if (id === 182) crystals(p)
  if (id === 183) arcade(p, true)
  if (id === 185) altar(p)
}
function mine(p: SetPiece) {
  for (const s of [-1, 1]) {
    p.box([s * 1.18, 0.06, 0], [0.12, 0.12, 54], iron)
    for (let i = -4; i <= 4; i++) {
      const z = i * 5
      p.box([s * 4, 3, z], [0.51, 6, 0.51], wood)
      p.block([s * 4, z], [0.56, 0.56])
      p.box([0, 6, z], [9.2, 0.55, 0.6], wood)
      p.beam([s * 4, 3.8, z], [s * 1.8, 6, z], { radius: 0.22, color: wood })
      p.add('round', [s * 3.1, 4.7, z - 0.31], { size: [0.23, 0.43, 0.23], color: 0xffc15b })
    }
    for (let j = 0; j < 120; j++)
      p.add('round', [s * (6 + hash(j, s)), 1 + hash(j, 6) * 3, j * 0.36 - 22], {
        size: [0.43, 0.29, 0.6],
        color: j % 2 ? gilt : 0xeac349,
      })
  }
  for (let z = -26; z < 26; z++) p.box([0, 0, z], [3.1, 0.1, 0.27], wood)
  p.block([0, 7], [1.7, 2])
  p.box([0, 1, 7], [2.75, 1.65, 3], iron)
  for (let j = 0; j < 22; j++)
    p.add('round', [hash(j, 3) * 2 - 1, 1.9, 6 + hash(j, 7) * 2], {
      size: [0.41, 0.37, 0.4],
      color: gilt,
    })
}
function crystals(p: SetPiece) {
  for (const s of [-1, 1])
    for (let i = 0; i < 100; i++) {
      const x = s * (3.25 + hash(i, s) * 3.2),
        z = hash(i, 7) * 46 - 23,
        h = 1 + hash(i, 21) * 6
      p.block([x, z], [0.81, 0.81])
      p.add('cone', [x, h * 0.37, z], {
        size: [0.86, h, 0.92],
        color: [0x50caca, 0x927fed, 0x62a9dc, 0xa9f8eb][i % 4]!,
        rotation: [0, 0, s * hash(i, 9) * 0.43],
      })
    }
}
function altar(p: SetPiece) {
  p.block([0, 5], [4.8, 4.8])
  for (let j = 0; j < 5; j++)
    p.add('pole', [0, j * 0.31, 5], {
      size: [4.5 - j * 0.52, 0.32, 4.5 - j * 0.52],
      color: j % 2 ? gilt : jade,
    })
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    p.add('cone', [Math.sin(a) * 2, 2.1, 5 + Math.cos(a) * 2], {
      size: [0.26, 1.73, 0.26],
      color: 0x58cbc0,
    })
  }
  p.add('round', [0, 4, 5], { size: [1.47, 2, 1.47], color: 0x98efe0 })
}
export function ruins(p: SetPiece, id: number) {
  p.base(id === 164 ? 0xbca373 : 0x69864e)
  hills(p)
  grove(p, (x, z) => Math.abs(x) < (id === 164 ? 23 : 9) && Math.abs(z) < 32)
  if (id === 164) {
    p.block([0, 27], [18.3, 11.86])
    for (const s of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const x = s * (8 + k * 2),
          z = 8 - k * 6
        p.block([x, z], [1.8, 1.8])
        p.box([x, 3, z], [2.6, 6, 2.6], 0x87674b)
        p.add('cone', [x, 7.3, z], { size: [2.2, 2.8, 2.2], color: 0xb48253 })
        p.add('box', [x, 4, z - 1.36], {
          size: [1.04, 1.04, 0.16],
          color: gilt,
          rotation: [0, 0, Math.PI / 4],
        })
      }
    for (let i = 0; i < 10; i++) {
      p.box([0, i * 1.26, 27], [36 - i * 2.55, 1.32, 23 - i * 1.6], i % 2 ? 0xa38560 : 0xc2a170)
    }
  } else {
    arcade(p, false)
    for (const s of [-1, 1])
      for (let i = 0; i < 11; i++)
        p.add('leaf', [s * 4, 6.1 - i * 0.57, -10.14], {
          size: [0.58, 0.69, 0.67],
          color: 0x3e7340,
        })
  }
}
function arcade(p: SetPiece, underground: boolean) {
  const rock = underground ? 0x717887 : 0xbbab89
  for (let j = -2; j <= 2; j++) {
    const z = j * 6 + 3
    for (const s of [-1, 1]) {
      p.block([s * 4, z], [1.42, 1.5])
      p.box([s * 4, 3, z], [1.64, 6, 1.73], rock)
      for (const y of [0.42, 5.64]) p.box([s * 4, y, z], [2.22, 0.82, 2.25], rock)
      p.add('box', [s * 4, 3, z - 0.9], {
        size: [0.58, 0.58, 0.08],
        color: jade,
        rotation: [0, 0, Math.PI / 4],
      })
    }
    p.box([0, 6.52, z], [10.7, 1, 2.3], rock)
  }
  for (let i = -17; i <= 17; i++) p.box([0, 0.01, i * 1.34], [5.45, 0.07, 1.3], rock)
}
