import { it, expect } from 'vitest'
import { parse, mentions, matches, valid, inbox, due, key, type Rule, type Item } from './model'
const story: Item = {
  kind: 'theory',
  chapter: 385,
  path: '/theories/a',
  author: 'Rin',
  token: '1'.repeat(24),
  title: 'Le troisième jour',
  text: 'Sur le pont 3, le duel commence.',
}
const base: Rule = { scope: 'all', query: '', deck: 3, paused: false, read: [] }
it('detects explicit bilingual deck mentions without assigning a chapter or room to a deck', () => {
  expect(mentions(story, 3)).toBe(true)
  expect(mentions({ ...story, text: 'Tier 3 / crossing' }, 3)).toBe(true)
  expect(mentions({ ...story, text: '5th deck' }, 5)).toBe(true)
  expect(mentions({ ...story, text: 'Niveau 30, salle 3' }, 3)).toBe(false)
  expect(mentions({ ...story, text: 'No room reference' }, 3)).toBe(false)
})
it('combines author, section, specific chapter and excluded phrases', () => {
  expect(matches(story, { ...base, chapter: 385, query: 'rin duel', scope: 'theory' })).toBe(true)
  expect(matches(story, { ...base, exclude: 'Le DUÉL, feu' })).toBe(false)
  expect(matches(story, { ...base, chapter: 386 })).toBe(false)
  expect(matches(story, { ...base, deck: 4 })).toBe(false)
  expect(valid({ ...base, deck: 0 })).toBe(false)
  expect(valid({ ...base, chapter: 3.2 })).toBe(false)
  expect(valid({ ...base, exclude: 'a'.repeat(121) })).toBe(false)
  expect(key({ ...base, exclude: 'fête, A' })).toBe(key({ ...base, exclude: 'a,fete' }))
  expect(key(base)).not.toBe(key({ ...base, deck: 2 }))
})
it('keeps old rules and read markers when loading v1 settings', () => {
  const old = { scope: 'theory', query: 'duel', paused: false, read: [story.token] }
  const state = parse(JSON.stringify({ rules: [old, { ...base, deck: 10 }], desktop: true }))
  expect(state.rules).toHaveLength(1)
  expect(state.frequency).toBe('live')
  expect(inbox([story], state.rules)[0].unread).toBe(false)
})
it('prioritises new results without duplicating a publication that matches two rules', () => {
  const other = {
    ...story,
    path: '/later',
    title: 'Un autre',
    text: 'Pont 4',
    chapter: 400,
    token: '2'.repeat(24),
  }
  const copy = { ...base, deck: undefined, scope: 'theory' as const }
  const result = inbox([other, story], [copy, { ...base, priority: true }])
  expect(result.map((r) => r.path)).toEqual([story.path, other.path])
  expect(result[0].reasons).toHaveLength(2)
  expect(result[0].priority).toBe(true)
})
it('sends a digest only from 9 local time and never twice the same day', () => {
  const state = parse('{"frequency":"daily"}')
  const when = (hour: number) => new Date(2026, 1, 2, hour, 0)
  expect(due(state, when(8))).toBe(false)
  expect(due(state, when(9))).toBe(true)
  state.lastNotice = when(10).getTime()
  expect(due(state, when(19))).toBe(false)
  expect(due(state, new Date(2026, 1, 3, 9))).toBe(true)
  state.frequency = 'hourly'
  expect(due(state, when(10))).toBe(false)
  expect(due(state, when(11))).toBe(true)
})

it('uses the recorded deck for a movement, even when a title mentions another floor', () => {
  const update: Item = {
    ...story,
    kind: 'movement',
    passenger: { id: 'witness', name: 'Witness', order: 2, deck: 4 },
  }
  const route: Rule = { ...base, scope: 'movement', deck: 4 }
  expect(matches(update, base)).toBe(false)
  expect(matches(update, route)).toBe(true)
  expect(matches(story, route)).toBe(false)
  expect(inbox([update], [route, { ...route, scope: 'all' }])).toHaveLength(1)
})
