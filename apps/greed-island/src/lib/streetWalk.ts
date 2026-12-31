import type { Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol, openGround, type GroundCheck } from './localPatrol'
import { distance } from './terrain'

type StreetWalkOptions = {
  rival?: boolean
  stand?: GroundCheck
  phase?: number
  validate?: boolean
}

export function streetWalker(
  route: Point[],
  index: number,
  { rival = false, stand = openGround, phase, validate }: StreetWalkOptions = {},
) {
  const patrol = makeLocalPatrol(route, stand, { phase, validate })
  let watching = false
  function notices(focus: Point) {
    const gap = distance(patrol.point, focus)
    const range = (rival ? 3.35 : 2.65) + (watching ? 0.9 : 0)
    return gap < range && clearActorRoute(patrol.point, focus, stand)
  }

  function returnHome(focus: Point, elapsed: number) {
    const home = patrol.home
    const canReturn =
      distance(patrol.point, home) > 0.025 && clearActorRoute(patrol.point, home, stand)
    if (canReturn) {
      const moved = patrol.move(home, { speed: 1.65, elapsed })
      return { point: patrol.point, pose: patrol.pose(moved, elapsed) }
    }
    watching = notices(focus)
    if (watching) patrol.face(focus)
    return { point: patrol.point, pose: patrol.pose(0, elapsed, watching) }
  }

  return (focus: Point, elapsed: number, returning = false) => {
    if (returning) return returnHome(focus, elapsed)
    watching = notices(focus)
    if (watching) patrol.face(focus)
    const speed = rival ? 1.46 : 1.05 + (index % 3) * 0.28
    const moved = watching ? 0 : patrol.patrol({ speed, elapsed }, 0.42 + (index % 3) * 0.38)
    return { point: patrol.point, pose: patrol.pose(moved, elapsed, watching) }
  }
}
