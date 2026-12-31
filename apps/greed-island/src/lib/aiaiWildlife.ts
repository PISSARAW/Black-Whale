import { aiaiTrailTrees } from './aiaiPromenade'
import type { Point } from '@black-whale/island-kit/geography'
import { actorHeading, clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

const [, , , , , , westTree, eastTree] = aiaiTrailTrees

export const squirrelHomes = [
  {
    tree: westTree.center,
    side: 1,
    route: [
      { x: 84.5, y: 510.85 },
      { x: 84.15, y: 509.65 },
      { x: 83.85, y: 510.1 },
    ],
  },
  {
    tree: eastTree.center,
    side: -1,
    route: [
      { x: 88.65, y: 510.6 },
      { x: 88.7, y: 508.9 },
      { x: 89.0, y: 509.75 },
    ],
  },
]

export function edgeGround(point: Point) {
  return openGround(point) && !aiaiTrailTrees.some(({ center }) => distance(center, point) < 0.51)
}

export function squirrelPatrol({ tree, side, route }: (typeof squirrelHomes)[number]) {
  const patrol = makeLocalPatrol(route, edgeGround)
  const foot = offset(tree, side * 0.57, -0.07)
  const bark = offset(tree, side * 0.21, -0.07)
  let startled = false
  let height = 0

  function climb(elapsed: number) {
    if (distance(patrol.point, foot) > 0.026 && clearActorRoute(patrol.point, foot, edgeGround))
      return patrol.move(foot, { speed: 3.35, elapsed })
    if (distance(patrol.point, foot) <= 0.026) height = Math.min(1.95, height + elapsed * 2.45)
    return 0
  }

  return (focus: Point, elapsed: number) => {
    const gap = distance(patrol.point, focus)
    startled =
      gap < (startled ? 6.25 : 4.25) &&
      (height > 0 || clearActorRoute(patrol.point, focus, edgeGround))
    let moved = 0
    if (startled) moved = climb(elapsed)
    else if (height > 0) height = Math.max(0, height - elapsed * 1.7)
    else moved = patrol.patrol({ speed: 0.95, elapsed }, 0.47)
    const lean = Math.min(1, height / 0.3)
    const point = offset(patrol.point, (bark.x - foot.x) * lean, 0)
    const pose = patrol.pose(moved, elapsed, startled)
    return { point, height, pose, yaw: height > 0 ? actorHeading(foot, tree) : pose.yaw }
  }
}

export const butterflyClearings = [
  { x: 83.58, y: 509.25 },
  { x: 87.5, y: 507.7 },
]

function awayFrom(focus: Point, center: Point, near: boolean) {
  if (!near) return { x: 0, y: 0 }
  const span = Math.max(0.65, distance(focus, center))
  return { x: ((center.x - focus.x) / span) * 0.69, y: ((center.y - focus.y) / span) * 0.69 }
}

export function butterflyFlight(center: Point, index: number) {
  let phase = index * 2.39
  let point = center
  let yaw = Math.PI
  let lifting = 0
  const drift = { x: 0, y: 0 }

  return (focus: Point, elapsed: number) => {
    const near = distance(center, focus) < 2.85
    const target = awayFrom(focus, center, near)
    const ease = 1 - Math.exp(-elapsed * 5)
    lifting += (Number(near) - lifting) * ease
    drift.x += (target.x - drift.x) * ease
    drift.y += (target.y - drift.y) * ease
    phase += elapsed * (1.34 + lifting * 2.1)
    const orbit = offset(center, Math.cos(phase) * 0.68, Math.sin(phase * 0.85) * 0.56)
    const next = { x: orbit.x + drift.x, y: orbit.y + drift.y }
    if (distance(point, next) > 0.003) yaw = actorHeading(point, next)
    point = next
    return {
      point,
      yaw,
      height: 0.75 + index * 0.17 + lifting * 0.66 + Math.sin(phase * 1.7) * 0.17,
      phase,
    }
  }
}
