import type { AtomicHypothesis } from '../atoms/model'

export type Verdict = 'supported' | 'contradicted' | 'undecided'
export type Reference = number | 'volume-0'
type Reading = {
  verdict: Verdict
  chapters: Reference[]
  reason: AtomicHypothesis['claim']
  objection: AtomicHypothesis['claim']
}
export type ReadingIndex = Record<string, Reading[]>

// Both sides refer to the same scenes. A later objection needs a new dated
// reading so it cannot change the case visible at an earlier chapter.
function reading(verdict: Verdict) {
  return (chapters: Reference[], fr: string, en: string) => ({
    withObjection(objectionFr: string, objectionEn: string): Reading {
      return {
        verdict,
        chapters,
        reason: { fr, en },
        objection: { fr: objectionFr, en: objectionEn },
      }
    },
  })
}
export const supported = reading('supported')
export const contradicted = reading('contradicted')
export const undecided = reading('undecided')
