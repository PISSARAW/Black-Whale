import { FIGHTING_ROSTER } from '../packages/clash/src/lib/fighting/roster'
import { balancePairs, pressureSlots, trial } from '../apps/web/src/lib/fighting/balanceTrials'
const ids = FIGHTING_ROSTER.map((f) => f.id)
const [index, count] = process.argv.slice(2).map(Number)
const pairs = balancePairs(ids).filter((_, i) => i % count === index)
const rows = pairs.flatMap(({ first, second }) =>
  pressureSlots.flatMap((slot) => [trial(first, second, slot), trial(second, first, slot)]),
)
process.stdout.write(JSON.stringify(rows))
