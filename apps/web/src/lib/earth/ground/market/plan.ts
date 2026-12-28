import { profile, isCity } from '../neighborhood/profiles'
import { hash } from '../../nature/field'
import type { Point } from '../metres'

export const trades = [
  ['Books', 'Librairie'],
  ['Bakery', 'Boulangerie'],
  ['Flowers', 'Fleuriste'],
  ['Coffee', 'Café'],
  ['Produce', 'Primeur'],
  ['Repairs', 'Atelier'],
] as const
export type Shop = {
  side: number
  z: number
  trade: number
  floors: number
  wall: number
  accent: number
  roof: number
}
export function market(id: number): Shop[] {
  if (!isCity(id)) return []
  // Yorknew uses its authored skyline instead of a generic neighbourhood profile.
  const c = profile(id) ?? { floors: 12, wall: 0xc2c8ca, accent: 0x365568, roof: 0x344452 }
  return trades.map((_, i) => ({
    side: i % 2 ? 1 : -1,
    z: (Math.floor(i / 2) - 1) * 12,
    trade: (i + id) % trades.length,
    floors: 1 + Math.floor(hash(id, i) * Math.min(c.floors, 6)),
    wall: c.wall,
    roof: c.roof,
    accent: i % 3 === 0 ? c.accent : [0xa64c38, 0x29716d, 0x936137, 0x4c5c7d][(id + i) % 4]!,
  }))
}
export function shopAt(shops: Shop[], p: Point) {
  return shops.find((s) => p.x * s.side > 5 && p.x * s.side < 13 && Math.abs(p.z - s.z) < 5.5)
}
