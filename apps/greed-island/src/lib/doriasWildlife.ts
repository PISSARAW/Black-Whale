import { doriasTrailTrees } from './doriasTrailDetails'
import type { Point } from '@black-whale/island-kit/geography'
import { actorHeading, clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

export function woodlandGround(point: Point) {
  return openGround(point) && !doriasTrailTrees.some(({ center }) => distance(center, point) < 0.68)
}

export const hareRoutes: Point[][] = [
  [
    { x: 125.45, y: 470.3 },
    { x: 126.55, y: 472.25 },
    { x: 126.9, y: 474.35 },
    { x: 125.75, y: 475.55 },
  ],
  [
    { x: 130.85, y: 474.15 },
    { x: 130.5, y: 477.5 },
    { x: 131.6, y: 479.2 },
    { x: 132.4, y: 480 },
  ],
]

function coverFrom(origin: Point, focus: Point, route: Point[]) {
  const gap = distance(origin, focus)
  return [...route]
    .sort((a, b) => distance(b, focus) - distance(a, focus))
    .find(
      (point) =>
        distance(point, focus) > gap + 0.65 && clearActorRoute(origin, point, woodlandGround),
    )
}

export function harePatrol(route: Point[]) {
  const animal = makeLocalPatrol(route, woodlandGround)
  let startled = false
  let alarm = 0
  let refuge: Point | undefined

  function react(focus: Point, elapsed: number) {
    alarm += elapsed
    if (alarm > 0.2 && refuge) return animal.move(refuge, { speed: 3.15, elapsed })
    animal.face(focus)
    return 0
  }

  return (focus: Point, elapsed: number) => {
    const near =
      distance(animal.point, focus) < (startled ? 6.4 : 4.7) &&
      clearActorRoute(animal.point, focus, woodlandGround)
    if (near && !startled) {
      alarm = 0
      refuge = coverFrom(animal.point, focus, route)
    }
    startled = near
    const moved = near ? react(focus, elapsed) : animal.patrol({ speed: 0.85, elapsed }, 0.55)
    return { point: animal.point, pose: animal.pose(moved, elapsed, startled) }
  }
}

const [westTree, , , southTree] = doriasTrailTrees

export const owlPerches = [
  { tree: westTree.center, point: offset(westTree.center, 0.84, 0.24), height: 2.43 },
  { tree: southTree.center, point: offset(southTree.center, 0.77, -0.46), height: 2.58 },
]

export function owlWatch() {
  let index = 0
  let yaw = Math.PI / 2
  let previous = owlPerches[index].point
  let travel = -1
  let resting = 0

  function fly(elapsed: number) {
    travel = Math.min(1, travel + elapsed / 2.15)
    const from = owlPerches[index].point
    const to = owlPerches[1 - index].point
    const t = travel * travel * (3 - 2 * travel)
    const arc = Math.sin(t * Math.PI)
    const point = {
      x: from.x + (to.x - from.x) * t + arc * 1.15,
      y: from.y + (to.y - from.y) * t,
    }
    if (distance(previous, point) > 0.004) yaw = actorHeading(previous, point)
    previous = point
    const height =
      owlPerches[index].height * (1 - t) + owlPerches[1 - index].height * t + arc * 1.65
    if (travel === 1) {
      index = 1 - index
      travel = -1
      resting = 0
    }
    return { point, yaw, height, flying: travel >= 0 }
  }

  return (focus: Point, elapsed: number) => {
    if (travel >= 0) return fly(elapsed)
    resting += elapsed
    const point = owlPerches[index].point
    const gap = distance(point, focus)
    if (gap < 10 && gap > 0.05) yaw = actorHeading(point, focus)
    const disturbed = gap < 6.1 && openGround(focus)
    if ((resting >= 1.1 && disturbed) || resting >= 14) {
      travel = 0
      return fly(elapsed)
    }
    return { point, yaw, height: owlPerches[index].height, flying: false }
  }
}
