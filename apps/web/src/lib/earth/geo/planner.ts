import { network, drive } from './roads'
import { inspect } from './constraints'
import { region } from '../nature/region'
import { profile } from './profile'
import { estimate, type Rules } from './transit'
import { leg } from './sphere'
import type { Atlas, XY } from '../types'
function alternatives(a: XY, b: XY, outer: boolean) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1]
  const paths = [leg(a, b, { count: 64, outer })]
  for (const k of [0.1, -0.1, 0.25, -0.25, 0.5, -0.5]) {
    const via: XY = [a[0] + dx / 2 + dy * k, a[1] + dy / 2 - dx * k]
    const path = [
      ...leg(a, via, { count: 32, outer }),
      ...leg(via, b, { count: 32, outer }).slice(1),
    ]
    if (path.every((p) => p.every((n) => n >= 0 && n <= 1))) paths.push(path)
  }
  return paths
}
export function plan(atlas: Atlas, points: XY[], rules: Rules) {
  if (points.length < 2 || points.length > 12) return
  const classify = inspect(atlas),
    layers = region(atlas).layers,
    graph = rules.mode === 'road' ? network(atlas) : undefined
  function evaluate(path: XY[]) {
    return estimate({ ...profile(path, layers, atlas.outer), ...classify(path) }, rules)
  }
  const route: XY[] = [points[0]!]
  let detours = 0
  for (const [i, b] of points.slice(1).entries()) {
    const a = points[i]!
    if (graph) {
      const road = drive(graph, a, b)
      if (!road) return
      route.push(...road.slice(1))
      continue
    }
    const list = alternatives(a, b, atlas.outer).map(evaluate)
    const best = list.reduce((x, y) => ((y.hours ?? Infinity) < (x.hours ?? Infinity) ? y : x))
    if (best !== list[0]) detours++
    route.push(...best.points.slice(1))
  }
  return { ...evaluate(route), detours }
}
