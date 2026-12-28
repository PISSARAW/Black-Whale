import { local, type Part } from './geometry'
import type { Shop } from './plan'
export function facade(parts: Part[], s: Shop) {
  const box = local(parts, s)
  for (let floor = 1; floor < s.floors; floor++) {
    const y = 2.1 + floor * 3
    box(9, y, 0, 8, 3, 11, s.wall)
    for (const z of [-4, -2, 0, 2, 4]) {
      box(4.93, y, z, 0.18, 1.82, 1.34, s.roof)
      box(4.82, y, z, 0.08, 1.56, 1.12, (floor + z + s.trade) % 4 === 0 ? 0xffd592 : 0x345260)
      box(4.78, y, z, 0.1, 1.6, 0.07, s.wall)
      box(4.77, y - 0.88, z, 0.48, 0.12, 1.5, s.wall)
    }
  }
  box(9, s.floors * 3 + 0.73, 0, 8.6, 0.32, 11.7, s.roof)
  for (const side of [-1, 1]) {
    box(4.8, 1.55, side * 3.28, 0.2, 2.32, 3.58, s.roof)
    box(4.67, 1.55, side * 3.28, 0.08, 2.08, 3.32, 0x3e6268)
    box(4.61, 1.55, side * 3.28, 0.12, 2.09, 0.09, 0xe5d8b8)
    box(4.56, 0.49, side * 3.28, 0.44, 0.17, 3.72, s.accent, true)
    box(4.83, 1.39, side * 1.25, 0.35, 2.78, 0.13, s.accent, true)
  }
  for (let j = 0; j < 21; j++) {
    const z = (j - 10) * 0.5,
      c = j % 2 ? s.accent : 0xffe6bd
    box(4.18, 2.94, z, 1.6, 0.13, 0.5, c)
    box(3.42, 2.79, z, 0.12, 0.32, 0.5, c)
  }
}
