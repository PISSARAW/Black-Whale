import type { Point } from '@black-whale/island-kit/geography'
import { actorHeading, clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { onRubicutaRamp } from './rubicutaApproach'
import { distance } from './terrain'

export const goatRoutes: Point[][] = [
  [
    { x: 146.65, y: 424.55 },
    { x: 145.85, y: 423.1 },
    { x: 146.2, y: 421.8 },
    { x: 147.3, y: 421.15 },
  ],
  [
    { x: 143.45, y: 432.7 },
    { x: 143.15, y: 433.85 },
    { x: 142.2, y: 434.85 },
    { x: 140.8, y: 435.65 },
  ],
]

export function slopeGround(point: Point) {
  return openGround(point) && !onRubicutaRamp(point)
}

function safeLedge(from: Point, focus: Point, route: Point[]) {
  const gap = distance(from, focus)
  return [...route]
    .reverse()
    .find(
      (point) => distance(point, focus) > gap + 0.35 && clearActorRoute(from, point, slopeGround),
    )
}

export function goatPatrol(route: Point[]) {
  const patrol = makeLocalPatrol(route, slopeGround)
  let alert = false
  let alarm = 0
  let refuge: Point | undefined

  function react(focus: Point, elapsed: number) {
    alarm += elapsed
    if (alarm > 0.42) {
      if (!refuge || distance(refuge, focus) < 1.65) refuge = safeLedge(patrol.point, focus, route)
      if (refuge) return patrol.move(refuge, { speed: 2.45, elapsed })
    }
    patrol.face(focus)
    return 0
  }

  return (focus: Point, elapsed: number) => {
    const near =
      distance(patrol.point, focus) < (alert ? 6.7 : 4.85) &&
      clearActorRoute(patrol.point, focus, openGround)
    if (near && !alert) {
      alarm = 0
      refuge = safeLedge(patrol.point, focus, route)
    }
    alert = near
    const moved = near ? react(focus, elapsed) : patrol.patrol({ speed: 0.82, elapsed }, 0.68)
    return { point: patrol.point, pose: patrol.pose(moved, elapsed, near) }
  }
}

export const swallowBends = [
  { x: 141.7, y: 432.25 },
  { x: 144.35, y: 428.15 },
]

export function swallowFlight(center: Point, index: number) {
  let phase = index * 2.55 + 0.18
  let point = center
  let yaw = Math.PI
  let evasive = 0

  return (focus: Point, elapsed: number) => {
    const gap = distance(focus, point)
    const near = gap < (evasive > 0.37 ? 4.75 : 3.65)
    evasive += (Number(near) - evasive) * (1 - Math.exp(-elapsed * 5.2))
    phase += elapsed * (1.85 + evasive * 0.95)
    const wave = Math.sin(phase)
    const next = offset(
      center,
      wave * (2.05 + evasive * 0.58),
      Math.cos(phase) * 1.1 + Math.sin(phase * 2) * 0.33,
    )
    const heading = distance(point, next) > 0.004 ? actorHeading(point, next) : yaw
    const turn = Math.atan2(Math.sin(heading - yaw), Math.cos(heading - yaw))
    point = next
    yaw = heading
    return {
      point,
      yaw,
      bank: Math.max(-0.65, Math.min(0.65, turn * 2.4)),
      height: 1.65 + index * 0.3 + evasive * 1.15 + Math.cos(phase * 2) * 0.42,
      flap: Math.max(0, Math.sin(phase * 1.5)) * (0.25 + 0.75 * evasive) + evasive * 0.21,
    }
  }
}
