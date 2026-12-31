import { aspect, type Point } from '@black-whale/island-kit/geography'
import { islandShelter } from './islandShelter'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance, walkable } from './terrain'

export type GroundCheck = (point: Point) => boolean
export const openGround: GroundCheck = (point) => walkable(point, false) && !islandShelter(point)

export function actorHeading(from: Point, to: Point) {
  return Math.atan2(to.x - from.x, (to.y - from.y) / aspect)
}

export function clearActorRoute(from: Point, to: Point, stand: GroundCheck) {
  const count = Math.max(1, Math.ceil(distance(from, to) / 0.23))
  for (let step = 1; step <= count; step++) {
    const t = step / count
    if (!stand({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t })) return false
  }
  return true
}

export function nearbyActorGround(origin: Point, stand: GroundCheck) {
  if (stand(origin)) return origin
  for (const radius of [0.6, 1.25, 2, 3.2, 4.5]) {
    for (let direction = 0; direction < 12; direction++) {
      const angle = (direction * Math.PI) / 6
      const choice = offset(origin, Math.cos(angle) * radius, Math.sin(angle) * radius)
      if (stand(choice)) return choice
    }
  }
}

export function patrolStart(points: Point[], phase = 0) {
  const home = () => ({ point: points[0], next: points.length > 1 ? 1 : 0, direction: 1 })
  if (!phase || points.length < 2) return home()
  const forward = phase <= 1
  const lengths = points.slice(1).map((to, i) => distance(points[i], to))
  const length = lengths.reduce((sum, segment) => sum + segment, 0)
  let remaining = (forward ? phase : 2 - phase) * length
  for (const [i, segment] of lengths.entries()) {
    if (remaining > segment || segment < 0.001) {
      remaining -= segment
      continue
    }
    const [from, to] = [points[i], points[i + 1]]
    const at = remaining / segment
    return {
      point: { x: from.x + (to.x - from.x) * at, y: from.y + (to.y - from.y) * at },
      next: forward ? i + 1 : i,
      direction: forward ? 1 : -1,
    }
  }
  return home()
}

type PatrolOptions = { phase?: number; validate?: boolean }

export function makeLocalPatrol(
  route: Point[],
  stand: GroundCheck,
  { phase = 0, validate = true }: PatrolOptions = {},
) {
  const home = route[0]
  const points = validate ? accessiblePatrol(route, stand) : route
  const start = patrolStart(points, phase)
  let { point, next, direction: step } = start
  let rest = 0
  let travelled = 0
  let yaw = points.length > 1 ? actorHeading(point, points[next]) : 0

  function move(target: Point, { speed, elapsed }: Pace, stop = 0) {
    const gap = distance(point, target)
    const length = Math.min(speed * elapsed, Math.max(0, gap - stop))
    if (gap > 0.025) yaw = actorHeading(point, target)
    if (length <= 0.0001) return 0
    const ratio = length / gap
    const candidate = {
      x: point.x + (target.x - point.x) * ratio,
      y: point.y + (target.y - point.y) * ratio,
    }
    if (!stand(candidate)) return 0
    point = candidate
    travelled += length
    return length
  }

  return {
    home,
    get point() {
      return point
    },
    face(target: Point) {
      if (distance(point, target) > 0.025) yaw = actorHeading(point, target)
    },
    move,
    patrol(pace: Pace, pause: number) {
      if (pace.elapsed <= 0) return 0
      rest = Math.max(0, rest - pace.elapsed)
      if (points.length < 2 || rest > 0) return 0
      const moved = move(points[next], pace)
      if (distance(point, points[next]) > 0.025 && moved > 0) return moved
      if (next === 0 || next === points.length - 1) step = -step
      next += step
      rest = pause
      return moved
    },
    pose(moved: number, elapsed: number, alert = false) {
      return { yaw, stride: travelled, speed: elapsed ? moved / elapsed : 0, alert }
    },
  }
}

function accessiblePatrol(route: Point[], stand: GroundCheck) {
  const points = [route[0]]
  for (const point of route.slice(1)) {
    if (clearActorRoute(points.at(-1)!, point, stand)) points.push(point)
  }
  return points
}

type Pace = { speed: number; elapsed: number }
export type ActorPose = ReturnType<ReturnType<typeof makeLocalPatrol>['pose']>
