import { it, expect } from 'vitest'
import { theShip } from './blueprint'
import { walkAudit, stalled } from './walkAudit'
it('reports directed candidates separately from stalls', () => {
  const rows = walkAudit(theShip())
  expect(rows).toHaveLength(434)
  expect(rows.filter((r) => r.graphCandidate)).toHaveLength(432)
  expect(rows.flatMap((r) => r.doors)).toHaveLength(1022)
  expect(rows.flatMap((r) => r.doors).filter((d) => d.narrow)).toHaveLength(
    2 *
      Array.from(theShip().plans.values())
        .flatMap((p) => p.doorways)
        .filter((d) => Math.hypot(d.end[0] - d.start[0], d.end[1] - d.start[1]) < 1.5).length,
  )
  console.info(
    'Spawn review',
    rows.filter((r) => r.unsafe).map((r) => r.id),
  )
  const s = { tier: 'test', mode: 'walk', yaw: 0, at: [0, 0] as [number, number] }
  expect(stalled(s)).toBe(false)
  expect(stalled({ ...s, from: s.at, target: [1, 0] })).toBe(true)
})
