import { it, expect, vi, afterEach } from 'vitest'
import { render } from 'svelte/server'
import { catalogue } from '../catalogue.server'
import { bank, round, today } from './round'
import { answer, next, start, score, mistakes } from './session'
import { award, visible, rank } from './progress'
import Quiz from './Quiz.svelte'
import Notebook from '../bridge/Notebook.svelte'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))

afterEach(() => vi.unstubAllGlobals())
it.each([1, 39, 190, 343, 344, 359, 420, null])('uses visible ids at chapter %s', (cap) => {
  const a = catalogue(cap, true)
  const ids = new Set([...a.pins, ...(a.directory ?? [])].map((p) => p.id))
  const questions = bank(a)
  for (const q of questions) {
    expect(ids.has(q.place)).toBe(true)
    expect(q.choices.filter((c) => c.id === q.answer)).toHaveLength(1)
    if (q.mode !== 'class') expect(q.choices.every((c) => ids.has(c.id))).toBe(true)
  }
  expect(round(questions, 77)).toEqual(round(questions, 77))
})
it('includes all three challenge types and rolls over at UTC midnight', () => {
  expect(new Set(bank(catalogue(null, true)).map((q) => q.mode))).toEqual(
    new Set(['class', 'map', 'parent']),
  )
  expect(today(new Date(86400000))).toBe(today(new Date(86399999)) + 1)
})
it('locks answers and replays only mistakes', () => {
  const deck = round(bank(catalogue(null, false)), 67)
  let s = start(deck)
  expect(next(s)).toBe(s)
  for (const [i, q] of deck.entries()) {
    const id = i === 0 ? q.choices.find((c) => c.id !== q.answer)!.id : q.answer
    s = answer(s, id)
    expect(answer(s, q.answer)).toBe(s)
    s = next(s)
  }
  expect(score(s)).toBe(4)
  expect(mistakes(s)).toEqual([deck[0]])
})
it('deduplicates awards and filters unavailable places', () => {
  let data = '[]'
  vi.stubGlobal('localStorage', {
    getItem: () => data,
    setItem: (_: string, s: string) => (data = s),
  })
  vi.stubGlobal('window', new EventTarget())
  for (const id of ['one', 'two', 'one']) expect(award(id)).toBe(true)
  expect(visible(['one', 'one'])).toEqual(['one'])
  expect(rank(15, true).goal).toBe(30)
  data = '{'
  expect(award('three')).toBe(false)
  expect(data).toBe('{')
})
it.each([true, false])('renders localized quiz and notebook %s', (fr) => {
  expect(render(Quiz, { props: { atlas: catalogue(39, fr), locate: () => {} } }).body).toContain(
    fr ? 'Défis Hunter' : 'Hunter challenges',
  )
  expect(render(Notebook, { props: { fr, labels: [] } }).body).toContain('Novice')
})
