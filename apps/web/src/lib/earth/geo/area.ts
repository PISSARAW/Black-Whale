import { vector, type Vector } from './sphere'
import { validate } from '../survey/rings'
import type { XY } from '../types'
function dot(a: Vector, b: Vector) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}
function excess(a: Vector, b: Vector, c: Vector) {
  const cross: Vector = [
    b[1] * c[2] - b[2] * c[1],
    b[2] * c[0] - b[0] * c[2],
    b[0] * c[1] - b[1] * c[0],
  ]
  return 2 * Math.atan2(dot(a, cross), 1 + dot(a, b) + dot(b, c) + dot(c, a))
}
export function area(points: XY[], radius: number, outer = true) {
  if (points.length < 3 || !Number.isFinite(radius) || radius <= 0) return
  if (new Set(points.map((p) => p.join(','))).size !== points.length) return
  try {
    validate([...points, points[0]!])
  } catch {
    return
  }
  const v = points.map((p) => vector(p, outer))
  let sum = 0
  for (let i = 2; i < v.length; i++) sum += excess(v[0]!, v[i - 1]!, v[i]!)
  return Math.abs(sum) * radius ** 2
}
