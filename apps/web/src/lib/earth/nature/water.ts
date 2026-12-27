import { mix, unit, noise } from './field'
export type RGB = readonly [number, number, number]
export function seabed(depth: number, x: number, y: number): RGB {
  const shoal = (1 - unit(depth)) ** 5
  const current = noise(x / 29 + noise(y / 40, x / 28), y / 17)
  return [7 + 19 * shoal, 32 + 112 * shoal + 13 * current, 54 + 99 * shoal + 18 * current]
}
// Two crossing wave trains modulate a broad moving specular reflection.
export function reflection(x: number, y: number, time: number) {
  const a = Math.sin(x * 92 + y * 433 + time)
  const b = Math.sin(283 * y - 148 * x - time * 0.73 + 2 * a)
  const ripple = unit(0.53 + 0.22 * a + 0.25 * b)
  const glint = unit(1 - ((x - 0.39) ** 2 * 27 + (y - 0.37) ** 2 * 9))
  return mix(4 * ripple, 72 * ripple ** 5, glint ** 2)
}
