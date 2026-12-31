import type { Point } from '@black-whale/island-kit/geography'
import { actorHeading } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { dock } from './portDock'
import { distance } from './terrain'

export function cormorantSites() {
  const { edge, height } = dock()
  return [
    {
      perch: offset(edge, -3.1, -1.14),
      level: height + 0.9,
      water: offset(edge, -6.8, -2.35),
      turn: -1,
    },
    {
      perch: offset(edge, -2.2, 1.14),
      level: height + 0.9,
      water: offset(edge, -7.5, 1.7),
      turn: 1,
    },
  ]
}

type Site = ReturnType<typeof cormorantSites>[number]
type Pose = {
  point: Point
  level: number
  yaw: number
  wing: number
  flying: boolean
  swimming: boolean
}
type Phase = 'perch' | 'leave' | 'swim' | 'return'

function flight(from: Pose, to: Pose, fraction: number) {
  const t = fraction * fraction * (3 - 2 * fraction)
  return {
    point: {
      x: from.point.x + (to.point.x - from.point.x) * t,
      y: from.point.y + (to.point.y - from.point.y) * t,
    },
    level: from.level + (to.level - from.level) * t + Math.sin(Math.PI * fraction) * 0.93,
    yaw: actorHeading(from.point, to.point),
    wing: 1,
    flying: true,
    swimming: false,
  }
}

export function portCormorant(site: Site, seaLevel: number) {
  const { perch, level, water, turn } = site
  const baseYaw = actorHeading(perch, water)
  const resting: Pose = {
    point: perch,
    level,
    yaw: baseYaw,
    wing: 0,
    flying: false,
    swimming: false,
  }
  const afloat: Pose = {
    point: water,
    level: seaLevel - 0.2,
    yaw: baseYaw,
    wing: 0,
    flying: false,
    swimming: true,
  }
  let pose = resting
  let phase: Phase = 'perch'
  let clock = 0
  let noticing = 0
  let takeoff = afloat

  function swim(focus: Point) {
    const theta = clock * 0.85
    const point = offset(water, (Math.cos(theta) - 1) * 1.02, Math.sin(theta) * 0.95 * turn)
    const next = offset(
      point,
      Math.cos(theta) - Math.cos(theta - 0.13),
      Math.cos(theta) * 0.13 * turn,
    )
    const close = distance(focus, point) < 5
    const dive = Math.max(0, Math.sin(clock * (close ? 2.45 : 1.45) - 1.1)) ** 9
    return { ...afloat, point, yaw: actorHeading(point, next), level: afloat.level - 0.37 * dive }
  }

  function transition(next: Phase) {
    phase = next
    clock = 0
    noticing = 0
  }

  function fly(from: Pose, to: Pose, { duration, next }: { duration: number; next: Phase }) {
    const pose = flight(from, to, Math.min(1, clock / duration))
    if (clock >= duration) transition(next)
    return pose
  }

  return (focus: Point, elapsed: number) => {
    clock += elapsed
    const gap = distance(perch, focus)
    switch (phase) {
      case 'perch':
        noticing = gap < 4.0 ? noticing + elapsed : 0
        pose = {
          ...resting,
          wing: noticing > 0 ? 0.26 : Math.max(0, Math.sin(clock * 0.85 + turn)) ** 4 * 0.66,
        }
        if (noticing > 0.28) transition('leave')
        break
      case 'leave':
        pose = fly(resting, afloat, { duration: 0.92, next: 'swim' })
        break
      case 'swim':
        pose = swim(focus)
        if (clock > 2.8 && gap > 6.4) {
          takeoff = pose
          transition('return')
        }
        break
      case 'return':
        pose = fly(takeoff, resting, { duration: 1.32, next: 'perch' })
        break
    }
    return pose
  }
}
