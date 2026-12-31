import { type SetPiece, hash, grove, lawn, cream, tau } from '../exam/kit'
import { ridge, water } from '../expedition/water'
const bark = 0x5e4934
function emergent(p: SetPiece, x: number, z: number) {
  const h = 32 + hash(x, z) * 24
  p.add('pole', [x, h / 2, z], { size: [2.46, h, 2.46], color: bark })
  for (let j = 0; j < 7; j++) {
    const a = (j * tau) / 7,
      u = Math.sin(a),
      v = Math.cos(a)
    p.beam([x + u * 2.35, 0, z + v * 2.35], [x + u * 2.27, h, z + v * 2.27], {
      radius: 0.31,
      color: 0x765c3b,
    })
    p.beam([x, h * 0.59, z], [x + u * 8, h - 4, z + v * 8], { radius: 1.25, color: bark, tip: 0 })
    p.add('leaf', [x + u * 7, h + hash(x, j) * 6, z + v * 7], {
      size: [9, 6, 9],
      color: j % 2 ? 0x387358 : 0x507e45,
      rotation: [0, j, 0],
    })
    p.beam([x + u * 6, h - 2, z + v * 6], [x + u * 5, h - 10 - hash(j, z) * 9, z + v * 6], {
      radius: 0.085,
      color: 0x50622c,
    })
  }
}
function line(z: number) {
  return 21 + 5.4 * (z / 36) ** 2
}
export function wood(p: SetPiece) {
  p.mist = 177
  p.base(0x356054)
  p.floor = (_, z) => line(z)
  p.limit = (x, z) => Math.abs(x) < 1.76 && Math.abs(z) < 36
  for (const s of [-1, 1]) {
    p.box([0, line(36) - 0.36, s * 38], [10, 0.72, 4], bark)
    for (const side of [-1, 1]) {
      emergent(p, side * 4.8, s * 38)
      p.beam([side * 1.94, line(36) + 1.34, s * 36], [side * 4.8, 31, s * 38], {
        radius: 0.14,
        color: 0xd4b680,
      })
    }
    for (let j = -4; j <= 4; j++) emergent(p, s * (9 + hash(j, s) * 9), j * 13)
    for (let i = 0; i < 42; i++) emergent(p, s * (22 + hash(i, s) * 62), hash(s, i) * 150 - 75)
    for (let i = -6; i <= 6; i++) {
      const z = i * 6,
        x = s * 1.94,
        y = line(z)
      p.beam([x, y - 0.25, z], [x, y + 1.36, z], { radius: 0.086, color: 0xb9975c })
      if (i === 6) continue
      for (const h of [-0.21, 1.34])
        p.beam([x, y + h, z], [x, line(z + 6) + h, z + 6], { radius: 0.081, color: 0xd4b680 })
    }
  }
  bridgeDeck(p)
}
function bridgeDeck(p: SetPiece) {
  for (let i = -90; i <= 90; i++) {
    const z = i * 0.4
    p.add('box', [0, line(z) - 0.094, z], {
      size: [4.2, 0.19, 0.376],
      color: i % 3 ? 0x93603c : 0xb3824e,
      rotation: [-Math.atan(z / 120), 0, 0],
    })
  }
  for (let i = 0; i < 450; i++) {
    const x = hash(i, 8) * 98 - 49,
      z = hash(i, 6) * 110 - 55
    p.add('leaf', [x, 9 + hash(i, 2) * 5, z], {
      size: [5, 4, 5],
      color: i % 2 ? 0x55914d : 0x6a9c49,
    })
  }
}
function rib(p: SetPiece, side: number, j: number) {
  const z = j * 4,
    r = 10 - 0.22 * j * j
  for (let k = 0; k < (hash(side, j) > 0.82 ? 6 : 8); k++) {
    const a = k * 0.26,
      b = a + 0.26
    p.beam(
      [side * r * Math.cos(a - 0.52), r * (Math.sin(a - 0.52) + 0.45), z + k * 0.18],
      [side * r * Math.cos(b - 0.52), r * (Math.sin(b - 0.52) + 0.45), z + (k + 1) * 0.18],
      { radius: 0.89 - 0.082 * k, color: 0xd1bb93 },
    )
  }
  p.block([side * r * 0.89, z], [1.27, 1.09])
}
function fan(p: SetPiece, x: number, z: number) {
  const h = 2 + hash(x, z) * 7
  p.add('pole', [x, h / 2, z], { size: [0.12, h, 0.12], color: 0x526a34 })
  for (let i = 0; i < 9; i++) {
    const a = (i * tau) / 9
    p.add('leaf', [x + Math.sin(a) * 1.24, h, z + Math.cos(a) * 1.24], {
      size: [0.79, 0.31, 1.77],
      color: i % 2 ? 0xcc6246 : 0xec9741,
      rotation: [0.42, a, 0],
    })
  }
  p.add('round', [x, h + 0.29, z], { size: [0.84, 0.89, 0.84], color: cream })
  p.block([x, z], [0.43, 0.43])
}
export function wild(p: SetPiece) {
  p.base(0x729344)
  ridge(p, 141)
  p.mist = 229
  grove(p, (x, z) => Math.abs(x) < 29 && Math.abs(z) < 39)
  lawn(p, (x) => Math.abs(x) < 2.4)
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) rib(p, s, j)
    for (let i = 0; i < 40; i++) fan(p, s * (12 + hash(i, s) * 21), hash(s, i) * 65 - 32)
  }
  for (let i = 0; i < 140; i++)
    p.add('leaf', [hash(i, 8) * 32 - 16, 3 + hash(i, 7) * 17, hash(i, 4) * 38 - 19], {
      size: [0.078, 0.12, 0.074],
      color: 0xffda73,
    })
}
export function hellbell(p: SetPiece) {
  water(p, -0.16, true)
  p.mist = 134
  p.limit = (x, z) => Math.abs(z) < 39 && Math.abs(x) < 2.35
  grove(p, (x) => Math.abs(x) < 18)
  for (let i = -13; i <= 13; i++) {
    const z = i * 3
    p.add('pole', [0, -0.56, z], { size: [3.32, 1.12, 2.09], color: i % 2 ? 0x747343 : 0x61693f })
  }
  waterLilies(p)
}
function waterLilies(p: SetPiece) {
  for (let i = 0; i < 275; i++) {
    const z = hash(i, 7) * 83 - 41,
      x = (i % 2 ? 1 : -1) * (3.92 + hash(i, 3) * 18)
    p.add('pole', [x, -0.12, z], { size: [1.33, 0.09, 1.36], color: 0x487442 })
    if (i % 5 === 0) {
      for (let j = 0; j < 7; j++)
        p.add('leaf', [x + Math.sin(j * 0.9) * 0.39, 0.14, z + Math.cos(j * 0.9) * 0.39], {
          size: [0.29, 0.34, 0.57],
          color: 0xe9a1a1,
          rotation: [-0.62, j * 0.9, 0],
        })
      p.add('round', [x, 0.32, z], { size: [0.26, 0.36, 0.25], color: 0xfed569 })
    }
    if (i % 4 === 0)
      for (let k = -2; k <= 2; k++) {
        const y = 2 + hash(k, i)
        p.beam([x, -0.4, z], [x + k * 0.36, y, z], { radius: 0.046, color: 0x959b41 })
        p.add('leaf', [x + k * 0.36, y, z], {
          size: [0.13, 0.53, 0.14],
          color: 0xeccc69,
          rotation: [0, 0, -k * 0.21],
        })
      }
  }
  for (const s of [-1, 1])
    for (let j = -3; j <= 3; j++) {
      const x = s * (9 + hash(s, j) * 6),
        z = j * 11
      p.beam([x, -1, z], [x - s * 2, 15, z], { radius: 1.07, color: 0x4c4537, tip: 0 })
      for (let k = -3; k <= 3; k++)
        p.beam([x + s * k, 0, z + 2], [x, 4, z], { radius: 0.43, color: 0x544336, tip: 0 })
      p.beam([x - s, 7, z], [x - s * 8, 12, z + 3], { radius: 0.48, color: 0x53432f, tip: 0 })
    }
}
