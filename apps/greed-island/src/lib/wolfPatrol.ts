import { wolfForestCrossing, type Point } from '@black-whale/island-kit/geography'
import {
  actorHeading,
  clearActorRoute,
  makeLocalPatrol,
  nearbyActorGround,
  openGround,
} from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'
import { wolfTrailTrees } from './wolfTrailTrees'

const territory = 13
const paths = [
  [
    { x: 124.55, y: 345.08 },
    { x: 122.32, y: 344.98 },
    { x: 119.65, y: 344.64 },
  ],
  [
    { x: 121.9, y: 343.83 },
    { x: 118.64, y: 343.74 },
    { x: 116.9, y: 344.23 },
  ],
  [
    { x: 119.64, y: 345.64 },
    { x: 117.04, y: 344.15 },
    { x: 114.13, y: 345.28 },
  ],
]

function forestGround(point: Point) {
  return (
    distance(wolfForestCrossing, point) < territory &&
    openGround(point) &&
    !wolfTrailTrees.some(({ center, radius }) => distance(center, point) < radius + 0.28)
  )
}

function flankPoint({ focus, from }: { focus: Point; from: Point }, index: number) {
  if (!index) return focus
  const heading = actorHeading(from, focus)
  const side = index === 1 ? -1 : 1
  return offset(focus, Math.cos(heading) * side * 2.4, -Math.sin(heading) * side * 2.4)
}

function wolf(index: number) {
  const route = paths[index]
  const start = nearbyActorGround(route[0], forestGround) ?? route[0]
  const patrol = makeLocalPatrol([start, ...route.slice(1)], forestGround)
  let alertFor = 0
  let returning = false

  function pursue(focus: Point, elapsed: number, gap: number) {
    alertFor += elapsed
    returning = true
    patrol.face(focus)
    const flank = flankPoint({ focus, from: patrol.point }, index)
    const target = clearActorRoute(patrol.point, flank, forestGround) ? flank : focus
    const pace = { speed: index ? 3.1 : 2.65, elapsed }
    const moved =
      alertFor > 0.28 + index * 0.16 &&
      gap > 1.7 &&
      clearActorRoute(patrol.point, target, forestGround)
        ? patrol.move(target, pace, index ? 0.72 : 1.7)
        : 0
    return { point: patrol.point, pose: patrol.pose(moved, elapsed, true) }
  }

  return {
    senses(focus: Point) {
      return (
        distance(patrol.point, focus) < 7.5 && clearActorRoute(patrol.point, focus, forestGround)
      )
    },
    step(focus: Point, elapsed: number, packAlert: boolean) {
      const gap = distance(patrol.point, focus)
      if (packAlert && gap < 12) return pursue(focus, elapsed, gap)
      alertFor = 0
      const pace = { speed: index ? 1.32 : 1.14, elapsed }
      const moved =
        returning && clearActorRoute(patrol.point, patrol.home, forestGround)
          ? patrol.move(patrol.home, pace)
          : patrol.patrol(pace, 0.48 + index * 0.36)
      if (distance(patrol.point, patrol.home) < 0.06 || moved === 0) returning = false
      return { point: patrol.point, pose: patrol.pose(moved, elapsed) }
    },
  }
}

export function makeWolfPatrol() {
  const pack = paths.map((_, index) => wolf(index))
  let alert = false
  return (focus: Point, elapsed: number) => {
    const gap = distance(focus, wolfForestCrossing)
    alert =
      gap < (alert ? 11 : 8) &&
      openGround(focus) &&
      (alert || pack.some((member) => member.senses(focus)))
    return pack.map((member) => member.step(focus, elapsed, alert))
  }
}
