import { it, expect } from 'vitest'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { tiers } from '$lib/server/arabicAtlas/catalog'
import { formats, shareGroups, sharePath } from '$lib/server/arabicAtlas/share'
import { absoluteUrl } from '$lib/seo/config'
import { GET as guide } from '../+server'
import { GET as room } from '../[stop]/+server'
import { GET as sitemap } from '../../../../sitemap.xml/+server'
import { GET } from './+server'

function request(cap?: number, path = sharePath) {
  return {
    url: new URL(absoluteUrl(path)),
    cookies: { get: (k: string) => (k === SPOILER_COOKIE ? cap?.toString() : undefined) },
  } as never
}
it('offers the canonical URL of each Arabic guide in five formats', async () => {
  const items = shareGroups().flatMap((g) => g.items)
  expect(new Set(items.map((item) => item.path)).size).toBe(35)
  expect(new Set(items.map((item) => item.id)).size).toBe(35)
  const res = await GET(request())
  const html = await res.text()
  expect(res.headers.get('content-language')).toBe('ar')
  expect(res.headers.get('vary')).toBe('Cookie')
  expect(html).toContain('dir="rtl"')
  expect(html).toContain('&lt;a lang=')
  expect(html).not.toContain('utm_')
  for (const item of items) {
    expect(html.includes('<details id="' + item.id + '"')).toBe(true)
    expect(formats(item)).toHaveLength(5)
    for (const [, value] of formats(item)) expect(value).toContain(absoluteUrl(item.path))
  }
  expect(await guide().text()).toContain(sharePath + '#tour')
  expect(
    (await (await sitemap({} as never)).text()).includes(
      '<loc>' + absoluteUrl(sharePath) + '</loc>',
    ),
  ).toBe(true)
})
it('points every stop and tier at its own share panel', async () => {
  for (const t of tiers) {
    const floor = await (await room(request(undefined, t.path))).text()
    expect(floor).toContain(sharePath + '#tier-' + t.number + '"')
    for (const s of t.stops) {
      const html = await (await room(request(undefined, s.path))).text()
      expect(html).toContain(sharePath + '#' + s.slug + '"')
    }
  }
})
it.each([0, 358, 359, 362, 363, 383, 384, 394, 419, 420])(
  'hides spoilers in every format at %s',
  async (cap) => {
    const res = await GET(request(cap))
    const html = await res.text()
    expect(res.headers.get('x-robots-tag')).toBe('noindex')
    expect(res.headers.get('cache-control')).toBe('private, no-store')
    expect(html).not.toContain('/media/')
    for (const t of tiers)
      for (const s of t.stops) {
        expect(html.includes(absoluteUrl(s.path))).toBe(s.visibleFrom <= cap)
      }
  },
)
