import { hash } from '../nature/field'
import type { City } from '../urban/city'
import { local, node } from './metres'

// Keep sightlines and footpaths from each street to its entrances clear.
export function planting(city: City) {
  const homes = local(city)
  const points = []
  for (const { a, b } of city.roads) {
    const p = node(a),
      q = node(b)
    for (const t of [0.18, 0.52, 0.83]) {
      const seed = hash(a + t * 100, b)
      if (seed < 0.25) continue
      const x = p.x + (q.x - p.x) * t + (q.x === p.x ? 4 : 0)
      const z = p.z + (q.z - p.z) * t + (q.z === p.z ? 4 : 0)
      const blocked = homes.some(
        (h) => Math.abs(h.approach.x - x) < 5 && Math.abs(h.approach.z - z) < 5,
      )
      if (!blocked) points.push({ x, z, seed })
    }
  }
  return city.s.village ? points.concat(forest(city)) : points
}
function forest(city: City) {
  const points = []
  for (const pad of city.pads) {
    if (pad.houses.length) continue
    const origin = node(pad.block.i)
    for (let i = 0; i < 18; i++) {
      const n = pad.block.i * 20 + i
      points.push({
        x: origin.x + 6 + 28 * hash(n, 17),
        z: origin.z + 6 + 28 * hash(n, 21),
        seed: hash(n, 99),
      })
    }
  }
  for (let i = 0; i < 1800; i++) {
    const x = hash(i, 138) * 860 - 230,
      z = hash(i, 139) * 860 - 230
    if (city.s.maritime && x < 82) continue
    if (Math.max(Math.abs(x - 200), Math.abs(z - 200)) < 206) continue
    points.push({ x, z, seed: hash(i, 141) })
  }
  return points
}
