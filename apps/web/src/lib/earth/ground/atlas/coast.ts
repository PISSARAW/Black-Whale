import {
  type SetPiece,
  hash,
  tree,
  wood,
  iron,
  cream,
  red,
  glass,
  tau,
  hills,
  grove,
} from '../exam/kit'
export function raoul(p: SetPiece) {
  p.base(0x747a52)
  p.limit = (x, z) => Math.abs(x) < 7 && Math.abs(z) < 27
  for (let i = 0; i < 24; i++) {
    const a = i * 2.4,
      h = 26 + hash(i, 6) * 47
    p.add('round', [Math.sin(a) * 67, 0, Math.cos(a) * 67], {
      size: [29, h, 22],
      color: i % 2 ? 0x67696b : 0x495950,
    })
  }
  grove(p, (x, z) => Math.abs(x) < 7 && z < 37, 340)
  for (let j = -10; j <= 10; j++) {
    const x = j * 2
    p.add('round', [x, 0, 32 + hash(j, 8) * 3], {
      size: [6, 8 + hash(j, 6) * 12, 5],
      color: 0x666456,
    })
  }
  for (let i = 0; i < 5; i++)
    p.add('round', [Math.sin(i) * 1.3, 0.03, i * 2], { size: [0.38, 0.06, 0.54], color: 0x403325 })
}
function shore(p: SetPiece) {
  p.base(0x297589, -0.57, 526)
  for (let i = 0; i < 600; i++)
    p.add('leaf', [hash(i, 8) * 140 - 70, -0.55, hash(i, 6) * 135 - 65], {
      size: [1.4, 0.048, 0.17],
      color: 0x65b4b2,
    })
  for (let i = -24; i <= 24; i++) {
    const a = i * 0.089,
      x = Math.sin(a) * 44,
      z = 17 - Math.cos(a) * 44
    p.add('round', [x, -1.56, z], { size: [8, 2.22, 8], color: 0xd4b782 })
    p.add('round', [x, -1.24, z - 5], { size: [6, 2.8 + hash(i, 8) * 4, 5], color: 0x748855 })
    if (i % 2 === 0) tree(p, [x, 1.2, z - 3], 8)
  }
}
export function wrecks(p: SetPiece) {
  shore(p)
  p.limit = (x, z) => Math.abs(x) < 2.21 && z > -17 && z < 3.6
  for (let j = -34; j < 8; j++) p.box([0, -0.1, j * 0.5], [5, 0.2, 0.48], wood)
  for (const s of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const x = s * (6 + hash(j, s) * 19),
        z = j * 8 - 8,
        a = s * hash(j, 2) * 0.67
      p.add('box', [x, -0.24, z], { size: [8, 3.7, 4.7], color: 0x73473a, rotation: [0, 0, a] })
      p.beam([x, 0, z], [x + 5 * a, 7, z], { radius: 0.22, color: wood })
      p.add('box', [x + 3 * a, 5, z], { size: [5, 0.21, 0.22], color: wood, rotation: [0, 0, a] })
    }
  bridge(p, 21)
}
function bridge(p: SetPiece, z: number) {
  p.box([0, 1.61, z], [16, 5, 7], 0x495965)
  p.box([0, 6.26, z], [11, 4.3, 6], 0x78838b)
  p.box([0, 8.41, z], [12, 0.54, 7], iron)
  for (let j = -4; j <= 4; j++) p.box([j * 1.18, 7.1, z - 3.1], [1.04, 1.17, 0.16], glass)
  p.beam([0, 8, z], [0, 16, z], { radius: 0.19, color: iron })
  p.box([1.51, 15, z], [3, 1.4, 0.11], red)
  p.sign([0, 3, z - 3.6], 'HOTEL', { width: 6, bg: '#343c46', fg: '#f7e6bd' })
}
export function battleship(p: SetPiece) {
  shore(p)
  p.limit = (x, z) => Math.abs(x) < 7.4 && z > -30 && z < 9
  p.box([0, -1.5, -4], [16, 3, 55], 0x556374)
  for (let j = -15; j <= 15; j++) p.box([j * 0.5, 0.01, -4], [0.47, 0.07, 54], 0x9d8164)
  bridge(p, 13)
  for (const s of [-1, 1]) {
    for (let i = -10; i < 4; i++) p.box([s * 7.7, 0.73, i * 3], [0.13, 1.46, 0.13], iron)
    p.beam([s * 7.7, 1.34, -30], [s * 7.7, 1.34, 10], { radius: 0.06, color: cream })
    p.add('pole', [s * 4, 1.28, 1], { size: [2.24, 2.56, 2.24], color: iron })
    p.block([s * 4, 1], [2.6, 2.6])
    for (const u of [-0.56, 0.56])
      p.beam([s * 4 + u, 1.8, 1], [s * 4 + u, 3.26, -7], { radius: 0.35, color: 0x48535e })
  }
}
export function midonite(p: SetPiece) {
  hills(p)
  p.base(0x799456)
  grove(p, (x) => Math.abs(x) < 14, 290)
  p.limit = (x, z) => Math.abs(x) < 8 && Math.abs(z) < 34
  for (let i = -10; i < 11; i++)
    p.add('leaf', [Math.sin(i * 0.24) * 2, 0, i * 4], { size: [4, 0.1, 5], color: 0xc8a16c })
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8,
      x = Math.sin(a) * 14,
      z = Math.cos(a) * 14 + 22
    p.box([x, 2.6, z], [7, 5.2, 6], cream)
    p.add('cone', [x, 7, z], { size: [5.6, 4.8, 5.6], color: red })
    p.box([x, 1.44, z - 3.1], [1.78, 2.88, 0.22], wood)
    p.block([x, z], [3.9, 3.5])
  }
  p.box([4, 2, 0], [0.31, 4, 0.31], wood)
  p.block([4, 0], [0.5, 0.5])
  p.sign([4, 3.5, -0.2], 'WOLLOW  →', { width: 5, bg: '#533b2a', fg: '#fbdead' })
}
