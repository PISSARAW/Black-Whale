import type { TierPlan } from './blueprint'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { WalkExit } from './walkExits'
import { distance, floorRoute } from './floorRoute'
import { angleGap } from './reporting'

export interface WalkChoice {
  exit: WalkExit
  range: number
  bearing: number
}

export function pathLength(start: Vec2, path: readonly Vec2[]) {
  let length = 0
  let from = start
  for (const at of path) {
    length += distance(from, at)
    from = at
  }
  return length
}

// Aim along the first few metres of a detour, even if the door itself
// is behind a wall or on the other side of a row of tables.
function firstBearing(from: Vec2, route: Vec2[], exit: WalkExit) {
  const at = route.find((p) => distance(from, p) >= 2.5) ?? exit.at
  return Math.atan2(at[0] - from[0], from[1] - at[1])
}

export function walkChoices(plan: TierPlan, from: Vec2, exits: WalkExit[]) {
  const choices: WalkChoice[] = []
  for (const exit of exits) {
    const path = floorRoute(plan, from, exit.at)
    if (!path.length && distance(from, exit.at) >= 0.1) continue
    choices.push({ exit, range: pathLength(from, path), bearing: firstBearing(from, path, exit) })
  }
  return choices.sort((a, b) => a.range - b.range)
}

export function primaryDirection(choices: WalkChoice[], heading: number) {
  const ranked = choices.map((item) => {
    const angle = angleGap(item.bearing, -heading)
    const score = Math.abs(angle) + Math.min(item.range, 100) * 0.009
    return { ...item, angle, score }
  })
  return ranked.sort((a, b) => a.score - b.score).slice(0, 1)
}
