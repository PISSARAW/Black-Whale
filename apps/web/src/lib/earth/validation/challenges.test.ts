import { it, expect } from 'vitest'
import { edition, limits } from './edition'
import { bank, round } from '../practice/round'
import { answer, start, next, score } from '../practice/session'
import { names } from '../bridge/index.server'
it.each(limits)('checks a week of challenge decks and progress eligibility at %s', (cap) => {
  const { atlas, journey } = edition(cap)
  const ids = names(atlas, journey),
    pool = bank(atlas)
  for (let day = 0; day < 7; day++) {
    const deck = round(pool, 20800 + day)
    let session = start(deck)
    for (const q of deck) {
      expect(ids.has(q.place), q.place).toBe(true)
      expect(q.choices.filter((c) => c.id === q.answer)).toHaveLength(1)
      expect(new Set(q.choices.map((c) => c.label)).size).toBe(q.choices.length)
      session = next(answer(session, q.answer))
    }
    expect(score(session)).toBe(Math.min(5, pool.length))
  }
})
