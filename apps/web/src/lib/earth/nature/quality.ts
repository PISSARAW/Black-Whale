import type { Size } from '../types'
export function quality(narrow: boolean, cores: number) {
  if (narrow) return { width: 384, pixels: 720000 }
  if (cores > 0 && cores <= 4) return { width: 512, pixels: 1080000 }
  return { width: 768, pixels: 1800000 }
}
export function renderScale(size: Size, budget: number, ratio: number) {
  return Math.min(
    Math.max(1, ratio || 1),
    Math.sqrt(budget / Math.max(1, size.width * size.height)),
  )
}
