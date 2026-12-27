import { facade, marketSquare } from './marketSquare'
import { mount } from './mounts'
import * as T from 'three'
import { SetBuilder, wood, linen, ink, red, palette, windowFrame } from './scenery'
import { castGroup } from './crowd'
import { actor } from './cast'
export function square(p: T.Object3D) {
  marketSquare(p)
  castGroup(p, 2, [
    [0, -5.22, -1.61, 0.95],
    [1, 5.26, -6.32, -0.95],
    [2, 2.08, -1.2, -1.3],
    [3, 5.23, 3.05, -0.96],
    [4, -5.2, -6.29, 0.94],
    [5, -2.07, -0.04, -1.83],
    [6, -2.95, -0.29, -1.96],
    [7, -3.1, 3.73, -1.5],
    [8, -0.81, -7.75, 2.87],
    [9, 1.14, -4.75, 0.77],
    [10, 1.79, -4.69, -1.38],
    [11, -5.25, 3.01, 0.84],
  ])
  castGroup(p, 1, [
    [0, 3.04, -5.24, 2.1],
    [1, 3.64, -4.67, 2.53],
    [2, -1.98, -6.31, 0.84],
    [3, -1.34, -5.87, -1.9],
    [4, 0.28, -8.7, 0.32],
    [5, 0.94, -8.92, -0.42],
    [6, -2.64, -3.72, -0.16],
    [7, 2.98, 3.66, 1.46],
    [8, -0.34, -2.69, 0.63],
    [9, 3.15, -0.34, 2.1],
    [10, -3.18, -5.58, -1.62],
    [11, -0.93, 3.19, -0.84],
  ])
  actor(p, 0, -0.38, 1, 2.69)
  actor(p, 1, 0.55, 1.33, -2.68)
}
function aisle(p: T.Object3D, x: number, side: number) {
  const b = new SetBuilder()
  b.block(0x455b59, 0, 1.41, -0.43, 8.2, 2.82, 0.09)
  for (let j = 0; j <= 4; j++) b.block(ink, 2.03 * j - 4.06, 1.42, -0.393, 0.06, 2.84, 0.12)
  for (let j = 0; j < 5; j++) {
    const y = 0.18 + j * 0.562
    b.block(linen, 0, y, 0, 8.2, 0.068, 0.92)
    b.block(red, 0, y, 0.461, 8.2, 0.093, 0.027)
    for (let k = 0; k < 16; k++) {
      const u = (k - 7.5) * 0.503,
        c = palette[(k + j * 3 + (side + 1)) % 6]
      b.block(0xffedcc, u, y, 0.483, 0.18, 0.059, 0.012)
      if (j === 2 || (j === 0 && k % 3 === 0)) {
        b.block(c, u, y + 0.163, 0.14, 0.415, 0.187, 0.24)
        b.block(c, u + 0.034, y + 0.303, 0.14, 0.24, 0.129, 0.232)
        b.block(0xabc7c7, u + 0.034, y + 0.312, 0.264, 0.17, 0.085, 0.014)
        for (const s of [-1, 1])
          b.post(ink, u + s * 0.137, y + 0.11, 0.14, 0.066, 0.288, 0.066, [Math.PI / 2, 0, 0])
      } else {
        const h = 0.31 + b.rand() * 0.17
        b.block(c, u, y + 0.038 + h / 2, 0.132, 0.464, h, 0.49)
        b.block(linen, u, y + 0.05 + h * 0.72, 0.382, 0.37, 0.056, 0.02)
        b.block(0xe4b958, u, y + 0.05 + h * 0.32, 0.382, 0.113, 0.113, 0.02, [0, 0, 0.785])
      }
    }
  }
  b.mount(p, 'Rayon des jouets', x, 0, -0.7, (side * Math.PI) / 2)
}
export function shop(p: T.Object3D, reverse = false, openDoor = false) {
  let b = new SetBuilder()
  for (let j = -10; j <= 10; j++)
    for (let k = -11; k <= 10; k++)
      b.block((j + k) % 2 ? 0xc2bbb0 : 0xe7ddc6, j * 0.68, -0.046, k * 0.68, 0.671, 0.09, 0.671)
  b.block(0x9a8d75, 0, 2, -7, 14, 4, 0.2)
  for (let k = -3; k <= 3; k++) windowFrame(b, k * 1.89, 2, -6.86, 1.56, 2.93, true)
  for (const s of [-1, 1]) {
    aisle(p, -s * 2.54, s)
    aisle(p, -s * 5.83, s)
    for (let i = 0; i < 5; i++) {
      b.glow(0xfff9df, s * 1.34, 3.63, 3 - i * 2.17, 1.85, 0.074, 0.32)
      b.block(ink, s * 1.34, 3.7, 3 - i * 2.17, 1.91, 0.094, 0.37)
    }
  }
  if (reverse) {
    if (!openDoor) b.block(0x9a8d75, 0, 2, 6.7, 14, 4, 0.18)
    if (!openDoor) for (let k = -3; k <= 3; k++) windowFrame(b, k * 1.89, 2, 6.53, 1.56, 2.93, true)
    b.block(0xe3dccd, 0, 3.83, 0, 14, 0.12, 14)
    b.mount(p, 'Nancha · architecture')
    b = new SetBuilder()
  }
  const x = -0.94,
    z = 0.61
  for (const s of [-1, 1]) {
    for (const t of [-1, 1])
      b.post(ink, x + s * 0.31, 0.095, z + t * 0.42, 0.09, 0.06, 0.09, [0, 0, Math.PI / 2])
    b.beam(ink, [x + s * 0.31, 0.18, z - 0.42], [x + s * 0.31, 0.18, z + 0.46], 0.025)
    b.beam(ink, [x + s * 0.31, 0.18, z + 0.42], [x + s * 0.31, 1.03, z + 0.54], 0.026)
    for (let j = 0; j < 11; j++)
      b.beam(
        0x697772,
        [x + s * 0.315, 0.46, z - 0.5 + j * 0.094],
        [x + s * 0.315, 0.932, z - 0.5 + j * 0.094],
        0.009,
      )
    for (let j = 0; j < 9; j++)
      b.beam(
        0x697772,
        [x - 0.31 + j * 0.078, 0.46, z + s * 0.47],
        [x - 0.31 + j * 0.078, 0.932, z + s * 0.47],
        0.009,
      )
    for (let j = 0; j < 6; j++) {
      const y = 0.46 + 0.093 * j
      b.beam(ink, [x + s * 0.315, y, z - 0.5], [x + s * 0.315, y, z + 0.48], 0.012)
      b.beam(ink, [x - 0.315, y, z + s * 0.47], [x + 0.315, y, z + s * 0.47], 0.012)
    }
  }
  b.beam(red, [x - 0.36, 1.04, z + 0.54], [x + 0.36, 1.04, z + 0.54], 0.044)
  b.block(ink, x, 0.445, z, 0.64, 0.04, 0.96)
  for (let i = 0; i < 4; i++)
    b.block(
      palette[i],
      x + ((i % 2) - 0.5) * 0.29,
      0.657,
      z + (i < 2 ? -0.21 : 0.21),
      0.267,
      0.386,
      0.385,
    )
  b.mount(p, 'Grand magasin · chariot et vitrines')
  castGroup(p, 1, [
    [0, 1.53, 0.36, -2.04],
    [1, 1.66, -0.49, -1.91],
    [2, -1.59, -0.71, 1.97],
    [3, 0.78, -4.36, -0.46],
    [4, -1.1, -4.22, 0.44],
    [5, 1.72, -4.94, -0.64],
    [10, -0.01, -5.52, 0.04],
    [11, -3.6, -4.6, 0.2],
  ])
  actor(p, 6, -0.13, -2.62, 0.16)
  actor(p, 7, -1.18, -2.23, 0.76)
  actor(p, 8, 1.36, -2.94, -0.53)
  actor(p, 0, -0.69, 1.59, 2.15)
  actor(p, 1, 0.83, -1.32, -2.54)
}
export function outskirts(p: T.Object3D, ring = false) {
  const b = new SetBuilder()
  b.block(0xa19760, 0, -0.165, 0, 95, 0.27, 100)
  b.block(0xb69b77, -1, -0.052, 0, 8.4, 0.103, 88)
  for (let i = 0; i < 6; i++) facade(p, -5.24, 9 - i * 6, Math.PI / 2, i)
  for (let i = 0; i < 950; i++) {
    const x = b.rand() * 14 - 4.9,
      z = b.rand() * 42 - 29
    b.stone(x > 3.1 ? 0x767635 : 0x968363, x, 0.007, z, 0.038 + b.rand() * 0.104, 0.022, 0.088)
  }
  for (let j = 0; j < 18; j++)
    b.stone(
      j % 2 ? 0x818874 : 0x666f62,
      -22 + j * 4,
      -1,
      -33 - b.rand() * 8,
      8,
      4 + b.rand() * 8,
      8,
      1,
    )
  for (let j = 0; j < 19; j++) {
    const z = 8 - j * 2.1
    b.post(wood, 3.68, 0.56, z, 0.077, 1.12)
    for (const y of [0.42, 0.91]) b.block(0x8c704a, 3.69, y, z - 1.04, 0.071, 0.105, 2.12)
    if (j % 4 === 0) {
      b.post(wood, 4.52, 2.77, z, 0.089, 5.54)
      b.block(wood, 4.52, 5.19, z, 1.51, 0.114, 0.117)
      for (const s of [-1, 1])
        b.beam(ink, [4.52 + s * 0.61, 5.3, z], [4.52 + s * 0.61, 5.3, z - 8.4], 0.014)
    }
  }
  b.mount(p, 'Faubourg · route des collines')
  if (ring) {
    castGroup(p, 1, [
      [0, -1.76, -2.69, 0.43],
      [1, -2.39, -2.46, 0.63],
      [2, 1.55, -1.86, -0.94],
      [3, -3.17, -1.62, 1.09],
      [4, 1.97, -0.89, -1.2],
      [5, -3.25, -0.63, 1.41],
      [6, 0.04, -3.51, -0.26],
      [7, 1.07, -2.72, -0.48],
      [8, -2.85, 0.88, 1.77],
      [9, 1.5, 0.87, -1.99],
      [10, -0.9, -3.62, 0.02],
      [11, 2.64, 0.18, -1.66],
    ])
    castGroup(p, 2, [
      [2, -3.79, 0.14, 1.5],
      [3, -2.78, -3.78, 0.53],
      [7, 0.87, -4.03, -0.39],
      [8, 2.76, -2.15, -0.82],
      [10, -1.76, -3.94, 0.26],
    ])
    actor(p, 0, -0.96, 0.21, 2.83)
    actor(p, 1, -0.04, 0.45, -2.76)
    mount(p, false, -3.44, 2.51, 2.93)
    mount(p, true, 2.64, 2.89, -2.82)
    return
  }
  castGroup(p, 1, [
    [5, -3.87, -5.46, 1.12],
    [6, -3.62, -6.46, 0.46],
    [9, 1.97, -6.02, -0.26],
    [7, 2.7, -6.36, -0.52],
  ])
  castGroup(p, 2, [[8, -4.1, -7.2, 1.31]])
  actor(p, 6, -0.59, -3.15, 0.06)
  actor(p, 7, -2.12, -2.93, 0.34)
  actor(p, 8, 1.05, -3.14, -0.38)
  mount(p, false, -3.36, 0.39, 2.54)
  mount(p, true, 1.86, 0.75, -2.66)
  actor(p, 0, -1.3, 0.11, 2.95)
  actor(p, 1, -0.21, 0.29, -2.92)
}
