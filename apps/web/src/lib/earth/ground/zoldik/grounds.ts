import { type SetPiece, hash, tree, wood, cream, iron, glass, tau } from '../exam/kit'
import { coach, kukuru } from './landscape'
import { testingGate } from './gate'

function cabin(p: SetPiece) {
  const x = 12,
    z = 17
  p.block([x, z], [4.8, 3.8])
  p.box([x, 1.98, z], [9, 4, 7], 0xd2c6a9)
  for (let j = 0; j < 12; j++) p.box([x, 4 + j * 0.18, z], [9 - j * 0.73, 0.19, 7], 0xb8a17b)
  for (const i of [-1, 1]) {
    p.add('box', [x + i * 2.39, 4.98, z], {
      size: [5.6, 0.33, 8.35],
      color: 0x526159,
      rotation: [0, 0, -i * 0.45],
    })
    p.box([x + i * 2.72, 2.1, z - 3.57], [2.28, 1.83, 0.17], wood)
    p.box([x + i * 2.72, 2.1, z - 3.68], [2, 1.56, 0.11], glass)
    for (const k of [-1, 0, 1])
      p.box([x + i * 2.72 + k * 0.65, 2.1, z - 3.75], [0.071, 1.56, 0.09], cream)
    p.box([x + i * 2.72, 2.1, z - 3.77], [2, 0.09, 0.08], cream)
    p.box([x + i * 4.44, 2, z - 3.51], [0.22, 4, 0.21], wood)
  }
  p.box([x, 1.51, z - 3.58], [1.84, 3.02, 0.21], wood)
  p.box([x, 2.15, z - 3.72], [1.27, 1.02, 0.13], glass)
  p.add('round', [x - 0.65, 1.21, z - 3.74], { size: [0.105, 0.105, 0.1], color: 0xddba59 })
  p.box([x + 2.6, 5.51, z + 1], [0.91, 2.5, 0.87], 0x977260)
  for (const k of [-1, 1]) {
    p.box([x + k * 1.35, 1.63, z - 5.22], [0.17, 3.26, 0.17], wood)
    p.add('pole', [x + k * 1.3, 1.05, z - 7.5], {
      size: [0.57, 0.58, 0.57],
      color: iron,
      rotation: [0, 0, Math.PI / 2],
    })
  }
  p.beam([x - 1.94, 1.05, z - 7.5], [x + 1.94, 1.05, z - 7.5], { radius: 0.082, color: iron })
  p.box([x, 0.62, z - 7.45], [1, 1.24, 2.2], wood)
  p.block([x, z - 7.5], [1.94, 1.22])
  p.add('box', [x, 3.4, z - 4.47], {
    size: [3.29, 0.21, 2.13],
    color: 0x4c5f58,
    rotation: [0.2, 0, 0],
  })
}
function arch(p: SetPiece, x: number, y: number) {
  const z = 80.7
  p.add('pole', [x, y + 1, z], {
    size: [0.9, 0.18, 0.9],
    color: iron,
    rotation: [Math.PI / 2, 0, 0],
  })
  p.box([x, y, z], [1.8, 2, 0.19], iron)
  p.box([x, y, z - 0.13], [1.51, 1.86, 0.09], glass)
  for (const k of [-1, 0, 1]) p.box([x + k * 0.51, y + 0.22, z - 0.2], [0.076, 2.21, 0.09], cream)
  for (const k of [-1, 1]) p.box([x, y + k * 0.51, z - 0.22], [1.72, 0.085, 0.12], cream)
  p.box([x, y - 1.04, z - 0.12], [2.1, 0.19, 0.4], cream)
}
function quarters(p: SetPiece) {
  p.block([0, 89], [16.3, 8.4])
  p.box([0, 5, 89], [32, 10, 16], 0xe8dbc3)
  for (const y of [0.5, 5.12, 9.81]) p.box([0, y, 89], [32.6, 0.34, 16.48], 0xb8a993)
  for (const s of [-1, 1]) {
    p.add('box', [0, 11.98, 89 + s * 4.25], {
      size: [33, 0.43, 9.69],
      color: 0x455366,
      rotation: [s * 0.47, 0, 0],
    })
    for (let k = 0; k < 8; k++)
      p.box([s * 15.9, 10.26 + k * 0.53, 89], [0.28, 0.54, 16 - k * 2], 0xe8dbc3)
    for (const i of [5.4, 9.25, 13.1]) for (const y of [2.28, 6.98]) arch(p, s * i, y)
    p.box([s * 9, 11.1, 82], [2.81, 2.5, 1.8], cream)
    p.add('pole', [s * 9, 12.42, 82], {
      size: [1.56, 2, 1.56],
      color: 0x455366,
      rotation: [Math.PI / 2, 0, 0],
    })
    arch(p, s * 9, 11.08)
    p.add('box', [s * 2.36, 12, 79.7], {
      size: [5.89, 0.32, 5.81],
      color: iron,
      rotation: [0, 0, -s * 0.55],
    })
    p.box([s * 3.86, 2.32, 75.89], [0.52, 4.64, 0.52], cream)
  }
  p.box([0, 5.38, 80.39], [8.29, 10.76, 3.2], cream)
  for (let j = 0; j < 12; j++) p.box([0, 10.8 + j * 0.21, 80], [8.33 - j * 0.67, 0.23, 3.5], cream)
  p.box([0, 4.63, 77.13], [9.4, 0.51, 5.21], 0x67696a)
  p.box([0, 1.95, 78.71], [3.9, 3.9, 0.37], wood)
  p.block([0, 80], [4.27, 1.82])
  for (let j = -2; j <= 2; j++) p.box([j * 1.39, 7.44, 78.71], [1.16, 4.32, 0.19], glass)
  for (const i of [-1, 1]) {
    p.box([i * 1.83, 2, 78.37], [0.22, 4, 0.24], iron)
    p.add('round', [i * 2.81, 2.96, 78.31], { size: [0.29, 0.5, 0.33], color: 0xffda76 })
  }
  fence(p)
}
function fence(p: SetPiece) {
  for (const s of [-1, 1]) {
    for (let j = 0; j < 43; j++) {
      const x = s * (4 + j * 0.47)
      p.add('pole', [x, 1.45, 69], { size: [0.067, 2.9, 0.067], color: iron })
      p.add('cone', [x, 3, 69], { size: [0.125, 0.38, 0.125], color: iron })
    }
    for (const h of [0.73, 2.45]) p.box([s * 14, h, 69], [20, 0.12, 0.15], iron)
    p.box([s * 14, 0.34, 69], [20, 0.68, 0.67], 0xb8b3a5)
    p.box([s * 4, 1.86, 69], [1.2, 3.72, 1.2], cream)
    p.box([s * 4, 3.81, 69], [1.55, 0.29, 1.55], iron)
    p.block([s * 14, 69], [10.84, 0.85])
  }
}
function woodland(p: SetPiece) {
  for (let j = 0; j < 900; j++) {
    const x = hash(j, 3) * 111 - 55,
      z = hash(j, 81) * 160 - 52
    if (reserved(x, z)) continue
    const h = 7 + hash(j, 71) * 14
    tree(p, [x, 0, z], h)
    p.add('leaf', [x, 0.36, z], { size: [1.76, 1.23, 1.87], color: j % 2 ? 0x3e693c : 0x335939 })
  }
  shrubs(p)
}
function reserved(x: number, z: number) {
  return (
    Math.abs(x) < 8 ||
    Math.abs(z) < 5 ||
    (z < 0 && Math.abs(x) < 24) ||
    (z > 56 && Math.abs(x) < 24) ||
    (z < 24 && z > 4 && x > 0 && x < 20)
  )
}
function shrubs(p: SetPiece) {
  for (let j = 0; j < 240; j++) {
    const s = j % 2 ? 1 : -1,
      z = hash(j, 22) * 141 - 48,
      x = s * (4.4 + hash(j, 43) * 3.2)
    if ((z > 6 && z < 20 && s === 1) || z > 57 || z < 0) continue
    p.add('leaf', [x, 0.26, z], { size: [0.74, 0.56, 0.81], color: 0x6a8a45 })
  }
  for (let j = 0; j < 72; j++) {
    const a = (j * tau) / 72
    if (Math.abs(Math.sin(a)) < 0.32) continue
    p.add('leaf', [16 * Math.sin(a), 1.25, 65 + 5 * Math.cos(a)], {
      size: [1.12, 1.81, 1.35],
      color: 0x3c663c,
    })
  }
}
export function grounds(p: SetPiece) {
  p.base(0x77934e, 0, 234)
  p.mist = 219
  p.limit = (x, z) => Math.abs(x) < 49 && z > -52 && z < 104
  p.box([0, 0.01, 11], [8, 0.02, 134], 0xd9c298)
  p.box([0, 0.011, -27], [19, 0.023, 51], 0xddcba5)
  p.box([9, 0.013, 6.8], [14, 0.032, 5], 0xd9c298)
  p.box([0, 0.018, 75], [35, 0.035, 11], 0xd1c4ac)
  for (const s of [-1, 1])
    for (let i = 0; i < 18; i++) {
      const x = s * (13.5 + hash(i, 3) * 5),
        z = -6 - i * 2.7
      tree(p, [x, 0, z], 5 + hash(i, 9) * 5)
      p.add('leaf', [x, 0.62, z], { size: [2, 1.54, 2.4], color: 0x3f703d })
    }
  coach(p, -6.8, -19)
  woodland(p)
  cabin(p)
  quarters(p)
  kukuru(p, 214)
  return testingGate(p)
}
