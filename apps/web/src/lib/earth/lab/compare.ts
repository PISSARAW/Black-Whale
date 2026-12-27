import { distance, type Site } from './distances'
import { travel, type Budget } from './transport'
import { direction } from './bearings'
import { scan } from './zones'
export type Scenario = Budget & { tolerance: number }
export function compare(site: Site, a: Scenario, b: Scenario) {
  const rules = (s: Scenario) => [...distance(site, s.tolerance), ...direction(site), ...travel(s)]
  const extent = (site.km || 100) * 1.5
  const first = rules(a),
    second = rules(b)
  const left = scan(first, extent),
    right = scan(second, extent)
  const cells = left.map((v, i) => ({
    ...v,
    other: right[i]!,
    mask: Number(v.allowed) + 2 * Number(right[i]!.allowed),
  }))
  return {
    cells,
    first,
    second,
    extent,
    counts: [1, 2, 3].map((mask) => cells.filter((v) => v.mask === mask).length),
  }
}
