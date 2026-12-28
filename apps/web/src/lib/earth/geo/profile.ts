import { sample } from '../nature/region'
import type { Layers } from '../nature/landscape'
import type { XY } from '../types'
import { angle } from '../navigation'
export type Track = {
  points: XY[]
  degrees: number
  water: number
  land: number
  peak: number
  climb: number
  heights: number[]
  known: boolean
}
export function profile(points: XY[], layers?: Layers, outer = true): Track {
  const known = !!layers && points.every(([x, y]) => x >= 0 && x <= 1 && y >= 0 && y <= 1)
  const heights: number[] = []
  let water = 0,
    land = 0,
    peak = 0,
    climb = 0,
    degrees = 0
  for (const [i, p] of points.entries()) {
    const s = known && layers ? sample(layers, ...p) : undefined
    const h = s && s.water < 0.5 ? s.height : 0
    heights.push(h)
    peak = Math.max(peak, h)
    if (!i) continue
    climb += Math.max(0, h - heights[i - 1]!)
    const d = angle(points[i - 1]!, p, outer)
    degrees += d
    if (s && layers) {
      const q = points[i - 1]!
      const middle = sample(layers, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
      if (middle.water >= 0.5) water += d
      else land += d
    }
  }
  return { points, degrees, land, water, known, heights: known ? heights : [], peak, climb }
}
