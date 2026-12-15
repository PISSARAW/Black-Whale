import { expect, it } from 'vitest'
import { bulletin } from './hunterNews'
import { inbox } from '$lib/alerts/model'
const now = Date.parse('2026-12-15T10:00:00Z')
const entry = {
  id: '123456789',
  created: new Date(now - 100000).toISOString(),
  published: new Date(now).toISOString(),
  kind: 'manuscript',
  text: 'private content',
  url: 'https://example.test',
}
const state = {
  notice: 'https://example.org/privacy',
  items: [entry],
  contact: 'team@example.org',
  expires: now + 3600000,
}
it('exposes reviewed briefs only, with a fixed origin and opaque stable path', () => {
  const raw = JSON.stringify({
    ...state,
    items: [
      entry,
      { ...entry, id: '44', kind: null },
      { ...entry, id: 'bad' },
      { ...entry, kind: 'constructor' },
    ],
  })
  const fr = bulletin(raw, 'fr', now)
  expect(fr.items).toHaveLength(1)
  expect(fr.items[0].source).toBe('https://x.com/Un4v5s8bgsVk9Xp/status/123456789')
  expect(fr.items[0].path).toEqual(bulletin(raw, 'en', now).items[0].path)
  expect(fr.items[0].path).not.toContain(entry.id)
  expect(JSON.stringify(fr)).not.toContain(entry.text)
  expect(
    inbox(
      [{ ...fr.items[0], token: 'one' }],
      [{ query: 'Togashi', scope: 'news', read: [], paused: false }],
    ),
  ).toHaveLength(1)
})
it('hides expired, stale or unapproved data', () => {
  expect(bulletin(JSON.stringify(state), 'en', state.expires).active).toBe(false)
  for (const change of [{ kind: null }, { created: '2025-01-01' }, { published: '2030-01-01' }]) {
    expect(
      bulletin(JSON.stringify({ ...state, items: [{ ...entry, ...change }] }), 'fr', now).items,
    ).toEqual([])
  }
})
