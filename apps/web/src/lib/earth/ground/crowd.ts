import type { City } from '../urban/city'
import { network } from './network'
import { node, scale } from './metres'
export function population(city: City) {
  const graph = network(city.roads)
  const ids = [...graph.links.keys()]
  return Array.from({ length: 34 }, (_, i) => {
    const a = ids[Math.floor(city.s.random(44 + i) * ids.length)]!,
      b = ids[(ids.indexOf(a) + i + 9) % ids.length]!
    const path = graph.path(a, b)
    return {
      path,
      speed: 1 + city.s.random(i) * 0.68,
      phase: city.s.random(90 + i),
      color: ['#be7944', '#6786a9', '#669576', '#a05a71'][i % 4]!,
    }
  })
}
export type Agent = ReturnType<typeof population>[number]
export function position(agent: Agent, seconds: number, lane: number) {
  const span = agent.path.length - 1
  const cycle = ((seconds * agent.speed) / scale + agent.phase * span * 2) % (span * 2)
  const t = Math.min(cycle, span * 2 - cycle),
    i = Math.min(span - 1, Math.floor(t))
  const a = node(agent.path[i]!),
    b = node(agent.path[i + 1]!)
  return { x: a.x + (b.x - a.x) * (t - i) + lane, z: a.z + (b.z - a.z) * (t - i) + lane }
}
