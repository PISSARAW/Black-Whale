import type { XY } from '../types'
import { flight, pose } from './camera'
export function tour(points: XY[], zoom: number, hold: number) {
  if (points.length < 2 || points.length > 32) throw Error('Invalid shot count')
  const legs = points.slice(1).map((b, i) => flight(points[i]!, b, zoom))
  const rest = Math.min(2, Math.max(0, hold))
  const span = legs.length + points.length * rest
  return (t: number) => {
    const now = Math.min(1, Math.max(0, t)) * span
    const i = Math.min(legs.length, Math.floor(now / (1 + rest)))
    const local = now - i * (1 + rest) - rest
    if (local <= 0 || i === legs.length) return pose(points[i]!, zoom)
    return legs[i]!(local)
  }
}
