import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { shisoPoints } from './shisoTraffic'
import { distance } from './terrain'

export const pheasantRoutes = [
  shisoPoints([
    [11.2, -0.75],
    [13.35, -1.6],
    [15.65, -1.05],
    [18.1, -0.42],
  ]),
  shisoPoints([
    [12.4, 2.45],
    [14.55, 3.45],
    [16.4, 2.65],
    [18.1, 3.8],
  ]),
]

function chooseLanding(from: Point, focus: Point, route: Point[]) {
  const choices = route.filter(
    (point) => distance(from, point) > 1.5 && clearActorRoute(from, point, openGround),
  )
  const target = choices.sort((a, b) => distance(b, focus) - distance(a, focus))[0]
  if (target && distance(target, focus) > distance(from, focus) + 0.85)
    return { target, length: distance(from, target) }
}

export function pheasantForage(route: Point[]) {
  const walk = makeLocalPatrol(route, openGround)
  let flight: ReturnType<typeof chooseLanding>
  let watching = 0
  let settled = 0

  function fly(elapsed: number) {
    if (!flight) return { moved: 0, height: 0 }
    const moved = walk.move(flight.target, { speed: 5.4, elapsed })
    const gap = distance(walk.point, flight.target)
    const lift = Math.sin(Math.PI * (1 - gap / flight.length))
    if (gap < 0.025 || moved === 0) {
      flight = undefined
      watching = 0
      settled = 0.65
      return { moved, height: 0 }
    }
    return {
      moved,
      height: Math.pow(Math.max(0, lift), 0.66) * Math.min(1.7, flight.length * 0.38),
    }
  }

  return (focus: Point, elapsed: number) => {
    if (flight && elapsed > 0) {
      const { moved, height } = fly(elapsed)
      return { point: walk.point, pose: walk.pose(moved, elapsed), height }
    }
    settled = Math.max(0, settled - elapsed)
    const near = distance(walk.point, focus) < 4.2 && clearActorRoute(walk.point, focus, openGround)
    watching = near ? watching + elapsed : 0
    if (near) {
      walk.face(focus)
      if (watching > 0.26 && settled === 0) flight = chooseLanding(walk.point, focus, route)
    }
    const moved = near ? 0 : walk.patrol({ speed: 0.76, elapsed }, 0.85)
    return { point: walk.point, pose: walk.pose(moved, elapsed, near), height: 0 }
  }
}
