import { shopkeeper } from './staff'
import { block, shell, type Part } from './geometry'
import { facade } from './facades'
import { furnish } from './interiors'
import type { Shop } from './plan'
export function street(shops: Shop[]) {
  const parts: Part[] = []
  block(parts, 0, -0.17, 0, 45, 0.32, 56, 0x897f73)
  for (let row = -13; row <= 13; row++) {
    for (let i = -3; i <= 3; i++)
      block(parts, i * 1.5, -0.03, row * 1.5, 1.48, 0.06, 1.48, (i + row) % 2 ? 0xa9a090 : 0xb8ab96)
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
      block(parts, x, 0.35, z, 1.4, 0.7, 1.5, 0x875741, true)
      block(parts, x, 0.88, z, 1.28, 0.45, 1.34, 0x507348)
      block(parts, x, 1.9, z, 0.14, 3.8, 0.14, 0x263e43)
      block(parts, x, 3.72, z, 0.46, 0.66, 0.46, 0xffdb89)
      block(parts, x, 4.1, z, 0.66, 0.13, 0.66, 0x263e43)
    }
    const end = side * 21
    block(parts, 0, 3.14, end, 10, 0.23, 0.7, 0x69412a)
    block(parts, 0, 3.62, end, 10.6, 0.4, 1.1, shops[0]?.roof ?? 0x444444)
    for (const x of [-4, -2, 2, 4]) block(parts, x, 1.9, end, 0.26, 3.8, 0.26, 0x654636)
  }
  return parts
}
