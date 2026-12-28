import type { Shop } from './plan'
import { local, type Part } from './geometry'
export function shopkeeper(parts: Part[], s: Shop) {
  const box = local(parts, s)
  const skin = [0xb97552, 0xd39872, 0x845341, 0xeab18c][s.trade % 4]!
  const cloth = s.trade % 2 ? 0xede2c9 : s.accent
  for (const sign of [-1, 1]) {
    const z = 1.5 + sign * 0.115
    box(11.25, 0.42, z, 0.21, 0.8, 0.18, 0x2a3746, true)
    box(11.17, 0.085, z, 0.34, 0.15, 0.19, 0x382e2b)
    box(11.18, 1.16, 1.5 + sign * 0.277, 0.19, 0.52, 0.15, cloth)
    box(10.98, 1.02, 1.5 + sign * 0.277, 0.25, 0.13, 0.14, skin)
  }
  box(11.25, 1.115, 1.5, 0.32, 0.69, 0.43, cloth)
  box(11.065, 1.025, 1.5, 0.06, 0.58, 0.41, s.roof)
  box(11.24, 1.58, 1.5, 0.29, 0.34, 0.29, skin)
  box(11.26, 1.753, 1.5, 0.35, 0.13, 0.33, 0x372b26)
  for (const side of [-1, 1]) box(11.087, 1.615, 1.5 + side * 0.067, 0.024, 0.035, 0.038, 0x26202a)
}
