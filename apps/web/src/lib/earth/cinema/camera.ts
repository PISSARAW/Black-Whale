import type { Pose, XY } from '../types'
import { between, itinerary } from '../motion'
export type Style = 'orbit' | 'approach' | 'flight' | 'voyage' | 'tour'
export const pose = ([x, y]: XY, zoom: number): Pose => ({ x, y, zoom, flat: false })
export function orbit(center: XY, zoom: number, t: number) {
  const theta = 2 * Math.PI * t
  const radius = 0.23 / zoom
  return pose([center[0] + radius * Math.cos(theta), center[1] + radius * Math.sin(theta)], zoom)
}
export function approach(target: XY, zoom: number, t: number) {
  return between(pose(target, 1), pose(target, zoom), t)
}
export function flight(a: XY, b: XY, zoom: number) {
  const path = itinerary(pose(a, zoom), pose(b, zoom))
  return (t: number) => path.at(path.duration * t)
}
