import gates from './deckGates.json'

export type GateTest = keyof typeof gates.tests
type GateOptions = {
  exitSecond?: number
  checkSeconds?: number
  approach?: 'base' | 'direct'
  pace?: 'fast' | 'walk'
  speechWhileWalking?: boolean
}

// Latest possible crossing, not proof of an open bridge or permission.
// Equality allows reaching a threshold at the cut, not entering the next tier.
export function gateMargins(key: GateTest, options: GateOptions = {}) {
  const {
    exitSecond,
    checkSeconds = 0,
    approach = 'base',
    pace = 'fast',
    speechWhileWalking = false,
  } = options
  if (!Number.isInteger(checkSeconds) || checkSeconds < 0)
    throw new RangeError('Invalid checkpoint delay')
  const test = gates.tests[key]
  const speech = speechWhileWalking && test.start === '417.1' ? 0 : test.delay
  const cost = speech + test[pace] + checkSeconds
  return gates.cases.flatMap((cut, index) => {
    const { ranges, gaps } = cut[approach]
    const [lower, upper] = gaps[(test.start + '/' + test.end) as keyof typeof gaps]!
    let min = lower!,
      max = upper!
    if (exitSecond !== undefined) {
      if (
        !Number.isInteger(exitSecond) ||
        exitSecond < ranges['420.3'].lo ||
        exitSecond > ranges['420.3'].hi
      )
        return []
      // Fixing the exit introduces paths through midnight and the exit.
      const bounds = (id: keyof typeof ranges) => {
        const r = ranges[id]
        return {
          lo: Math.max(r.lo, exitSecond - r.maxElapsed),
          hi: Math.min(r.hi, exitSecond - r.minElapsed),
        }
      }
      const start = bounds(test.start as keyof typeof ranges)
      const end = bounds(test.end as keyof typeof ranges)
      min = Math.max(min, end.lo - start.hi)
      max = Math.min(max, end.hi - start.lo)
    }
    return [{ combination: index + 1, min: min - cost, max: max - cost }]
  })
}
