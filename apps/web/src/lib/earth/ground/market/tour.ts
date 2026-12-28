import type { Shop } from './plan'
import type { Point } from '../metres'
export function nextDoor(shops: Shop[], seen: number[], visitor: Point) {
  let best: Shop | undefined,
    distance = Infinity
  for (const s of shops) {
    if (seen.includes(s.trade)) continue
    const aligned = Math.abs(visitor.z - s.z) < 0.75
    const cost = aligned
      ? Math.abs(visitor.x - s.side * 5)
      : Math.abs(visitor.x) + Math.abs(visitor.z - s.z) + 5
    if (cost < distance) {
      distance = cost
      best = s
    }
  }
  return best
}
