import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { distance } from './terrain'

export const hedgehogRoutes: Point[][] = [
  [
    { x: 146.05, y: 408.77 },
    { x: 145.7, y: 409.65 },
    { x: 145.42, y: 410.55 },
    { x: 144.75, y: 410.75 },
  ],
  [
    { x: 155.85, y: 388.65 },
    { x: 155.6, y: 390.2 },
    { x: 155.7, y: 391.4 },
    { x: 156.05, y: 393.05 },
  ],
]

export function hedgehogForage(route: Point[]) {
  const walk = makeLocalPatrol(route, openGround)
  let curled = 0
  let quiet = 0.9
  let watching = false

  return (focus: Point, elapsed: number) => {
    const gap = distance(walk.point, focus)
    watching = gap < (watching ? 3.65 : 2.85) && clearActorRoute(walk.point, focus, openGround)
    quiet = watching ? 0 : quiet + elapsed
    const hiding = quiet < 0.85
    const target = Number(hiding)
    curled += (target - curled) * (1 - Math.exp(-elapsed * (hiding ? 11 : 4.5)))
    if (watching && curled < 0.65) walk.face(focus)
    const moved = curled < 0.06 && !hiding ? walk.patrol({ speed: 0.59, elapsed }, 0.76) : 0
    return { point: walk.point, pose: walk.pose(moved, elapsed, hiding), curled }
  }
}
