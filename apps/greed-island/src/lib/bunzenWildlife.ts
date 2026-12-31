import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { distance } from './terrain'

export const foxRoutes: Point[][] = [
  [
    { x: 88.15, y: 251.95 },
    { x: 86.4, y: 254.25 },
    { x: 86.8, y: 257.6 },
    { x: 84.9, y: 259 },
  ],
  [
    { x: 99.5, y: 243.95 },
    { x: 100.55, y: 245.85 },
    { x: 102.45, y: 245.45 },
    { x: 105.15, y: 245.45 },
  ],
]

function retreatPoint(from: Point, focus: Point, route: Point[]) {
  const gap = distance(from, focus)
  const options = route.filter(
    (point) => distance(point, focus) > gap + 0.6 && clearActorRoute(from, point, openGround),
  )
  return options.sort((a, b) => distance(b, focus) - distance(a, focus))[0]
}

export function foxPatrol(route: Point[]) {
  const walk = makeLocalPatrol(route, openGround)
  let listening = false
  let pause = 0
  let refuge: Point | undefined

  function retreat(target: Point, elapsed: number) {
    const moved = walk.move(target, { speed: 2.8, elapsed })
    if (distance(walk.point, target) < 0.025 || (moved === 0 && elapsed > 0)) refuge = undefined
    return moved
  }

  return (focus: Point, elapsed: number) => {
    const gap = distance(walk.point, focus)
    if (gap < (listening ? 6.1 : 4.65) && clearActorRoute(walk.point, focus, openGround)) {
      listening = true
      pause += elapsed
    } else {
      listening = false
      pause = 0
    }

    if (pause >= 0.32 && (!refuge || distance(refuge, focus) < 1.8))
      refuge = retreatPoint(walk.point, focus, route)

    let moved = 0
    if (refuge) {
      moved = retreat(refuge, elapsed)
    } else if (listening) {
      walk.face(focus)
    } else {
      moved = walk.patrol({ speed: 0.92, elapsed }, 0.8)
    }
    return { point: walk.point, pose: walk.pose(moved, elapsed, listening || Boolean(refuge)) }
  }
}
