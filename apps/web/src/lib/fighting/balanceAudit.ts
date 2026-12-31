import { balancePairs, pressureSlots, type Trial } from './balanceTrials'
import { movesetFor } from '@black-whale/clash/movesets'
import { moveResponse } from './moveResponse'
import type { FighterId } from '@black-whale/clash/types'

export function moveCoverage(id: FighterId) {
  const set = movesetFor(id)
  if (!set) return []
  const moves = [
    ...set.moves,
    ...(set.signatureOpening ? [set.signatureOpening] : []),
    ...(set.followUps ?? []).map((entry) => entry.move),
  ]
  return moves.map((move) => {
    const response = moveResponse(id, move)
    return {
      fighter: id,
      move: move.id,
      response,
      covered: Boolean(response?.text[0]?.trim() && response.text[1]?.trim()),
    }
  })
}

function valid(row: Trial) {
  return (
    row.hits === 3 &&
    row.maxCombo > 0 &&
    row.maxCombo <= 6 &&
    row.guardAt !== null &&
    row.guardAt > 0 &&
    row.guardAt <= 180 &&
    row.guardAt === row.frame
  )
}
function key(row: Pick<Trial, 'fighter' | 'defender' | 'slot'>) {
  return [row.fighter, row.defender, row.slot].join('/')
}
export function auditBalance(ids: readonly FighterId[], rows: Trial[]) {
  const pairs = balancePairs(ids)
  const expected = pairs.flatMap(({ first, second }) =>
    pressureSlots.flatMap((slot) => [
      key({ fighter: first, defender: second, slot }),
      key({ fighter: second, defender: first, slot }),
    ]),
  )
  const seen = new Set(rows.map(key))
  const missing = expected.filter((k) => !seen.has(k))
  const failures = rows.filter((row) => !valid(row))
  const coverage = ids.map(moveCoverage)
  const moves = coverage.flat()
  const uncovered = moves.filter((move) => !move.covered)
  const complete =
    ids.length === 40 && new Set(ids).size === 40 && coverage.every((group) => group.length > 0)
  const pass =
    complete &&
    !missing.length &&
    !failures.length &&
    !uncovered.length &&
    rows.length === expected.length
  return {
    pass,
    fighters: ids.length,
    pairs: pairs.length,
    trials: rows.length,
    techniques: moves.length,
    missing,
    failures,
    uncovered,
    moves,
  }
}
