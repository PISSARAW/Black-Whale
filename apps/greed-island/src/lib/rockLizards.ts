import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol } from './localPatrol'
import { rockyCampGround } from './rockyCamp'
import { distance } from './terrain'

export const lizardRoutes: Point[][] = [
  [
    { x: 144.23, y: 367.8 },
    { x: 144.05, y: 369.06 },
    { x: 143.2, y: 369.45 },
    { x: 142.85, y: 370.65 },
  ],
  [
    { x: 153.22, y: 369.72 },
    { x: 154.35, y: 370.7 },
    { x: 154.6, y: 372.25 },
    { x: 155.3, y: 373.4 },
  ],
]

function coverFrom(point: Point, focus: Point, route: Point[]) {
  const gap = distance(point, focus)
  return route
    .filter(
      (spot) => distance(spot, focus) > gap + 0.45 && clearActorRoute(point, spot, rockyCampGround),
    )
    .sort((a, b) => distance(b, focus) - distance(a, focus))[0]
}

export function lizardRoam(route: Point[]) {
  const patrol = makeLocalPatrol(route, rockyCampGround)
  let listening = 0
  let refuge: Point | undefined
  let settle = 0

  function dart(target: Point, elapsed: number) {
    const moved = patrol.move(target, { speed: 3.05, elapsed })
    if (distance(patrol.point, target) < 0.03 || (elapsed > 0 && moved === 0)) {
      refuge = undefined
      settle = 0.8
    }
    return moved
  }

  function move(focus: Point, elapsed: number, near: boolean) {
    if (refuge) return dart(refuge, elapsed)
    if (near) patrol.face(focus)
    if (near || settle > 0) return 0
    return patrol.patrol({ speed: 0.62, elapsed }, 0.68)
  }

  return (focus: Point, elapsed: number) => {
    const near =
      distance(patrol.point, focus) < 3.45 && clearActorRoute(patrol.point, focus, rockyCampGround)
    listening = near ? listening + elapsed : 0
    settle = Math.max(0, settle - elapsed)
    if (!refuge && listening > 0.14 && settle === 0) refuge = coverFrom(patrol.point, focus, route)
    const moved = move(focus, elapsed, near)
    return { point: patrol.point, pose: patrol.pose(moved, elapsed, near || Boolean(refuge)) }
  }
}
