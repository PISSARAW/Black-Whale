import type { Theory, Revision } from '../registry'
import type { Reading } from '../fans/readings'
import type { Coin } from './model'
import { sources } from './sources'
import { group0 } from './group0'
import { group1 } from './group1'
import { group2 } from './group2'
import { group3 } from './group3'
import { group4 } from './group4'

const coins = [...group0, ...group1, ...group2, ...group3, ...group4]
export const coinIds = coins.map((c) => c.id)
const topic = { fr: 'Les monnaies de Zhang Lei', en: 'Zhang Lei’s coins' }
function revision(c: Coin): Revision {
  const {
    title,
    chapter,
    summary,
    test,
    actors,
    premise,
    startSeconds,
    condition,
    check,
    limit,
    objection,
  } = c
  const refs = sources[c.key].map((s) =>
    s.platform === 'YouTube' && startSeconds ? { ...s, startSeconds } : s,
  )
  return {
    title,
    chapter,
    topic,
    sources: refs,
    summary: { fr: premise.fr + ' ' + summary.fr, en: premise.en + ' ' + summary.en },
    coinReview: { condition, check, limit, objection },
    hypotheses: [{ id: 'claim', claim: title, test, actors }],
  }
}
export const coinTheories: Theory[] = coins.map((c) => ({ id: c.id, versions: [revision(c)] }))
export const coinEvidence: (Reading & { id: string })[] = coins.map((c) => ({
  id: c.id,
  since: c.chapter,
  effect: 'context',
  abilities: ['zhanglei-guardian-coins'],
  eventId:
    c.key === 'guard'
      ? 'ch-417-onior-s-private-bridge-explains-zhang-lei-s-escape'
      : 'ch-390-coventoba-and-tenftory-continue-examining-zhang-lei-s-coin',
  reason: c.objection,
}))
