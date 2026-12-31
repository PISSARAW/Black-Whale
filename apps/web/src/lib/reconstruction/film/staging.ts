import { seedOf } from '$lib/tour/cast/stations'
import { distance } from '$lib/tour/floorRoute'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { offset, travel, type Mark } from './blocking'
import type { SetPiece } from './room'

// Find one axis on which both speakers fit, reserving room for a third-party
// observer behind them. The mark order is shared by all cameras.
function layout(set: SetPiece, mid: Vec2, angle: number) {
  const side = angle + Math.PI / 2
  const p = offset(mid, side, -0.86)
  const q = offset(mid, side, 0.86)
  if (![mid, p, q].every(set.clear)) return null
  const clearance = Math.min(travel(set, mid, angle), travel(set, p, angle), travel(set, q, angle))
  if (clearance < 2.1) return null
  return { angle, p, q, mid, side, clearance }
}
type Stage = NonNullable<ReturnType<typeof layout>>
function audience(set: SetPiece, stage: Stage, count: number) {
  const marks: Mark[] = [
    { at: stage.p, yaw: stage.side - 0.47, stride: 0 },
    { at: stage.q, yaw: stage.side - Math.PI + 0.47, stride: 0 },
  ]
  const rear = [0, 1.4, -1.4, 2.4, -2.4]
  for (const x of rear) {
    if (marks.length >= count) break
    const at = offset(offset(stage.mid, stage.angle, -1.35), stage.side, x)
    if (set.clear(at) && marks.every((m) => distance(m.at, at) > 0.88)) {
      marks.push({ at, yaw: stage.angle - Math.atan2(x, 1.35), stride: 0 })
    }
  }
  return marks
}
export function twoShot(set: SetPiece, marks: Mark[]) {
  if (marks.length < 2) return null
  const spin = seedOf(set.room.id) % 16
  const axes = Array.from({ length: 16 }, (_, i) => ((i + spin) * Math.PI) / 8)
  const layouts = []
  for (const angle of axes) {
    for (const delta of [0, 0.9, -0.9]) {
      const stage = layout(set, offset(set.center, angle, delta), angle)
      if (!stage) continue
      const cast = audience(set, stage, marks.length)
      if (cast.length === marks.length) layouts.push({ ...stage, cast })
    }
  }
  return layouts.sort((a, b) => Math.min(b.clearance, 3.8) - Math.min(a.clearance, 3.8))[0] ?? null
}
