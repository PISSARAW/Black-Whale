import { Mesh, MeshLambertMaterial, PlaneGeometry } from 'three'
import { type SetPiece, hash, iron, cream, wood, glass, tiles, tau } from '../exam/kit'

function room(p: SetPiece, wall: number, floor: number) {
  p.indoor = true
  tiles(p, [8, 12], floor)
  p.limit = (x, z) => Math.abs(x) < 7.46 && Math.abs(z) < 11.48
  for (const s of [-1, 1]) {
    p.box([s * 8, 2.7, 0], [0.44, 5.4, 24], wall)
    p.box([0, 2.7, s * 12], [16, 5.4, 0.44], wall)
    p.box([s * 7.72, 0.29, 0], [0.2, 0.58, 24], wood)
  }
  // A downward-facing ceiling leaves the room open in aerial view.
  const ceiling = new Mesh(new PlaneGeometry(16, 24), new MeshLambertMaterial({ color: wall }))
  ceiling.rotation.x = Math.PI / 2
  ceiling.position.y = 5.37
  p.root.add(ceiling)
}
export function aguilor(p: SetPiece) {
  room(p, 0xf4d9c6, 0xc89b78)
  for (const s of [-1, 1])
    for (let j = -2; j <= 2; j++) {
      const z = j * 4.5,
        x = s * 4.7
      p.box([s * 7.72, 2.65, z], [0.2, 3.54, 4.14], wood)
      p.box([s * 7.59, 2.65, z], [0.12, 3.26, 3.89], 0xa8d7dc)
      for (const a of [-1, 1]) {
        p.box([s * 7.47, 2.67, z + a * 1.72], [0.28, 3.45, 0.61], 0xb45767)
        p.box([x, 0.49, z + a * 1.11], [3.38, 0.84, 0.84], 0xaa4a5b)
        p.box([x, 1.05, z + a * 1.5], [3.42, 1.64, 0.24], 0x773749)
        p.box([x, 1.6, z + a * 1.5], [3.48, 0.09, 0.29], 0xd4a15b)
        p.add('pole', [x + a * 0.58, 1.1, z], [0.28, 0.058, 0.28], cream)
        p.add('pole', [x + a * 0.58, 1.22, z], [0.138, 0.2, 0.138], 0xfcf2da)
        p.add('pole', [x + a * 0.58, 1.324, z], [0.12, 0.01, 0.12], wood)
      }
      p.box([x, 1, z], [2.65, 0.14, 1.16], wood)
      p.box([x, 0.47, z], [0.39, 0.94, 0.45], iron)
      p.block(x, z, 1.97, 1.92)
      p.beam([x, 5.4, z], [x, 3.55, z], 0.034, wood)
      p.add('cone', [x, 3.47, z], [0.6, 0.56, 0.6], 0x9e5266)
      p.add('round', [x, 3.22, z], [0.21, 0.21, 0.21], 0xffedb5)
    }
  p.box([0, 0.7, 8], [6.76, 1.4, 1.5], wood)
  p.block(0, 8, 3.62, 0.99)
  p.box([0, 1.45, 8], [7, 0.13, 1.66], cream)
  p.sign([0, 3.38, 11.67], 'AGUILOR', 6.9, '#7a3549', '#ffe0ac')
  for (let j = -2; j <= 2; j++) {
    p.add('pole', [j, 1.71, 7.77], [0.35, 0.39, 0.35], j % 2 ? 0xbf8374 : cream)
    p.add('round', [j, 1.98, 7.77], [0.113, 0.12, 0.11], 0xb63546)
  }
}
export function clinic(p: SetPiece) {
  room(p, 0x829181, 0x6a716c)
  for (let i = 0; i < 185; i++) {
    const y = hash(i, 21) * 5,
      z = hash(i, 31) * 23 - 11.5
    p.add(
      'leaf',
      [i % 2 ? 7.74 : -7.74, y, z],
      [0.07, 0.12 + hash(i, 33) * 0.46, 0.24],
      i % 3 ? 0x646859 : 0x85573c,
    )
  }
  for (const s of [-1, 1]) {
    for (const y of [4, 4.4, 4.8]) p.beam([s * 7.47, y, -12], [s * 7.47, y, 12], 0.12, 0x694d3e)
    for (let j = -1; j <= 1; j++) {
      const z = j * 6,
        x = s * 4.1
      p.box([x, 0.76, z], [2.46, 0.22, 4.24], iron)
      p.box([x, 0.99, z], [2.34, 0.28, 4.1], 0xd4cfad)
      p.box([x, 1.2, z + 1.39], [1.84, 0.2, 0.86], cream)
      p.box([x, 1.15, z - 0.58], [2.4, 0.12, 2.62], 0x628286)
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          p.add('pole', [x + a * 1.11, 0.75, z + b * 2], [0.055, 1.5, 0.055], iron)
      p.block(x, z, 1.46, 2.39)
      p.beam([x - s * 1.46, 0, z + 1.4], [x - s * 1.46, 2.9, z + 1.4], 0.033, iron)
      p.box([x - s * 1.46, 2.64, z + 1.4], [0.29, 0.47, 0.14], 0xc2d6c5)
      p.box([s * 2, 5.27, z], [0.68, 0.16, 3.6], 0xf3ffd8)
    }
  }
  p.box([0, 1.57, 11.65], [3.3, 3.14, 0.22], 0x344946)
  p.box([0, 2.23, 11.51], [2.6, 0.76, 0.07], glass)
  for (const a of [0, tau / 4]) p.box([0, 4.09, 11.62], [0.43, 1.54, 0.1], 0xa4282c, [0, 0, a])
}
export function lake(p: SetPiece) {
  p.indoor = true
  p.mist = 69
  p.base(0x144559, -0.6, 180)
  p.limit = (x, z) => Math.abs(x) < 10 && z > -26 && z < -2 + Math.cos(x * 0.37) * 1.3
  for (let j = -16; j <= 16; j++) {
    const x = j * 0.69,
      z = -2 + Math.cos(x * 0.37) * 1.3
    p.box([x, -1, z - 14], [0.72, 2, 28], 0x4a5357)
    p.add('round', [x, -0.45, z], [0.76, 0.53, 0.68], 0x516063)
  }
  for (let i = 0; i < 110; i++) {
    const a = i * 2.4,
      r = 34 + hash(i, 44) * 10,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r + 6
    p.add('round', [x, 8, z], [9, 17 + hash(i, 32) * 7, 8], i % 2 ? 0x33444d : 0x243442)
    p.add('cone', [x * 0.67, 18, z * 0.67], [3, 7 + hash(i, 5) * 14, 3], 0x394954, [Math.PI, 0, 0])
  }
  p.box([0, 23, 0], [115, 5, 120], 0x24323b)
  waterfall(p)
}
function waterfall(p: SetPiece) {
  for (let i = 0; i < 370; i++)
    p.add(
      'leaf',
      [hash(i, 3) * 52 - 26, -0.58, hash(i, 6) * 29],
      [0.2 + hash(i, 7) * 1.1, 0.03, 0.08],
      i % 2 ? 0x327088 : 0x429397,
    )
  for (let i = 0; i < 70; i++) {
    const x = hash(i, 9) * 21 - 10.5
    p.add(
      'round',
      [x, -0.43, -2 + Math.cos(x * 0.37) * 1.3],
      [0.59, 0.52, 0.66],
      i % 2 ? 0x526265 : 0x3e4c54,
    )
    p.add(
      'leaf',
      [8 + hash(i, 5) * 5, 0, 22 + hash(i, 7) * 2],
      [0.74, hash(i, 25) * 0.91, 0.6],
      0x8dbbc1,
    )
  }
  for (let j = 0; j < 20; j++)
    p.beam([8 + j * 0.22, 16, 24], [7 + j * 0.22, 0, 23], 0.18, j % 2 ? 0x6ca6ae : 0x538998)
  for (const s of [-1, 1])
    for (let j = 0; j < 13; j++)
      p.add(
        'round',
        [s * (14 + hash(j, s) * 4), 1, j * 2.2 - 15],
        [4, 3 + hash(j, 3) * 6, 4],
        0x374957,
      )
}
