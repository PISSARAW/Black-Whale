import { local, type Part } from './geometry'
import type { Shop } from './plan'
const goods = [
  [0x385d85, 0xc26c49, 0x5b7346, 0xc9a74f],
  [0xe3aa54, 0xbd6e35, 0xf5c983, 0xc88b43],
  [0xe698aa, 0xe45b56, 0xe9d471, 0xffe8cb],
  [0xf8efe0, 0x7f4739, 0x527b79, 0xd6ac6a],
  [0xc73e26, 0x639846, 0xffad31, 0xb7c950],
  [0x364961, 0x80939a, 0xb66033, 0x52595d],
]
export function furnish(parts: Part[], s: Shop) {
  const box = local(parts, s)
  const wood = 0x78523e,
    stock = goods[s.trade]!
  // Back counter display stays clear of the service aisle.
  box(12.81, 1.73, 0, 0.12, 3.46, 9.7, s.accent, true)
  box(12.7, 0.54, 0, 0.14, 1.08, 9.7, wood, true)
  box(12.57, 1.1, 0, 0.4, 0.08, 9.7, 0xe0b17a, true)
  for (const side of [-1, 1]) {
    box(12.68, 2.1, side * 3.48, 0.16, 2, 2.3, wood, true)
    for (let row = 0; row < 3; row++) {
      const y = 1.19 + row * 0.63
      box(12.39, y, side * 3.48, 0.56, 0.07, 2.3, 0xe0b17a, true)
      for (let i = 0; i < 5; i++) {
        const h = 0.29 + ((row + i) % 3) * 0.08
        box(12.4, y + 0.04 + h / 2, side * (2.63 + i * 0.42), 0.28, h, 0.31, stock[(row + i) % 4]!)
      }
    }
    box(9, 3.5, side * 2.7, 7.7, 0.06, 0.24, 0xffe6bc)
  }
  box(10, 0.5, 1.65, 1, 1, 4, wood, true)
  box(10, 1.04, 1.65, 1.14, 0.1, 4.15, 0xe0b17a)
  box(10, 1.26, 0.4, 0.45, 0.33, 0.51, 0x35424b)
  for (const side of [-1, 1]) {
    box(9, 1.22, side * 5.18, 6, 2.4, 0.36, wood, true)
    for (let j = 0; j < 3; j++) {
      const y = 0.38 + j * 0.72
      box(9, y, side * 4.85, 6, 0.1, 0.76, 0xb07950, true)
      for (let k = 0; k < 10; k++) {
        const x = 6.4 + k * 0.57,
          c = stock[(k + j) % 4]!
        const h = [0.48, 0.19, 0.28, 0.32, 0.27, 0.39][s.trade]!
        box(
          x,
          y + 0.05 + h / 2,
          side * 4.81,
          s.trade === 0 ? 0.34 : 0.46,
          h,
          0.37,
          s.trade === 2 ? 0x758749 : c,
        )
        if (s.trade === 2) box(x, y + 0.49, side * 4.81, 0.32, 0.31, 0.3, c)
      }
    }
  }
  if (s.trade === 3 || s.trade === 1) {
    for (const x of [6.8, 8.7]) {
      box(x, 0.42, -2.62, 0.24, 0.84, 0.24, wood, true)
      box(x, 0.86, -2.62, 1.2, 0.1, 1.1, s.accent, true)
      box(x, 1.04, -2.62, 0.24, 0.26, 0.24, 0xfff1de)
    }
  } else {
    box(7.7, 0.48, -2.75, 3, 0.94, 1.18, s.accent, true)
    for (let k = 0; k < 5; k++) box(6.6 + k * 0.55, 1.12, -2.75, 0.46, 0.36, 0.78, stock[k % 4]!)
  }
  box(8.7, 3.47, 0, 2.2, 0.07, 0.45, 0xffe2a5)
}
