import * as T from 'three'
import { type SetPiece, hash, iron, wood, tau, tiles, cream } from '../exam/kit'
import type { XYZ } from '../whale/shapes'
const blue = 0x2d3144,
  gold = 0xc39c60
function chamber(p: SetPiece, lit: boolean) {
  p.indoor = true
  p.limit = (x, z) => Math.abs(x) < 9.43 && Math.abs(z) < 9.43
  tiles(p, [10, 10], lit ? 0xe8c292 : 0x5e5e70)
  p.box([0, 8.35, 0], [21, 0.48, 21], lit ? 0xfff9e3 : blue)
  for (const i of [-1, 1]) {
    const c = lit ? 0x87c9e5 : 0x292635
    p.box([i * 10.16, 4, 0], [0.4, 8.3, 20], c)
    p.box([0, 4, i * 10.16], [20, 8.3, 0.4], c)
    for (const y of [0.23, 7.77]) {
      p.box([i * 9.81, y, 0], [0.35, 0.46, 20], lit ? cream : blue)
      p.box([0, y, i * 9.81], [20, 0.46, 0.35], lit ? cream : blue)
    }
    if (!lit) stonework(p, i)
  }
}
function stonework(p: SetPiece, s: number) {
  for (let j = 0; j < 10; j++)
    for (let k = 0; k < 13; k++) {
      const x = k * 1.72 - 10.32 + (j % 2) * 0.86,
        y = 0.4 + j * 0.8
      const c = [0x4d4a5b, 0x555665, 0x454451, 0x4f5261][Math.floor(hash(k, j) * 4)]!
      p.box([x, y, s * 9.94], [1.69, 0.776, 0.2], c)
      p.box([s * 9.94, y, x], [0.2, 0.776, 1.69], c)
    }
  for (const x of [-8, -4, 4, 8]) {
    p.box([x, 4, s * 9.64], [0.58, 8, 0.56], blue)
    p.box([s * 9.64, 4, x], [0.56, 8, 0.58], blue)
    p.box([x, 7.66, 0], [0.52, 0.68, 20], blue)
  }
}
function lanterns(p: SetPiece, tint: number) {
  for (const x of [-6, 6])
    for (const z of [-5, 6]) {
      p.beam([x, 8, z], [x, 4.76, z], { radius: 0.05, color: iron })
      for (const y of [3.7, 4.86])
        p.add('pole', [x, y, z], { size: [0.52, 0.17, 0.52], color: gold })
      p.add('pole', [x, 4.29, z], { size: [0.385, 1.09, 0.385], color: tint })
      const lamp = new T.PointLight(tint, 34, 11)
      lamp.position.set(x, 4.12, z)
      p.root.add(lamp)
    }
}
function chair(p: SetPiece, [x, z]: [number, number], w: number) {
  const fabric = 0x686487
  p.block([x, z], [w + 0.45, 1.64])
  p.box([x, 0.32, z], [2 * w, 0.52, 2.52], blue)
  p.add('round', [x, 0.83, z], { size: [w + 0.18, 0.59, 1.42], color: fabric })
  p.add('round', [x, 1.63, z + 0.99], { size: [w + 0.23, 1.56, 0.65], color: fabric })
  for (const i of [-1, 1]) {
    p.add('round', [x + i * w, 1.29, z], { size: [0.58, 0.85, 1.61], color: fabric })
    p.add('round', [x + i * w, 1.32, z - 1.42], { size: [0.25, 0.25, 0.13], color: gold })
  }
  for (let j = -2; j <= 2; j++)
    p.add('round', [x + j * w * 0.36, 1.96, z + 0.41], { size: [0.075, 0.075, 0.075], color: gold })
}
export function residence(p: SetPiece) {
  chamber(p, false)
  lanterns(p, 0xb4bdff)
  p.add('pole', [0, 0.036, 2], { size: [5.8, 0.051, 4.4], color: gold })
  p.add('pole', [0, 0.071, 2], { size: [5.6, 0.049, 4.2], color: 0x423052 })
  chair(p, [0, 4], 3.05)
  chair(p, [5, -1], 1.09)
  for (let j = 0; j < 44; j++) {
    const x = -7.42 + j * 0.344,
      h = 3 + hash(j, 17) * 3.76
    p.add('pole', [x, h / 2 + 0.63, 8.97], { size: [0.136, h, 0.136], color: 0x354158 })
    p.add('pole', [x, h + 0.62, 8.97], { size: [0.172, 0.11, 0.172], color: 0x8795ad })
  }
  for (const j of [1, 2.3, 6.7])
    p.beam([-8, j, 8.63], [8, j, 8.63], { radius: 0.13, color: 0x7d88a5 })
  p.box([0, 0.52, 0], [4.32, 0.19, 1.69], wood)
  for (const s of [-1, 1]) p.box([s * 1.81, 0.26, 0], [0.18, 0.52, 1.51], gold)
  p.block([0, 0], [2.36, 1.06])
  p.add('pole', [0, 0.69, 0], { size: [0.63, 0.085, 0.59], color: gold })
  p.add('round', [0, 0.98, 0], { size: [0.39, 0.33, 0.32], color: 0x796071 })
  for (const s of [-1, 1])
    p.add('pole', [s * 0.94, 0.75, 0], { size: [0.16, 0.27, 0.16], color: cream })
}
function chain(p: SetPiece, [x, z]: [number, number], length: number) {
  const links = new T.InstancedMesh(
    new T.TorusGeometry(0.144, 0.035, 6, 12),
    new T.MeshLambertMaterial({ color: 0x96939b }),
    length,
  )
  const link = new T.Object3D()
  link.scale.y = 1.48
  for (let i = 0; i < length; i++) {
    link.position.set(x, 8 - i * 0.33, z)
    link.rotation.y = i % 2 ? 1.22 : -0.29
    link.updateMatrix()
    links.setMatrixAt(i, link.matrix)
  }
  p.root.add(links)
  p.add('pole', [x, 7.83 - length * 0.33, z], { size: [0.24, 0.26, 0.24], color: iron })
}
export function cell(p: SetPiece) {
  chamber(p, false)
  lanterns(p, 0xff9556)
  p.box([0, 3.8, 9.78], [6.51, 6.83, 0.21], 0x8c583e)
  for (let i = -6; i <= 6; i++) {
    p.box([i * 0.51, 3.84, 9.56], [0.095, 6.74, 0.19], iron)
    p.box([0, 3.8 + i * 0.51, 9.52], [6.53, 0.1, 0.18], iron)
  }
  for (const s of [-1, 1]) {
    chain(p, [s * 1.59, 3.53], 17)
    chain(p, [s * 4.3, 5.63], 13)
    p.box([s * 4.63, 3.32, 3.6], [0.51, 6.65, 0.53], wood)
    p.block([s * 4.63, 3.6], [0.51, 0.51])
  }
  p.box([0, 6.53, 3.6], [10.23, 0.56, 0.58], wood)
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = i * 2.85 - 4
      p.box([s * 8.46, 0.63, z], [1.87, 1.26, 2.48], 0x4d352e)
      p.box([s * 8.46, 1.31, z], [2, 0.14, 2.59], iron)
      p.block([s * 8.46, z], [1.15, 1.47])
    }
}
function plush(p: SetPiece, [x, y, z]: XYZ, c: number) {
  const fur = c === 0xffffff ? 0x30303c : c
  p.add('round', [x, y + 0.56, z], { size: [0.57, 0.58, 0.48], color: c })
  p.add('round', [x, y + 1.24, z], { size: [0.68, 0.56, 0.56], color: c })
  for (const s of [-1, 1]) {
    p.add('round', [x + s * 0.43, y + 1.65, z], { size: [0.26, 0.24, 0.18], color: fur })
    p.add('round', [x + s * 0.23, y + 1.29, z - 0.508], {
      size: [0.082, 0.104, 0.063],
      color: 0x282534,
    })
    p.add('round', [x + s * 0.37, y + 0.24, z - 0.36], { size: [0.24, 0.24, 0.28], color: fur })
    p.add('round', [x + s * 0.55, y + 0.67, z], { size: [0.22, 0.34, 0.23], color: fur })
  }
  p.add('round', [x, y + 1.07, z - 0.53], { size: [0.22, 0.14, 0.12], color: cream })
  p.add('round', [x, y + 1.12, z - 0.63], { size: [0.087, 0.06, 0.044], color: 0x352731 })
}
function murals(p: SetPiece) {
  for (let i = 0; i < 19; i++) {
    const x = i - 9,
      y = 1.5 + hash(i, 8) * 1.28
    p.box([x, y / 2, 9.84], [0.079, y, 0.13], 0x679743)
    for (let j = 0; j < 6; j++) {
      const a = (tau * j) / 6
      p.add('round', [x + Math.sin(a) * 0.32, y + Math.cos(a) * 0.32, 9.79], {
        size: [0.23, 0.23, 0.09],
        color: i % 2 ? 0xff898d : 0xfdf4ce,
      })
    }
    p.add('round', [x, y, 9.67], { size: [0.21, 0.21, 0.076], color: 0xe9aa38 })
  }
  for (let i = 0; i < 17; i++) {
    const x = hash(i, 42) * 18 - 9,
      y = hash(i, 72) * 2 + 5.1
    p.add('round', [x, y, 9.93], { size: [1.66, 0.58, 0.21], color: 0xfff6ed })
    for (const s of [-1, 1])
      p.add('round', [s * 9.94, y, x], { size: [0.2, 0.68, 1.83], color: 0xfaf8f5 })
  }
}
export function isolation(p: SetPiece) {
  chamber(p, true)
  murals(p)
  for (let j = 0; j < 4; j++)
    p.add('pole', [0, 0.047 + j * 0.027, 2], {
      size: [6.72 - j * 0.69, 0.03, 5.7 - j * 0.6],
      color: [0xf89595, 0xffdf8f, 0x95c6b5, 0xf6bec2][j]!,
    })
  for (let i = 0; i < 11; i++)
    plush(
      p,
      [(i - 5) * 1.56, 0, 6.7 + Math.sin(i) * 0.45],
      [0xf9d277, 0xeeb0bd, 0xffffff, 0xb8a5da, 0xc68a63][i % 5]!,
    )
  for (const s of [-1, 1]) {
    plush(p, [s * 3.3, 0.14, 2.89], s < 0 ? 0xffffff : 0xd08b53)
    p.block([s * 3.3, 2.89], [0.83, 0.66])
    p.box([s * 7.68, 1.09, 0.38], [2.65, 2.18, 7.6], 0xead6ac)
    p.block([s * 7.68, 0.38], [1.51, 4])
    for (let k = 0; k < 4; k++)
      plush(p, [s * 7.68, 2.18, -2 + k * 1.61], k % 2 ? 0xf9cca7 : 0xcc95aa)
  }
  p.block([0, 6.7], [8.69, 1.25])
  for (let i = 0; i < 3; i++) {
    const z = -9.61 + i * 0.51
    for (const s of [-1, 1]) p.box([s * (2.84 - i * 0.31), 3, z], [0.64, 6, 0.45], iron)
    p.box([0, 5.9, z], [6.32 - i * 0.62, 0.64, 0.45], iron)
  }
  p.box([0, 3, -9.82], [5.5, 6, 0.21], 0x566776)
  p.box([3.81, 1.68, -9.67], [0.61, 0.91, 0.29], iron)
  p.box([3.81, 1.76, -9.48], [0.38, 0.33, 0.12], 0x66ccab)
  p.add('box', [3.42, 5.36, -9.33], {
    size: [0.69, 0.54, 1.23],
    color: cream,
    rotation: [0.38, 0, 0],
  })
  p.add('round', [3.42, 5.13, -8.78], { size: [0.22, 0.22, 0.21], color: iron })
}
