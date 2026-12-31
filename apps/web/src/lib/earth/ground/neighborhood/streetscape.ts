import type { District } from '../york/city'
import type { Lot } from './architecture'
const steel = 0x34434b,
  stone = 0xc2b7a3
// The facade faces the street. Keep its relief within the sidewalk reserve.
export function bays(p: District, b: Lot, accent: number) {
  const { x, z, w, h, seed } = b
  const side = z > 0 ? -1 : 1
  const edge = z + side * 7.24
  if (h > 8 && seed > 0.37) {
    const shift = (seed - 0.67) * w * 0.73
    const width = w * (0.24 + 0.17 * seed)
    p.box([x + shift, h * 0.5 + 1.6, edge + side * 0.22], [width, h - 3.2, 0.53], 0x435868)
    for (const dir of [-1, 1])
      p.box(
        [x + shift + dir * width * 0.49, h * 0.5 + 1.6, edge + side * 0.51],
        [0.14, h - 3.2, 0.17],
        accent,
      )
    for (let y = 6.3; y < h; y += 3.15)
      p.box([x + shift, y, edge + side * 0.28], [width + 0.35, 0.24, 0.8], stone)
  } else if (h > 5) {
    for (let i = -1; i <= 1; i++) {
      const u = x + i * w * 0.31
      p.box([u, 4.7, edge], [w * 0.2, 1.9, 0.13], 0x324953)
      p.box([u, 3.7, edge + side * 0.15], [w * 0.22, 0.16, 0.48], accent)
    }
  }
  if (seed < 0.53) return
  const u = x - w * 0.36
  p.box([u, 2.38, edge + side * 0.61], [0.16, 1.06, 1.02], accent)
  p.box([u, 2.99, edge + side * 0.57], [0.11, 0.1, 1.18], steel)
}
export function furniture(p: District, x: number, z: number) {
  for (const s of [-1, 1]) {
    p.box([x + s * 0.76, 0.31, z], [0.12, 0.54, 0.48], steel)
    p.box([x + s * 0.76, 0.76, z - 0.24], [0.085, 0.62, 0.09], steel)
  }
  for (const h of [0.56, 0.8, 1.01])
    p.box([x, h, z - (h > 0.6 ? 0.24 : 0)], [1.94, 0.13, h > 0.6 ? 0.08 : 0.54], 0x926144)
  p.add('pole', [x + 1.63, 0.48, z], { size: [0.28, 0.82, 0.28], color: steel })
  p.add('pole', [x + 1.63, 0.92, z], { size: [0.31, 0.09, 0.31], color: 0x657377 })
  p.add('pole', [x + 1.63, 0.97, z], { size: [0.22, 0.025, 0.22], color: 0x192425 })
}
