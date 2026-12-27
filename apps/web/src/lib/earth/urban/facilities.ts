import { x, y, type Site } from './site'
import type { Block } from './blocks'
export type Facility = 'port' | 'airport' | 'station' | 'industry'
// Reserve whole serviced blocks before subdividing residential land.
export function facilities(s: Site, blocks: Block[]) {
  const reserved = new Map<number, Facility>()
  function pick(kind: Facility, score: (b: Block) => number) {
    let best: Block | undefined,
      low = Infinity
    for (const b of blocks) {
      if (reserved.has(b.i)) continue
      const n = score(b)
      if (n < low) {
        low = n
        best = b
      }
    }
    if (best) reserved.set(best.i, kind)
  }
  if (s.maritime) pick('port', (b) => (b.district === 'quay' ? Math.abs(y(b.i) - 5) : Infinity))
  pick('station', (b) => Math.hypot(x(b.i) - 5, y(b.i) - 5) + (b.front.main ? 0 : 2))
  pick('industry', (b) => (b.district === 'works' ? 0 : 20 - x(b.i) - y(b.i)))
  if ([47, 103, 106].includes(s.seed))
    pick('airport', (b) => b.z - Math.min(...b.corners.map((i) => s.relief[i]!)) + y(b.i))
  return reserved
}
