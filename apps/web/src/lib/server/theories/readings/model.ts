import type { AtomicHypothesis } from '../atoms/model'

export type Verdict = 'supported' | 'contradicted' | 'undecided'
export type Reference = number | 'volume-0'
type Reading = {
  verdict: Verdict
  chapters: Reference[]
  reason: AtomicHypothesis['claim']
}
export type ReadingIndex = Record<string, Reading[]>

function reading(verdict: Verdict) {
  return (chapters: Reference[], fr: string, en: string): Reading => ({
    verdict,
    chapters,
    reason: { fr, en },
  })
}
export const supported = reading('supported')
export const contradicted = reading('contradicted')
export const undecided = reading('undecided')
