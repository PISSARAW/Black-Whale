import { expect, it } from 'vitest'
import { inbox, markRead, matches, parse, valid, type Rule, type Item } from './model'
const rule: Rule = { scope: 'all', query: 'theorie morena', paused: false, read: [] }
const item: Item = {
  title: 'Morena',
  text: 'Une théorie',
  author: 'Jean',
  kind: 'theory',
  chapter: 410,
  path: '/test',
  token: 'a'.repeat(24),
}
it('matches normalized title, summary and author across terms', () => {
  expect(matches(item, rule)).toBe(true)
  expect(matches(item, { scope: 'all', query: 'jean moréna' })).toBe(true)
  expect(matches(item, { scope: 'chapter', query: '' })).toBe(false)
})
it('can target only existing subscriptions', () => {
  const following = { scope: 'following', query: '' } as const
  expect(matches(item, following)).toBe(false)
  expect(matches({ ...item, followed: true }, following)).toBe(true)
})
it('ignores malformed rules and merges duplicate keys', () => {
  expect(parse('{').rules).toEqual([])
  expect(
    parse(JSON.stringify({ rules: [null, rule, { ...rule, query: 'Théorie Morena' }, {}] })).rules,
  ).toEqual([expect.objectContaining({ query: 'Théorie Morena' })])
  expect(valid({ scope: 'all', query: '???' })).toBe(false)
})
it('deduplicates matches and marks every matched rule read', () => {
  const rules = [rule, { ...rule, query: 'Jean' }]
  expect(inbox([item], rules)).toHaveLength(1)
  expect(inbox([item], rules)[0].reasons).toHaveLength(2)
  const saved = markRead(rules, [item])
  expect(inbox([item], saved)[0].unread).toBe(false)
  expect(inbox([{ ...item, token: 'b'.repeat(24) }], saved)[0].unread).toBe(true)
})
it('does not recreate titles from history when the cap falls or a rule is paused', () => {
  expect(inbox([], markRead([rule], [item]))).toEqual([])
  expect(inbox([item], [{ ...rule, paused: true }])).toEqual([])
})
