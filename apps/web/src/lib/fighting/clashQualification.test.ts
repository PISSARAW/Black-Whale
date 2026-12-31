import { writeFileSync } from 'node:fs'
import { it, expect } from 'vitest'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { auditBalance } from './balanceAudit'
import { balancePairs, pressureSlots, trial } from './balanceTrials'

it.runIf(Boolean(process.env.CLASH_MATRIX))(
  'qualifies grounded pressure in both directions for every distinct pair',
  () => {
    const ids = FIGHTING_ROSTER.map((f) => f.id)
    const rows = balancePairs(ids).flatMap(({ first, second }) =>
      pressureSlots.flatMap((slot) => [trial(first, second, slot), trial(second, first, slot)]),
    )
    const report = auditBalance(ids, rows)
    writeFileSync(process.env.CLASH_MATRIX!, JSON.stringify({ report, rows }))
    expect(report.pass).toBe(true)
  },
  900000,
)
