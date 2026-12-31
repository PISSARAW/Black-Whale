import type { Point } from '@black-whale/island-kit/geography'
import { actorHeading, clearActorRoute, makeLocalPatrol, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { distance } from './terrain'

export const pigeonSites = [
  { x: 178.3, y: 183.85 },
  { x: 182.95, y: 186.15 },
  { x: 185.65, y: 181.15 },
]
const feedingSpots: [number, number][] = [
  [-0.58, 0.1],
  [0.35, -0.5],
  [0.45, 0.56],
]
const spread = 0.085

function feedingGround(site: Point) {
  return feedingSpots.map(([x, z], index) => {
    const start = offset(site, x, z)
    const path = [
      start,
      offset(start, 0.32 - index * 0.2, 0.47),
      offset(start, 0.4 - index * 0.35, -0.12),
    ]
    return makeLocalPatrol(path, openGround)
  })
}

function landingSite(focus: Point, from: Point) {
  return pigeonSites
    .filter(
      (site) =>
        site !== from && distance(site, focus) > 4.4 && clearActorRoute(from, site, openGround),
    )
    .sort((a, b) => distance(b, focus) - distance(a, focus))[0]
}

function flightMotion(from: Point, to: Point, progress: number) {
  const point = {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
  }
  const height = Math.sin(progress * Math.PI) ** 0.8 * 1.65
  return {
    point,
    height,
    flying: progress > 0 && progress < 1,
    yaw: actorHeading(from, to),
    stride: 0,
    speed: 0,
    alert: true,
  }
}

type Flight = { site: Point; elapsed: number; duration: number; from: Point[] }

export function pigeonFlock() {
  let site = pigeonSites[0]
  let birds = feedingGround(site)
  let flight: Flight | undefined
  let listening = 0
  let settled = 0

  function fly(trip: Flight, elapsed: number) {
    trip.elapsed += elapsed
    const poses = trip.from.map((point, index) => {
      const progress = Math.max(0, Math.min(1, (trip.elapsed - index * spread) / trip.duration))
      return flightMotion(point, offset(trip.site, ...feedingSpots[index]), progress)
    })
    if (trip.elapsed >= trip.duration + (birds.length - 1) * spread) {
      site = trip.site
      birds = feedingGround(site)
      flight = undefined
      settled = 0.8
    }
    return poses
  }

  return (focus: Point, elapsed: number) => {
    if (flight) return fly(flight, elapsed)
    settled = Math.max(0, settled - elapsed)
    const near = birds.some(
      ({ point }) => distance(point, focus) < 3.85 && clearActorRoute(point, focus, openGround),
    )
    listening = near ? listening + elapsed : 0
    if (listening > 0.17 && settled === 0) {
      const target = landingSite(focus, site)
      if (target) {
        flight = {
          site: target,
          duration: Math.max(0.75, distance(site, target) / 5.2),
          elapsed: 0,
          from: birds.map(({ point }) => point),
        }
        listening = 0
      }
    }
    return birds.map((bird, index) => {
      if (near) bird.face(focus)
      const moved = near ? 0 : bird.patrol({ speed: 0.52, elapsed }, 0.85 + index * 0.16)
      return { point: bird.point, ...bird.pose(moved, elapsed, near), height: 0, flying: false }
    })
  }
}
