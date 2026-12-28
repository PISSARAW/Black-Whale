import { Matrix4 } from 'three'
import type { figure } from './figure'
export function pose(target: Matrix4, part: ReturnType<typeof figure>[number], swing: number) {
  const { limb, x, y, z, w, h, d } = part
  const arm = Math.abs(limb) === 2
  const pivot = arm ? 1.39 : 0.82
  const a = Math.sign(limb) * swing * (arm ? -0.73 : 1)
  const c = Math.cos(a),
    s = Math.sin(a)
  return target.set(
    w,
    0,
    0,
    x,
    0,
    h * c,
    -d * s,
    pivot + c * (y - pivot) - s * z,
    0,
    h * s,
    d * c,
    s * (y - pivot) + c * z,
    0,
    0,
    0,
    1,
  )
}
export function stride(metres: number, pace: number) {
  return 0.44 * Math.sin((metres * Math.PI) / 0.75) * pace
}
