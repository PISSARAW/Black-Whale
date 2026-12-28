import type { Point } from '../metres'
export function giveWay(p: Point, eye: Point) {
  const dx = p.x - eye.x,
    dz = p.z - eye.z
  if (Math.abs(p.x) >= 1.19 && Math.abs(p.z) < 16) {
    const weight = Math.min(1, 16 - Math.abs(p.z), Math.max(0, 2 - Math.abs(dz)))
    const shift = Math.max(0, 0.84 - Math.abs(dx)) * weight
    p.x += shift * (dx === 0 ? Math.sign(p.x) : Math.sign(dx))
  }
  return Math.hypot(p.x - eye.x, dz) >= 0.62
}
