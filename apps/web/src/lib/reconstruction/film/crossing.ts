import { theShip } from '$lib/tour/blueprint'
import { distance, passengerFloorRoute } from '$lib/tour/floorRoute'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { offset, heading } from './blocking'
import { clamp } from './model'
import type { Stop } from './itinerary'
import type { SetPiece } from './room'

type Floor = Pick<SetPiece, 'room' | 'clear'>
export type Track = { points: Vec2[]; distances: number[]; length: number }

function inset(set: Floor, door: Vec2) {
  if (set.clear(door)) return door
  for (const d of [0.52, 0.82, 1.22, 1.68]) {
    for (let i = 0; i < 16; i++) {
      const p = offset(door, (i * Math.PI) / 8, d)
      if (set.clear(p)) return p
    }
  }
  return null
}
export function makeTrack(points: Vec2[]): Track {
  const distances = [0]
  for (let i = 1; i < points.length; i++) {
    distances.push(distances[i - 1] + distance(points[i - 1], points[i]))
  }
  return { points, distances, length: distances.at(-1)! }
}
function valid(track: Track, set: Floor, occupied: Vec2[]) {
  for (let d = 0; d < track.length; d += 0.14) {
    const p = sample(track, d)
    if (!set.clear(p) || occupied.some((q) => distance(p, q) < 0.7)) return false
  }
  return true
}
// An entrance on a contour cannot be a standing point. Only animate a full
// crossing when a passenger-sized path is clear, otherwise use a local shot.
export function crossing(set: Floor, stop: Stop, occupied: Vec2[]) {
  if (!stop.kind) return null
  const from = inset(set, stop.entry),
    to = inset(set, stop.exit)
  if (!from || !to || distance(from, to) < 1.2) return null
  const plan = theShip().plans.get(set.room.tierId)!
  const path = passengerFloorRoute(plan, from, to)
  if (!path.length) return null
  const track = makeTrack([from, ...path])
  return valid(track, set, occupied) ? track : null
}
export function sample(track: Track, metres: number): Vec2 {
  const d = clamp(metres, 0, track.length)
  const { points, distances } = track
  const i = distances.findIndex((x) => x > d)
  if (i < 1) return points.at(-1)!
  const t = (d - distances[i - 1]) / (distances[i] - distances[i - 1])
  const a = points[i - 1],
    b = points[i]
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
}
export function followTrack(
  track: Track,
  progress: number,
  group: { behind: boolean; paired: boolean },
) {
  // The escort follows the same turns in single file. Reserve a place at both
  // ends to avoid merging the two bodies on the first or the last frame.
  const gap = group.paired ? 0.85 : 0
  const f = clamp(progress / 0.92, 0, 1)
  const ease = (v: number) => (v < 0.12 ? (v * v) / 0.24 : v - 0.06)
  const t = f < 0.5 ? ease(f) / 0.88 : 1 - ease(1 - f) / 0.88
  const walked = clamp(t, 0, 1) * (track.length - gap)
  const d = walked + (group.behind ? 0 : gap)
  return {
    pos: sample(track, d),
    yaw: heading(sample(track, d - 0.25), sample(track, d + 0.25)),
    walked,
    walking: f > 0 && f < 1,
  }
}
