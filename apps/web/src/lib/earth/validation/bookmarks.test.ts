import { it, expect, vi } from 'vitest'
import { render } from 'svelte/server'
import Bookmark from '../bridge/Bookmark.svelte'
import { edition } from '../history/edition'
vi.mock('$app/stores', () => ({
  page: {
    subscribe(fn: (v: unknown) => void) {
      fn({ url: new URL('https://example.org/earth'), data: { locale: 'en' }, params: {} })
      return () => {}
    },
  },
}))
it.each([39, 359, null])(
  'shares the effective chapter without raising a recipient limit at %s',
  (cap) => {
    const html = render(Bookmark, { props: { id: 'he-014', fr: true, cap } }).body
    const href = html.match(/href="(\?place=[^"]+)"/)?.[1]?.replaceAll('&amp;', '&')
    const params = new URLSearchParams(href)
    expect(params.get('place')).toBe('he-014')
    expect(params.get('chapter')).toBe(cap === null ? null : String(cap))
    expect(edition(10, params.get('chapter'))).toBe(10)
  },
)
