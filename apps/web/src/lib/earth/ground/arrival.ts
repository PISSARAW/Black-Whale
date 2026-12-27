import { distance, type Home, type Point } from './metres'
export function arrive(homes: Home[], target: Point) {
  const house = homes.reduce((a, b) =>
    distance(a.approach, target) < distance(b.approach, target) ? a : b,
  )
  const p = house.approach
  return { ...p, yaw: Math.atan2(house.door.x - p.x, house.door.z - p.z), walked: 0 }
}
export type Visitor = ReturnType<typeof arrive>
export function descent(seconds: number, calm: boolean) {
  const t = calm ? 1 : Math.min(1, Math.max(0, seconds / 1.6))
  return 46 * (1 - t) ** 3
}
