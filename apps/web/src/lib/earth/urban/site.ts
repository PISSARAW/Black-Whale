import { noise, hash } from '../nature/field'
import { neighbors } from '../nature/field'
export const side = 11
export const x = (i: number) => i % side
export const y = (i: number) => Math.floor(i / side)
export const around = (i: number) => neighbors({ width: side, height: side }, i)
export const center = (side * side - 1) / 2
// A separate local frame, never used to place a town in the atlas.
export function site(id: string) {
  const seed = Number(id.slice(3))
  const maritime = seed === 47 || seed === 76
  const relief = Array.from({ length: side * side }, (_, i) => {
    const a = x(i),
      b = y(i)
    if (maritime && a < 2) return -1
    const hills = noise(a / 4 + seed, b / 4 + 17) * 0.8 + noise(a / 2, b / 2 + seed) * 0.2
    const slope = maritime ? Math.min(1, (a - 1) / 4) : 1
    return Math.round(18 * hills * slope)
  })
  return { seed, maritime, relief, random: (i: number) => hash(seed, i) }
}
export type Site = ReturnType<typeof site>
