import { hash, type SetPiece } from '../exam/kit'

// Flat roofs in the existing pedestrian scenes are narrower than the outer blocks.
export function fixtures(p: SetPiece, [x, y, z]: [number, number, number], trim: number) {
  const n = hash(x * 11, z * 13)
  p.box([x, y + 0.08, z], [7.54, 0.15, 7.77], n > 0.55 ? 0x847b71 : 0x9b9383)
  for (const s of [-1, 1]) {
    p.box([x + 3.68 * s, y + 0.26, z], [0.19, 0.39, 7.66], trim)
    p.box([x, y + 0.26, z + 3.75 * s], [7.41, 0.4, 0.18], trim)
  }
  if (n < 0.3) {
    p.add('pole', [x - 1.6, y + 1.4, z], { size: [1.16, 2.6, 1.16], color: 0x725542 })
    for (const h of [0.46, 1.45, 2.47])
      p.add('pole', [x - 1.6, y + h, z], { size: [1.2, 0.1, 1.2], color: 0x423e38 })
    p.add('cone', [x - 1.6, y + 3.18, z], { size: [1.35, 1, 0.08], color: trim })
  } else {
    p.box([x - 1.23, y + 0.8, z + 0.87], [2.7, 1.4, 2.9], 0xbcb2a0)
    p.box([x - 1.23, y + 1.55, z + 0.87], [2.98, 0.16, 3.21], trim)
    p.box([x - 1.23, y + 0.82, z - 0.62], [1.27, 1.33, 0.12], 0x4c4946)
  }
  if (n > 0.66) {
    p.add('pole', [x + 2.2, y + 2.06, z - 1.7], { size: [0.075, 4, 0.075], color: 0x4c5153 })
    for (const h of [3.38, 3.95]) p.box([x + 2.2, y + h, z - 1.7], [2.5, 0.07, 0.07], 0x696b6b)
  } else {
    p.box([x + 2, y + 0.68, z - 1.2], [1.82, 1.1, 2.1], 0xb4b6b0)
    p.add('pole', [x + 2, y + 1.28, z - 1.2], { size: [0.69, 0.13, 0.69], color: 0x39464b })
    p.box([x + 0.63, y + 0.35, z - 1.2], [1.12, 0.39, 0.56], 0x737b7c)
  }
}
