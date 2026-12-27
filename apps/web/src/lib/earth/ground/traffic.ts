import type { City } from '../urban/city'
import { population, position } from './crowd'
import { network } from './network'
export function traffic(city: City) {
  const people = population(city),
    g = network(city.roads)
  const stops = city.pads.filter((p) => p.facility).map((p) => p.block.front.a)
  const line = g.path(stops[0]!, stops.at(-1)!)
  const fleet = people
    .slice(0, city.s.village ? 0 : 6)
    .map((a, i) => ({ ...a, path: i === 0 && line.length > 1 ? line : a.path, speed: 6 + i * 0.6 }))
  return (t: number) => ({
    walkers: people.map((a, i) => ({ ...position(a, t, i % 2 ? 2 : -2), color: a.color })),
    vehicles: fleet.map((a, i) => ({
      ...position(a, t - Math.min(4, t % 20), i % 2 ? 0.72 : -0.72),
      color: i ? '#b8b6a4' : '#e0ad4a',
      bus: i === 0,
    })),
  })
}
