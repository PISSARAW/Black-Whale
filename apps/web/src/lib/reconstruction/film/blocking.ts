import { stationIn, seedOf } from '$lib/tour/cast/stations'
import { distance } from '$lib/tour/floorRoute'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { Actor } from './model'
import type { SetPiece } from './room'

export function offset(p: Vec2, yaw: number, d: number): Vec2 {
  return [p[0] + Math.sin(yaw) * d, p[1] + Math.cos(yaw) * d]
}
export function heading(p: Vec2, q: Vec2) {
  return Math.atan2(q[0] - p[0], q[1] - p[1])
}
export function travel(set: SetPiece, p: Vec2, yaw: number) {
  let d = 0
  while (d < 6 && set.clear(offset(p, yaw, d + 0.09))) d += 0.09
  return d
}
function stations(set: SetPiece, cast: Actor[]) {
  const taken: Vec2[] = []
  for (const actor of cast) {
    const choices = Array.from(
      { length: 42 },
      (_, i) => stationIn(set.room, actor.entityId + '-' + i).at,
    )
    const home = taken[0] ?? set.center
    const axis = seedOf(set.room.id + actor.entityId) % 24
    // Include a close ring in wide halls where a whole-room grid would put
    // the two speakers tens of metres apart.
    for (let i = 0; i < 24; i++)
      choices.push(offset(home, ((i + axis) * Math.PI) / 12, taken.length ? 2.12 : 0.84))
    const candidates = choices.filter(
      (p) => set.clear(p) && taken.every((q) => distance(p, q) > 0.91),
    )
    const cost = (p: Vec2) =>
      Math.round(1000 * Math.abs(distance(home, p) - (taken.length ? 2.12 : 0.84)))
    const point = candidates.sort((a, b) => cost(a) - cost(b))[0]
    if (!point) break
    taken.push(point)
  }
  return taken
}

export type Mark = { at: Vec2; yaw: number; stride: number }
export function marks(set: SetPiece, cast: Actor[]) {
  const points = stations(set, cast)
  const reserved = [...points]
  return points.map((at, i) => {
    const toward = points[i ? 0 : 1] ?? set.center
    const yaw = heading(at, toward)
    let stride = 0
    const path: Vec2[] = []
    const budget = i === 0 ? 1.32 : i === 1 ? 1.08 : 0.81
    while (stride + 0.09 <= budget) {
      const step = offset(at, yaw, -stride - 0.09)
      if (!set.clear(step) || reserved.some((q) => q !== at && distance(step, q) < 0.77)) break
      path.push(step)
      stride += 0.09
    }
    reserved.push(...path)
    return { at, yaw, stride: stride > 0.2 ? stride : 0 }
  })
}
function sightline(mark: Mark, others: Mark[], angle: number) {
  const start = offset(mark.at, mark.yaw, -mark.stride)
  for (const actor of others) {
    for (const pos of [actor.at, offset(actor.at, actor.yaw, -actor.stride)]) {
      for (const origin of [mark.at, start]) {
        const diff = heading(origin, pos) - angle
        const d = distance(origin, pos)
        if (Math.cos(diff) > 0 && d < 3.65 && Math.abs(Math.sin(diff) * d) < 0.55) return false
      }
    }
  }
  return true
}
export function vantage(set: SetPiece, cast: Mark[]) {
  const lead = cast[0]
  if (!lead) return 0
  const start = offset(lead.at, lead.yaw, -lead.stride)
  const others = cast.slice(1)
  function score(yaw: number) {
    const rays = [yaw - 0.14, yaw, yaw + 0.14]
    const space = Math.min(...rays.flatMap((a) => [travel(set, lead.at, a), travel(set, start, a)]))
    const front = Math.cos(lead.yaw - yaw)
    const blocked = rays.some((a) => !sightline(lead, others, a))
    return Math.min(space, 3.2) + (space < 1.12 ? -5 : 0) + (blocked ? -4 : 0) + 2.25 * front
  }
  const angles = Array.from({ length: 24 }, (_, i) => lead.yaw + (i * Math.PI) / 12)
  return angles.map((yaw) => ({ yaw, d: score(yaw) })).sort((a, b) => b.d - a.d)[0].yaw
}
