import { aspect, type Point } from '@black-whale/island-kit/geography'
import { actorHeading, clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { soufrabiCoastStones } from './soufrabiApproach'
import { distance } from './terrain'
import { coastDistance } from './terrainField'

function coastalGround(point: Point) {
  return (
    openGround(point) &&
    coastDistance(point) < 6.4 &&
    !soufrabiCoastStones.some((stone) => distance(stone, point) < 0.68)
  )
}

export function shorePoint(y: number, depth: number) {
  for (let x = 267; x < 298; x += 0.12) {
    const point = { x, y }
    if (coastDistance(point) <= depth) return point
  }
  return { x: 298, y }
}

function beachRoute(y: number, spread: number) {
  return [y, y + spread, y + spread * 1.8].flatMap((row) =>
    [1.32, 2.25, 3.4, 4.1]
      .map((depth) => shorePoint(row, depth))
      .filter(coastalGround)
      .slice(0, 1),
  )
}

export function crabPatrol(y: number, direction: number) {
  const route = beachRoute(y, direction)
  if (route.length < 2) return
  const walker = makeLocalPatrol(route, coastalGround)
  let alert = false
  let pause = 0
  let shelter: Point | undefined

  function retreatFrom(focus: Point) {
    const gap = distance(walker.point, focus)
    return [...route]
      .sort((a, b) => distance(b, focus) - distance(a, focus))
      .find(
        (target) =>
          distance(target, focus) > gap + 0.3 &&
          clearActorRoute(walker.point, target, coastalGround),
      )
  }

  return (focus: Point, elapsed: number) => {
    const near = distance(walker.point, focus) < (alert ? 3.4 : 2.6)
    if (near && !alert) {
      pause = 0.28
      shelter = retreatFrom(focus)
    }
    alert = near
    pause = Math.max(0, pause - elapsed)
    if (near && pause > 0) walker.face(focus)
    const pace = { elapsed, speed: near ? 1.9 : 0.58 }
    const moved = near
      ? shelter && pause === 0
        ? walker.move(shelter, pace)
        : 0
      : walker.patrol(pace, 0.2)
    return { point: walker.point, pose: walker.pose(moved, elapsed, near) }
  }
}

function aboveShore(from: Point, to: Point, t: number) {
  const smooth = t * t * (3 - 2 * t)
  return { x: from.x + (to.x - from.x) * smooth, y: from.y + (to.y - from.y) * smooth }
}

export function gullPatrol(perch: Point, side: number) {
  const sea = offset(shorePoint(perch.y, -0.65), 6.6, side * 0.8)
  const circle = (angle: number) =>
    offset(sea, -3.4 * Math.cos(angle), side * 4.7 * Math.sin(angle))
  let point = perch
  let yaw = Math.PI / 2
  let stage: 'rest' | 'lift' | 'circle' | 'land' = 'rest'
  let time = 0

  function fly(focus: Point) {
    const t = Math.min(1, time / 1.45)
    if (stage === 'lift') {
      if (t === 1) {
        stage = 'circle'
        time = 0
      }
      return { next: aboveShore(perch, circle(0), t), height: 4.1 * t ** 1.25, wing: 1 }
    }
    if (stage === 'land') {
      if (t === 1) {
        stage = 'rest'
        time = 0
      }
      return { next: aboveShore(circle(0), perch, t), height: 4.1 * (1 - t), wing: 1 - t * 0.65 }
    }
    const turn = 6.6 + (side + 1) * 0.75
    if (time >= turn && distance(focus, perch) > 8) {
      stage = 'land'
      time = 0
    }
    const angle = 2 * Math.PI * Math.min(1, time / turn)
    if (time >= turn) time = 0
    return { next: circle(angle), height: 4.1 + Math.sin(angle * 2) * 0.35, wing: 0.5 }
  }

  return (focus: Point, elapsed: number) => {
    time += elapsed
    if (stage === 'rest' && distance(focus, perch) < 5.3) {
      stage = 'lift'
      time = 0
    }
    if (stage === 'rest') {
      if (distance(focus, perch) < 9) yaw = actorHeading(perch, focus)
      return { point, yaw, height: 0, wing: 0 }
    }
    const { next, height, wing } = fly(focus)
    if (distance(point, next) > 0.003) yaw = actorHeading(point, next)
    point = next
    return { point, yaw, height, wing }
  }
}

function openWater(point: Point) {
  return coastDistance(point) < -0.68
}

export function shoalPatrol(y: number) {
  const route = [y, y + 3.9, y + 7.3].map((row) => shorePoint(row, -2.05))
  const swimmer = makeLocalPatrol(route, openWater)
  let flee: Point | undefined
  let alarm = 0

  return (focus: Point, elapsed: number) => {
    const near = distance(focus, swimmer.point) < 7 && openGround(focus)
    alarm = Math.max(0, alarm - elapsed)
    if (near && alarm === 0) {
      const deeper = offset(swimmer.point, 3.4, focus.y <= swimmer.point.y ? 1.4 : -1.4)
      flee = clearActorRoute(swimmer.point, deeper, openWater) ? deeper : undefined
      alarm = 1.7
    }
    const moved =
      flee && alarm > 0
        ? swimmer.move(flee, { elapsed, speed: 2.6 })
        : swimmer.patrol({ elapsed, speed: 0.9 }, 0.12)
    return { point: swimmer.point, pose: swimmer.pose(moved, elapsed, alarm > 0) }
  }
}

export function swimmingPoint(
  point: Point,
  yaw: number,
  { forward, sideways }: { forward: number; sideways: number },
) {
  const x = point.x + Math.sin(yaw) * forward + Math.cos(yaw) * sideways
  const y = point.y + (Math.cos(yaw) * forward - Math.sin(yaw) * sideways) * aspect
  const candidate = { x, y }
  return openWater(candidate) ? candidate : point
}
