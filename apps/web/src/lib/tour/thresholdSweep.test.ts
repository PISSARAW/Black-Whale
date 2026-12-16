import { SurfaceWalker } from './SurfaceWalker'
import { it, expect } from 'vitest'
import { theShip } from './blueprint'
import { walkAudit } from './walkAudit'
import { VISITOR_RADIUS } from './navigation'
import type { Doorway, Vec2 } from './types'

function probe(d: Doorway, offset: number, side: number): Vec2 {
  const dx = (d.end[0] - d.start[0]) / d.width,
    dz = (d.end[1] - d.start[1]) / d.width
  const lateral = offset * Math.min(0.3, (d.width / 2 - VISITOR_RADIUS) * 0.7)
  return [
    (d.start[0] + d.end[0]) / 2 + dx * lateral - dz * side,
    (d.start[1] + d.end[1]) / 2 + dz * lateral + dx * side,
  ]
}

it('checks clearance on both sides of every opening with three approach offsets', () => {
  const failures: string[] = []
  let probes = 0
  for (const plan of theShip().plans.values())
    for (const d of plan.doorways) {
      const walker = new SurfaceWalker()
      for (const offset of [-1, 0, 1])
        for (const side of [-0.55, 0.55]) {
          const from = probe(d, offset, side),
            to = probe(d, 0, -side)
          walker.reset(plan, from)
          const at = walker.move(plan, { from, to, extras: [], ghost: false })
          probes++
          if (Math.hypot(at[0] - to[0], at[1] - to[1]) > 0.35)
            failures.push(d.a + ' / ' + d.b + ' ' + offset + ' ' + side)
        }
    }
  expect(probes).toBe(3066)
  expect(failures).toEqual([])
})
it('keeps spawn shoulders clear of obstacles', () => {
  expect(
    walkAudit(theShip())
      .filter((r) => r.unsafe)
      .map((r) => r.id),
  ).toEqual([])
})
