import { shopkeeper } from './staff'
import { block, shell, type Part } from './geometry'
import { facade } from './facades'
import { furnish } from './interiors'
import type { Shop } from './plan'
export function street(shops: Shop[]) {
  const parts: Part[] = []
  block(parts, { at: [0, -0.17, 0], size: [45, 0.32, 56], color: 0x897f73 })
  for (let row = -13; row <= 13; row++) {
    for (let i = -3; i <= 3; i++)
      block(parts, {
        at: [i * 1.5, -0.03, row * 1.5],
        size: [1.48, 0.06, 1.48],
        color: (i + row) % 2 ? 0xa9a090 : 0xb8ab96,
      })
  }
  for (const s of shops) {
    shell(parts, s)
    facade(parts, s)
    furnish(parts, s)
    shopkeeper(parts, s)
  }
  for (const side of [-1, 1]) {
    for (const z of [-18, -6, 6, 18]) {
      const x = side * 3.35
      block(parts, { at: [x, 0.35, z], size: [1.4, 0.7, 1.5], color: 0x875741, solid: true })
      block(parts, { at: [x, 0.88, z], size: [1.28, 0.45, 1.34], color: 0x507348 })
      block(parts, { at: [x, 1.9, z], size: [0.14, 3.8, 0.14], color: 0x263e43 })
      block(parts, { at: [x, 3.72, z], size: [0.46, 0.66, 0.46], color: 0xffdb89 })
      block(parts, { at: [x, 4.1, z], size: [0.66, 0.13, 0.66], color: 0x263e43 })
    }
    const end = side * 21
    block(parts, { at: [0, 3.14, end], size: [10, 0.23, 0.7], color: 0x69412a })
    block(parts, { at: [0, 3.62, end], size: [10.6, 0.4, 1.1], color: shops[0]?.roof ?? 0x444444 })
    for (const x of [-4, -2, 2, 4])
      block(parts, { at: [x, 1.9, end], size: [0.26, 3.8, 0.26], color: 0x654636 })
  }
  return parts
}
