import { type SetPiece, hash, iron, red, cream, tree, tiles, hills, tau } from '../exam/kit'
import { type District, ink, jade, gilt, horizon } from '../york/city'
import { ridge } from '../expedition/water'

function avenue(p: SetPiece) {
  tiles(p, [43, 47], 0xc7b392)
  for (const s of [-1, 1]) {
    p.box([s * 7, 0.025, 0], [0.32, 0.035, 96], 0x83533d)
    for (let i = -5; i <= 2; i++) {
      const z = i * 8
      tree(p, [s * 15, 0, z], 9 + hash(i, s) * 5)
      p.add('pole', [s * 9, 2.2, z], { size: [0.12, 4.4, 0.12], color: iron })
      p.add('round', [s * 9, 4.6, z], { size: [0.44, 0.63, 0.44], color: 0xffdf96 })
      p.block([s * 9, z], [0.36, 0.36])
    }
  }
}
function colonnade(p: SetPiece, z: number) {
  for (let j = -6; j <= 6; j++) {
    const x = j * 2.9
    p.add('pole', [x, 5, z], { size: [0.73, 10, 0.73], color: cream })
    p.block([x, z], [0.92, 0.92])
    for (const y of [0.4, 9.5]) p.box([x, y, z], [1.84, 0.85, 1.87], 0xe8c996)
  }
  p.box([0, 10.65, z], [38, 1.4, 4], cream)
  p.box([0, 11.38, z], [39, 0.26, 4.3], gilt)
}
export function minbo(p: District) {
  avenue(p)
  hills(p)
  for (const s of [-1, 1])
    for (let i = -3; i <= 3; i++) {
      const x = s * 33,
        z = i * 14
      p.high([x, 7, z], [20, 14, 13], 0x9d7666)
      p.block([x, z], [10.2, 6.7])
      p.box([x, 14, z], [21, 0.74, 14], cream)
    }
  colonnade(p, 21)
  p.box([0, 6, 33], [43, 12, 16], 0xb68660)
  p.block([0, 33], [22, 8.4])
  p.add('pole', [0, 14, 32], { size: [10, 5, 10], color: cream })
  p.add('leaf', [0, 16, 32], { size: [10.5, 8, 10.5], color: jade })
  p.add('pole', [0, 24, 32], { size: [0.55, 5, 0.55], color: gilt })
  p.box([0, 5, 24.9], [6, 10, 0.31], jade)
  for (const x of [-5, 5]) p.box([x, 6, 24.7], [1.9, 10, 0.4], red)
}
function bastion(p: SetPiece, x: number, z: number) {
  const h = 22 + hash(x, z) * 12
  p.add('pole', [x, h / 2, z], { size: [5, h, 5], color: 0x878583 })
  p.block([x, z], [5.25, 5.25])
  for (const y of [2, h - 4, h])
    p.add('pole', [x, y, z], { size: [5.41, 0.84, 5.41], color: 0xcac1ae })
  p.add('cone', [x, h + 7, z], { size: [6.26, 15, 6.26], color: 0x355572 })
  for (let i = 0; i < 9; i++) {
    const a = ((i + 0.5) * tau) / 9
    p.add('box', [x + 4.74 * Math.sin(a), h - 7, z + 4.74 * Math.cos(a)], {
      size: [0.67, 3, 0.18],
      color: ink,
      rotation: [0, a, 0],
    })
  }
}
export function kukanyu(p: SetPiece) {
  tiles(p, [44, 47], 0x96948b)
  ridge(p, 137)
  for (const s of [-1, 1]) {
    for (const z of [-38, -15, 8, 31]) bastion(p, s * 21, z)
    bastion(p, s * 10, 19)
    p.box([s * 15, 7, 21], [20, 14, 4], 0x777477)
    p.block([s * 15, 21], [10.3, 2.3])
    p.box([s * 21, 6, 0], [3, 12, 78], 0x777477)
    p.block([s * 21, 0], [1.8, 39])
    for (let j = -9; j <= 9; j++) p.box([s * 21, 13, j * 4], [3.1, 2.2, 2.1], 0xaaa79c)
    p.box([s * 5.2, 8, 18.79], [2.5, 13, 0.22], 0x344576)
  }
  p.box([0, 13, 21], [12, 7, 4], 0x878583)
  p.add('box', [0, 13, 18.8], { size: [3.5, 3.5, 0.51], color: gilt, rotation: [0, 0, 0.785] })
  for (let i = -5; i <= 5; i++)
    p.add('cone', [i, 9, 20], { size: [0.34, 2, 0.34], color: iron, rotation: [Math.PI, 0, 0] })
  bastion(p, 0, 42)
}
export function saherta(p: District) {
  horizon(p)
  avenue(p)
  for (const s of [-1, 1])
    for (let i = -3; i <= 3; i++) {
      const x = s * 33,
        z = i * 14,
        h = 18 + hash(i, s) * 39
      p.high([x, h / 2, z], [20, h, 13.6], i % 2 ? 0x52667c : 0x88796b)
      p.block([x, z], [10.4, 7])
      for (let j = -2; j <= 2; j++)
        p.box([s * 22.87, h / 2, z + j * 2.9], [0.45, h, 0.47], 0xd4c0a1)
    }
  for (let j = 0; j < 6; j++) {
    const w = 38 - j * 6
    p.high([0, 8 + j * 16, 36], [w, 16, w * 0.65], 0x6a8191)
    p.box([0, 16 + j * 16, 36], [w + 0.4, 0.68, w * 0.65 + 0.3], gilt)
  }
  p.block([0, 36], [19.4, 12.7])
  p.add('cone', [0, 106, 36], { size: [1.6, 22, 1.6], color: iron })
  for (let i = -4; i <= 4; i++) p.box([i * 3, 6, 23.5], [1, 12, 0.9], cream)
}
export function kakin(p: SetPiece) {
  avenue(p)
  hills(p)
  for (const s of [-1, 1]) {
    for (let i = -5; i < 5; i++) {
      const z = i * 9
      p.box([s * 23, 3, z], [2, 6, 9], red)
      p.block([s * 23, z], [1.4, 4.6])
      p.box([s * 23, 6, z], [4, 0.56, 9], jade)
    }
    for (let i = -4; i < 3; i++) {
      const z = i * 8
      p.add('round', [s * 9, 3.5, z], { size: [0.75, 1, 0.75], color: 0xd44726 })
      p.add('pole', [s * 9, 2.42, z], { size: [0.08, 0.61, 0.08], color: gilt })
    }
  }
  for (let j = 0; j < 3; j++) {
    const w = 38 - j * 9,
      y = j * 9,
      z = 32 + j * 2
    p.box([0, y + 4.5, z], [w, 9, w * 0.52], red)
    for (let i = -4; i <= 4; i++) {
      const x = i * w * 0.11
      p.box([x, y + 4.3, z - w * 0.26], [w * 0.078, 5, 0.36], ink)
      p.add('pole', [x, y + 4, z - w * 0.26 - 1], { size: [0.38, 8, 0.38], color: gilt })
    }
    for (let k = 0; k < 8; k++)
      p.box(
        [0, y + 8 + k * 0.49, z],
        [w + 6 - k * 1.6, 0.68, w * 0.52 + 5 - k * 1.23],
        k ? jade : gilt,
      )
  }
  p.block([0, 32], [19.5, 11.6])
}
