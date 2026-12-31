import { type SetPiece, hash, tree, wood, tau, iron, cream } from '../exam/kit'
function islands(p: SetPiece) {
  p.base(0x298ba4, -0.49, 540)
  for (let i = 0; i < 440; i++)
    p.add('leaf', [hash(i, 6) * 200 - 100, -0.48, hash(i, 9) * 150 - 25], {
      size: [1.4, 0.06, 0.12],
      color: 0x8fd8d9,
    })
  for (let j = 0; j < 15; j++) {
    const x = ((j % 5) - 2) * 32 + hash(j, 3) * 10 - 5,
      z = 28 + Math.floor(j / 5) * 31 + hash(j, 6) * 11
    p.add('leaf', [x, -0.6, z], { size: [15, 2, 12], color: 0xf1d697 })
    for (let i = 0; i < 23; i++) {
      const a = i * 2.4,
        r = hash(i, j) * 10
      p.add('round', [x + Math.sin(a) * r, 0, z + Math.cos(a) * r * 0.7], {
        size: [4, 2 + hash(i, 11) * (15 - r), 4],
        color: i % 2 ? 0x387454 : 0x659656,
      })
    }
  }
}
export function balsa(p: SetPiece) {
  islands(p)
  p.box([0, -0.55, -25], [110, 1.1, 45], 0xe8c791)
  p.limit = (x, z) => Math.abs(x) < 39 && z > -43 && (z < -2.85 || (Math.abs(x) < 1.76 && z < 11.8))
  for (let i = -8; i < 30; i++) p.box([0, 0.036, i * 0.4], [4, 0.1, 0.378], wood)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      p.add('pole', [s * 1.96, 0.15, j * 2.5 - 1], { size: [0.12, 1.4, 0.12], color: wood })
    for (let i = 0; i < 16; i++) {
      const x = s * (4 + i * 2.7),
        z = -6 - hash(i, s) * 9
      p.beam([x, 0, z], [x + s, 7, z], { radius: 0.25, color: wood })
      p.block([x, z], [0.55, 0.55])
      for (let a = 0; a < 8; a++)
        p.add(
          'leaf',
          [x + s + Math.sin((a * tau) / 8) * 1.6, 7, z + Math.cos((a * tau) / 8) * 1.6],
          {
            size: [0.67, 0.24, 2.36],
            color: a % 2 ? 0x328451 : 0x739c46,
            rotation: [0, (a * tau) / 8, 0],
          },
        )
    }
  }
}
export function bilgai(p: SetPiece) {
  p.base(0xd69e58, 0, 400)
  p.sky = 0xffcf9a
  p.limit = (x, z) => Math.abs(x) < 6 && Math.abs(z) < 43
  for (const s of [-1, 1])
    for (let j = 0; j < 78; j++) {
      const z = hash(j, s) * 170 - 69,
        x = s * (24 + hash(s, j) * 80)
      p.add('leaf', [x, -1, z], {
        size: [17, 4 + hash(j, 2) * 16, 22],
        color: j % 2 ? 0xeabc76 : 0xc98646,
      })
    }
  for (let i = 0; i < 260; i++) {
    const z = hash(i, 17) * 86 - 43,
      x = hash(i, 91) * 18 - 9
    p.add('round', [x, 0, z], { size: [0.06 + hash(i, 19) * 0.28, 0.07, 0.11], color: 0x995836 })
  }
  for (const x of [-4, 4]) {
    p.beam([x, 0, 3], [x, 3, 3], { radius: 0.14, color: wood })
    p.block([x, 3], [0.35, 0.35])
  }
  p.box([0, 2.73, 3], [8.65, 1.22, 0.22], wood)
  p.sign([0, 2.77, 2.86], '←  QUANT     •     SETL  →', {
    width: 6.3,
    bg: '#74452c',
    fg: '#fce2a4',
  })
}
export function miera(p: SetPiece) {
  p.base(0x72925a)
  p.limit = (x, z) => Math.abs(x) < 5.5 && Math.abs(z) < 42
  p.box([0, 0.02, 0], [6, 0.05, 120], 0xbb986e)
  for (const s of [-1, 1]) {
    for (let j = 0; j < 30; j++) {
      const z = hash(j, s) * 113 - 50,
        x = s * (23 + hash(j, 9) * 39),
        h = 19 + hash(j, 31) * 34
      p.add('cone', [x, h * 0.42, z], { size: [16, h, 18], color: j % 2 ? 0x506e62 : 0x75837b })
      p.add('cone', [x, h * 0.84, z], { size: [4.12, h * 0.19, 4.72], color: 0xe2e1cf })
    }
    for (let j = -10; j <= 10; j++)
      tree(p, [s * (9 + hash(j, s) * 5), 0, j * 4], 4 + hash(j, 33) * 4)
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 90; j++) {
      const z = hash(j, s) * 80 - 40
      p.add('round', [s * (3.45 + hash(s, j) * 2.1), 0, z], {
        size: [0.57, 0.12 + hash(j, 8) * 0.46, 0.54],
        color: j % 2 ? 0x85916c : 0x898577,
      })
    }
  p.add('cone', [0, 16, 67], { size: [30, 42, 19], color: 0x738a81 })
  p.add('cone', [0, 33, 67], { size: [8, 9, 5], color: 0xeee9db })
}
export function roto(p: SetPiece) {
  p.base(0x337481, -11, 330)
  p.limit = (x, z) => Math.abs(x) < 2.57 && Math.abs(z) < 37
  for (let j = -80; j <= 80; j++) p.box([0, -0.13, j * 0.47], [5.6, 0.27, 0.45], wood)
  for (const s of [-1, 1]) {
    for (let j = -10; j <= 10; j++) {
      const z = j * 4
      p.beam([s * 2.7, -0.5, z], [s * 2.7, 1.3, z], { radius: 0.11, color: iron })
      p.beam([s * 2.7, 1.21, z], [s * 2.7, 1.21, z + 4], { radius: 0.07, color: cream })
      p.add('round', [s * (21 + hash(j, 2) * 7), -5, z], {
        size: [13, 13 + hash(j, s) * 20, 9],
        color: j % 2 ? 0x956346 : 0xb28c65,
      })
    }
    for (const z of [-19, 19]) {
      p.box([s * 2.93, 0, z], [0.58, 23, 0.7], iron)
      for (let i = -4; i <= 4; i++)
        p.beam([s * 2.9, 11, z], [s * 2.8, 0, z + 4 * i], { radius: 0.055, color: iron })
    }
  }
  for (const z of [-19, 19]) p.box([0, 10, z], [6.5, 0.55, 0.7], redOxide)
}
const redOxide = 0x863e2c
