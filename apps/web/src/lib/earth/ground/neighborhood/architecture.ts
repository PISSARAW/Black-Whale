import { bays } from './streetscape'
import type { District } from '../york/city'
import { roof } from '../york/blocks'
import type { Profile } from './profiles'

export type Lot = { x: number; z: number; h: number; w: number; seed: number }
const stone = 0xd8cdb5
function gable(p: District, b: Lot, c: Profile) {
  const { x, z, w, h, seed } = b
  const angle = c.style === 'tile' ? 0.38 : 0.55
  const half = w / 4 + 0.2
  for (const s of [-1, 1]) {
    p.add('box', [x + s * half, h + half * Math.tan(angle), z], {
      size: [(half * 2) / Math.cos(angle) + 0.45, 0.32, 15.2],
      color: c.roof,
      rotation: [0, 0, -s * angle],
    })
    p.box([x + s * (w / 2 + 0.38), h, z], [0.18, 0.25, 15.3], c.accent)
  }
  p.box([x, h + half * Math.tan(angle) * 2, z], [0.38, 0.38, 15.4], c.accent)
  if (seed < 0.58) p.box([x + w * 0.27, h + 1.6, z - 3], [0.94, 3.8, 1.15], 0x835b49)
  // Close the gable ends with stepped timber courses.
  for (let i = 0; i < 5; i++) {
    const step = half * Math.tan(angle) * 0.4
    p.box([x, h + (i + 0.5) * step, z], [w * (0.84 - i * 0.2), step, 14.4], c.wall)
  }
}
function turret(p: District, b: Lot, c: Profile) {
  const { x, z, h, w } = b
  const r = Math.min(w * 0.32, 4.6)
  p.box([x, h + 0.25, z], [w + 0.55, 0.5, 14.8], stone)
  p.add('pole', [x, h + 2.35, z], { size: [r, 4.3, r], color: c.wall })
  p.add('pole', [x, h + 4.4, z], { size: [r + 0.35, 0.36, r + 0.35], color: c.accent })
  p.add('cone', [x, h + 8.1, z], { size: [r + 0.55, 7.3, 0.26], color: c.roof })
  p.add('pole', [x, h + 12, z], { size: [0.1, 2.1, 0.1], color: 0xb18a43 })
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    p.add('box', [x + r * 0.94 * Math.sin(a), h + 2.5, z + r * 0.94 * Math.cos(a)], {
      size: [1, 2.1, 0.24],
      color: 0x344657,
      rotation: [0, a, 0],
    })
  }
}
function shed(p: District, b: Lot, c: Profile) {
  const { x, z, h, w, seed } = b
  const slope = (seed - 0.5) * 0.24
  p.add('box', [x, h + 0.24, z], {
    size: [w + 0.76, 0.45, 15],
    color: c.roof,
    rotation: [0, 0, slope],
  })
  for (let i = -3; i <= 3; i++) {
    const u = (i * w) / 7
    p.box([x + u, h + 0.49 + u * slope, z], [0.13, 0.14, 15.05], 0x948778)
  }
  p.add('pole', [x - w * 0.25, h + 1, z + 4], { size: [0.32, 3.4, 0.32], color: 0x473e39 })
}
function frontage(p: District, b: Lot, c: Profile) {
  const { x, z, w, h, seed } = b
  const side = z > 0 ? -1 : 1
  const front = z + side * 7.26
  p.box([x, 1.36, front], [w * 0.67, 2.7, 0.18], 0x37484e)
  p.add('box', [x, 2.91, front + side * 0.68], {
    size: [w * 0.86, 0.22, 1.67],
    color: c.accent,
    rotation: [side * 0.14, 0, 0],
  })
  for (const s of [-1, 1]) {
    p.box([x + s * w * 0.32, 1.35, front + side * 0.14], [0.25, 2.74, 0.26], stone)
    p.box([x + s * w * 0.49, h * 0.5, front], [0.31, h, 0.23], c.roof)
  }
  if (seed > 0.35 && h > 6) {
    p.box([x, 3.4, front + side * 0.48], [w * 0.7, 0.19, 1.19], stone)
    for (const y of [3.84, 4.36])
      p.box([x, y, front + side * 1.04], [w * 0.7, 0.085, 0.085], 0x443f39)
    for (let i = -3; i <= 3; i++)
      p.box([x + i * w * 0.112, 3.9, front + side * 1.04], [0.08, 0.96, 0.08], 0x443f39)
  }
}
function crown(p: District, b: Lot, c: Profile) {
  const { x, z, h, w, seed } = b
  if (c.id === 70) {
    const cap = [0x439aa4, 0xc3577c, 0x8966b0, 0xd3a748][Math.floor(seed * 4)]!
    p.add('round', [x, h, z], { size: [w * 0.54, 4.2, 7.6], color: cap })
    p.add('pole', [x, h + 4.4, z], { size: [0.13, 2.5, 0.13], color: 0x876b40 })
    p.add('round', [x, h + 5.8, z], { size: [0.65, 0.65, 0.65], color: 0xf4cb55 })
    return
  }
  if (c.style === 'scrap') return shed(p, b, c)
  if (c.style === 'spire' && seed > 0.65) return turret(p, b, c)
  if (c.style === 'industrial' || c.style === 'civic') return roof(p, [x, h, z], w)
  gable(p, b, c)
}
export function building(p: District, b: Lot, c: Profile) {
  const { x, z, h, w, seed } = b
  const wall = seed < 0.52 ? c.wall : seed < 0.72 ? 0xc2b7a5 : 0xb09b83
  p.high([x, h / 2, z], [w, h, 14.4], wall)
  if (Math.hypot(x, z) < 126) {
    frontage(p, b, c)
    bays(p, b, c.accent)
  }
  if (Math.hypot(x, z) < 152 || seed < 0.32) crown(p, b, c)
  else p.box([x, h + 0.23, z], [w + 0.54, 0.46, 15], c.roof)
}
