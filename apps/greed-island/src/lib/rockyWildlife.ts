import { rockyArea, type Point } from '@black-whale/island-kit/geography'
import { clearActorRoute, makeLocalPatrol, nearbyActorGround, openGround } from './localPatrol'
import { offset } from '@black-whale/island-kit/placeLayout'
import { besideRock, rockyOutcrops } from './rockyOutcrops'
import { distance } from './terrain'

type Shift = readonly [number, number]
type Habitat = {
  route: readonly Shift[]
  mode: 'guard' | 'flee' | 'bounce' | 'hide' | 'watch'
  pace: number
  sight: number
}

const habitats = {
  '527': {
    route: [
      [0.7, -9.25],
      [-0.25, -10.65],
      [-1.95, -10.55],
      [-3.65, -9.95],
    ],
    mode: 'guard',
    pace: 0.95,
    sight: 6.7,
  },
  '585': {
    route: [
      [1.05, -4.05],
      [1.55, -2.55],
      [1.68, -1.65],
      [2.05, -0.55],
    ],
    mode: 'flee',
    pace: 1.22,
    sight: 4.5,
  },
  '673': {
    route: [
      [1.1, 0.5],
      [2.62, 0.4],
      [2.75, 1.12],
      [0.7, 1.18],
    ],
    mode: 'bounce',
    pace: 1.2,
    sight: 3.5,
  },
  '697': {
    route: [
      [-1.9, 0.15],
      [-2.4, -1.35],
      [-2.4, -2.35],
      [-3.1, -2.8],
    ],
    mode: 'hide',
    pace: 0.86,
    sight: 3.8,
  },
  'rat-armure': {
    route: [
      [0, 0],
      [-0.15, -0.8],
      [-0.1, -1.4],
    ],
    mode: 'watch',
    pace: 0.85,
    sight: 3,
  },
} satisfies Record<string, Habitat>

export type RockyCreature = keyof typeof habitats
const recognized = new Set<string>(Object.keys(habitats))
const rocks = rockyOutcrops()

export function isRockyCreature(id: string): id is RockyCreature {
  return recognized.has(id)
}

function creatureGround(point: Point) {
  return openGround(point) && !besideRock(point, rocks, 0.28)
}

function retreatPoint(from: Point, focus: Point, route: Point[]) {
  const currentGap = distance(from, focus)
  const choices = route.filter(
    (point) =>
      distance(focus, point) > currentGap + 0.15 &&
      distance(from, point) < 3.6 &&
      clearActorRoute(from, point, creatureGround),
  )
  return choices.sort((a, b) => distance(b, focus) - distance(a, focus))[0]
}

export function rockyCreature(id: RockyCreature, anchor: Point) {
  const habitat = habitats[id]
  const origin = id.startsWith('rat') ? anchor : rockyArea
  const path = habitat.route.map((shift) => offset(origin, ...shift))
  const start = nearbyActorGround(path[0], creatureGround) ?? anchor
  const patrol = makeLocalPatrol([start, ...path.slice(1)], creatureGround)
  let watching = false
  let response = 0
  let destination: Point | undefined

  function reactionTarget(focus: Point) {
    if (habitat.mode === 'guard') return distance(patrol.home, focus) < 7.5 ? focus : undefined
    if (habitat.mode === 'watch') return
    return retreatPoint(patrol.point, focus, path)
  }

  function react(focus: Point, elapsed: number) {
    response += elapsed
    const { mode } = habitat
    const target = mode === 'guard' ? reactionTarget(focus) : destination
    const speed = mode === 'bounce' ? 3.3 : mode === 'guard' ? 1.5 : 1.65
    if (target && response > 0.27 && clearActorRoute(patrol.point, target, creatureGround)) {
      const moved = patrol.move(target, { speed, elapsed }, mode === 'guard' ? 2.2 : 0)
      if (moved > 0) return moved
    }
    patrol.face(focus)
    return 0
  }

  return (focus: Point, elapsed: number, hold = false) => {
    const gap = distance(patrol.point, focus)
    const close =
      gap < habitat.sight + (watching ? 1.5 : 0) &&
      clearActorRoute(patrol.point, focus, creatureGround)
    if (close && !watching) destination = reactionTarget(focus)
    if (!close) response = 0
    watching = close
    if (hold) patrol.face(focus)
    const moved = hold
      ? 0
      : watching
        ? react(focus, elapsed)
        : patrol.patrol({ speed: habitat.pace, elapsed }, 0.35)
    return { point: patrol.point, pose: patrol.pose(moved, elapsed, watching) }
  }
}
