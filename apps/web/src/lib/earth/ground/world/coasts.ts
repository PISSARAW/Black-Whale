import { type SetPiece, hash, iron, red, cream, wood, tree, tau } from '../exam/kit'
import { water, ridge } from '../expedition/water'
import { type District, ink } from '../york/city'

function shore(p: SetPiece, color: number) {
  water(p, -0.95)
  p.mist = 350
  p.box([0, -2, -27], [165, 4, 80], color)
  p.limit = (x, z) => Math.abs(x) < 42 && z < 12.5 && z > -44
  for (let j = -10; j <= 10; j++) {
    const x = j * 4
    p.add('pole', [x, 0.54, 12.85], { size: [0.12, 1.08, 0.12], color: iron })
    p.box([x, 1.06, 12.85], [4, 0.1, 0.1], wood)
  }
}
export function yorbian(p: District) {
  shore(p, 0xbda991)
  for (let i = 0; i < 95; i++) {
    const x = hash(i, 8) * 206 - 103,
      z = 82 + hash(i, 3) * 63,
      h = 10 + hash(i, 4) * 42
    p.high([x, h / 2, z], [9, h, 11], i % 2 ? 0x577184 : 0x778893)
  }
  p.box([0, -2, 119], [240, 6, 90], 0x627565)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 9; i++) tree(p, [s * 12, 0, 9 - i * 6], 9 + hash(i, s) * 5)
  }
  for (let j = -18; j < 18; j++) {
    const x = j * 4,
      y = (u: number) =>
        10 + 20 * ((Math.abs(u) <= 24 ? Math.abs(u) : (72 - Math.abs(u)) / 2) / 24) ** 2
    p.beam([x, y(x), 38], [x + 4, y(x + 4), 38], { radius: 0.23, color: red })
    p.beam([x, 7, 38], [x, y(x), 38], { radius: 0.065, color: iron })
  }
  p.box([0, 6.6, 38], [153, 1.4, 6], ink)
  for (const x of [-24, 24]) {
    p.box([x, 14, 38], [3, 34, 4], red)
    p.box([x, 29, 38], [4, 0.7, 5], cream)
  }
}
export function azian(p: SetPiece) {
  shore(p, 0xbda36a)
  for (let j = 0; j < 52; j++) {
    const x = hash(j, 8) * 220 - 110,
      z = 66 + hash(j, 3) * 98,
      h = 9 + hash(j, 7) * 33
    p.add('leaf', [x, -4, z], { size: [11, h, 12], color: 0x557a6b })
    p.add('leaf', [x, h * 0.76 - 4, z], { size: [7, h * 0.29, 8], color: 0x73a14f })
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 74; i++) {
      const x = s * (10 + hash(s, i) * 32),
        z = hash(i, s) * 52 - 41,
        h = 6 + hash(i, 5) * 14
      p.add('pole', [x, h / 2, z], { size: [0.32, h, 0.32], color: 0x857550 })
      p.block([x, z], [0.49, 0.49])
      for (let j = 0; j < 7; j++) {
        const a = (j * tau) / 7
        p.add('leaf', [x + Math.sin(a) * 2, h, z + Math.cos(a) * 2], {
          size: [0.86, 0.42, 3.54],
          color: j % 2 ? 0x588938 : 0x387454,
          rotation: [0.31, a, 0],
        })
      }
    }
  for (const x of [-12, 8, 18]) sail(p, x, 27 + Math.abs(x))
}
function sail(p: SetPiece, x: number, z: number) {
  p.add('leaf', [x, -0.35, z], { size: [5.6, 1.18, 1.56], color: wood })
  p.add('pole', [x, 4, z], { size: [0.11, 9, 0.11], color: wood })
  for (let i = 0; i < 7; i++)
    p.box([x + 1.6 - i * 0.2, 1.7 + i, z], [3.6 - i * 0.4, 0.94, 0.13], i % 2 ? 0xc7653d : 0xf0cd91)
}
export function begerosse(p: SetPiece) {
  shore(p, 0x879a65)
  ridge(p, 212)
  for (let i = -6; i <= 6; i++) {
    const x = i * 15,
      z = 56 + hash(i, 4) * 22
    p.add('leaf', [x, -4, z], { size: [14, 7 + hash(i, 6) * 12, 12], color: 0x537655 })
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 40; i++) {
      const x = s * (12 + hash(i, s) * 30),
        z = hash(s, i) * 53 - 43
      p.add('leaf', [x, 0, z], { size: [4, 2 + hash(x, z) * 3, 3], color: 0x5a6959 })
      p.block([x, z], [3.9, 3])
    }
  for (const x of [-18, 23]) sail(p, x, 38)
  for (let i = 0; i < 16; i++) {
    const a = (i * tau) / 16
    const x = 3.67 * Math.sin(a),
      z = 34 + 3.67 * Math.cos(a)
    p.add('pole', [x, 22.4, z], { size: [0.06, 1.35, 0.06], color: ink })
    p.beam([x, 23, z], [3.67 * Math.sin(a + tau / 16), 23, 34 + 3.67 * Math.cos(a + tau / 16)], {
      radius: 0.065,
      color: ink,
    })
  }
  for (let j = 0; j < 6; j++)
    p.add('pole', [0, 1.8 + j * 3.6, 34], {
      size: [4.4 - j * 0.31, 3.6, 4.4 - j * 0.31],
      color: j % 2 ? cream : red,
    })
  p.add('leaf', [0, -2, 34], { size: [10, 5, 9], color: 0x4b504d })
  p.add('pole', [0, 21.7, 34], { size: [4, 0.66, 4], color: ink })
  p.add('pole', [0, 23.5, 34], { size: [2.5, 3.2, 2.5], color: 0xffda73 })
  p.add('cone', [0, 26, 34], { size: [3.74, 2.3, 3.74], color: ink })
}
export function ochima(p: SetPiece) {
  water(p, -0.52, true)
  ridge(p, 160)
  p.limit = (x, z) => Math.abs(x) < 5.85 && Math.abs(z) < 40
  for (let i = -80; i <= 80; i++)
    p.box([0, -0.16, i * 0.5], [12, 0.32, 0.49], i % 3 ? 0x98603c : 0xac774d)
  for (const s of [-1, 1]) {
    for (let j = -6; j <= 6; j++) {
      const z = j * 6
      p.add('pole', [s * 6, 0, z], { size: [0.17, 3, 0.17], color: wood })
      p.box([s * 6, 1.31, z], [0.12, 0.13, 6], cream)
      if (j % 2) stiltHouse(p, s * 16, z)
    }
    for (let j = 0; j < 580; j++) {
      const x = s * (7 + hash(s, j) * 39),
        z = hash(j, s) * 100 - 50,
        h = hash(j, 7) * 1.5
      p.add('leaf', [x, h * 0.5, z], {
        size: [0.16, h + 0.7, 0.15],
        color: j % 2 ? 0xb5ab48 : 0x849741,
      })
    }
  }
}
function stiltHouse(p: SetPiece, x: number, z: number) {
  for (const s of [-1, 1])
    for (const k of [-1, 1])
      p.add('pole', [x + 3 * s, 0, z + 3 * k], { size: [0.3, 5, 0.3], color: wood })
  p.box([x, 4, z], [7, 4, 7], 0xca9f65)
  p.box([x, 4, z], [7.1, 1.3, 5], ink)
  p.add('cone', [x, 7.6, z], { size: [6.6, 4, 6.6], color: 0x715036 })
}
