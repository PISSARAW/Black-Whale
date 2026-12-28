import type { Journey } from './route'
import { distanceKm } from '../../navigation'
import type { XY } from '../../types'
export function cursor(journey: Journey, fraction: number, outer: boolean) {
  let remaining = journey.hours * Math.min(1, Math.max(0, fraction))
  for (const [index, stage] of journey.stages.entries()) {
    if (remaining > stage.hours && index < journey.stages.length - 1) {
      remaining -= stage.hours
      continue
    }
    if (remaining < stage.delay) return { at: stage.points[0]!, stage, waiting: true }
    let km = (stage.km * (remaining - stage.delay)) / (stage.hours - stage.delay)
    for (const [i, b] of stage.points.slice(1).entries()) {
      const a = stage.points[i]!,
        length = distanceKm(a, b, outer)
      if (km > length) {
        km -= length
        continue
      }
      const f = length ? km / length : 0
      const at: XY = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]
      return { at, stage, waiting: false }
    }
    return { at: stage.points.at(-1)!, stage, waiting: false }
  }
}
