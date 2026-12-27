import { noise, unit } from './field'

// Stable world coordinates keep the same ridges in place across camera frames.
export function relief(x: number, y: number, density: number) {
  let sum = 0
  for (let frequency = 512; frequency <= 65536 && frequency < density; frequency *= 2) {
    const weight = unit(density / frequency - 1)
    const a = (x + y * 0.39) * frequency
    const b = (y - x * 0.39) * frequency * 0.62
    const slope = noise(a + 0.27, b + 0.2) - noise(a, b)
    sum += weight * slope * 46
  }
  return sum
}
