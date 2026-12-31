import { expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import MoveList from '../components/fighting/FightMoveList.svelte'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import { auditBalance, moveCoverage } from './balanceAudit'
import { balancePairs, pressureSlots, trial, type Trial } from './balanceTrials'
import { moveResponse } from './moveResponse'
import { moveForSlot } from '@black-whale/clash/movesets'

vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return { page: readable({ url: new URL('http://localhost/fr/fighting'), data: {} }) }
})
const ids = FIGHTING_ROSTER.map((f) => f.id)
const pairs = balancePairs(ids)
const rows: Trial[] = pairs.flatMap(({ first, second }) =>
  pressureSlots.flatMap((slot) =>
    [first, second].map((fighter) => ({
      fighter,
      defender: fighter === first ? second : first,
      slot,
      hits: 3,
      maxCombo: 3,
      guardAt: 66,
      frame: 66,
      actionableFrames: 1,
    })),
  ),
)
it('requires exactly one of each direction and slot for every non-mirror pair', () => {
  expect(auditBalance(ids, rows)).toMatchObject({
    pass: true,
    fighters: 40,
    pairs: 780,
    trials: 3120,
  })
  expect(auditBalance(ids, [rows[1], ...rows.slice(1)]).pass).toBe(false)
  expect(auditBalance(ids, [...rows, rows[0]]).pass).toBe(false)
  expect(auditBalance(ids.slice(1), rows).pass).toBe(false)
})
it('flags missing guards, extra hits and excessive combos independently', () => {
  const broken = rows.slice()
  broken[0] = { ...rows[0], guardAt: null }
  broken[1] = { ...rows[1], hits: 4 }
  broken[2] = { ...rows[2], maxCombo: 7 }
  const report = auditBalance(ids, broken)
  expect(report.pass).toBe(false)
  expect(report.failures).toEqual(broken.slice(0, 3))
})
it.each(pressureSlots)('observes an actual first guard against %s', (slot) => {
  const result = trial(ids[0], ids[1], slot)
  expect(result.hits).toBe(3)
  expect(result.guardAt).toBe(result.frame)
})
it('does not silently assign a generic guard to an undocumented utility', () => {
  const move = moveForSlot('melody', 'neutralSpecial')!
  expect(moveResponse('melody', { ...move, id: 'unlisted' })).toBeNull()
  expect(moveResponse('melody', move)?.text[1]).toContain('ears')
})
it.each(['fr', 'en'] as const)(
  'renders every documented defense in %s including follow-ups',
  (language) => {
    for (const fighterId of ids) {
      const { body } = render(MoveList, { props: { fighterId, language } })
      const coverage = moveCoverage(fighterId)
      expect(body.match(/data-move-response=/g)?.length, fighterId).toBe(coverage.length)
      for (const entry of coverage)
        expect(body).toContain('data-move-response="' + entry.move + '"')
    }
  },
)
