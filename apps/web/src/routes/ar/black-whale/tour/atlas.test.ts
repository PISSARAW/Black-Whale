import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { tiers, atlasPages, atlasDocuments } from '$lib/server/arabicAtlas/catalog'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { visibleSearchDocuments } from '$lib/server/siteSearchRanking'
import { absoluteUrl } from '$lib/seo/config'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { theShip, deckOf } from '$lib/tour/blueprint'
import { GET as sitemap } from '../../../sitemap.xml/+server'
import { GET as guide } from './+server'
import { GET } from './[stop]/+server'
function request(path: string, cap?: number) {
  return {
    url: new URL(absoluteUrl(path)),
    cookies: { get: (k: string) => (k === SPOILER_COOKIE ? cap?.toString() : undefined) },
  } as never
}
describe('Arabic tier and landmark guides', () => {
  it('exposes five tiers and 24 distinct editorial pages in all public indexes', async () => {
    const xml = await (await sitemap({} as never)).text()
    const body = await guide().text()
    expect(tiers).toHaveLength(5)
    expect(new Set(atlasPages.map((s) => s.path)).size).toBe(29)
    expect(new Set(atlasPages.map((s) => s.description)).size).toBe(29)
    for (const tier of tiers) expect(body).toContain('href="' + tier.path + '"')
    const full = fullDiscoveryDocument('en')
    for (const item of atlasPages) {
      expect(xml.split('<loc>' + absoluteUrl(item.path) + '</loc>')).toHaveLength(2)
      expect(full).toContain(absoluteUrl(item.path))
    }
  })
  it.each(tiers)('links the real 3D entrances on floor $number', async (tier) => {
    const ship = theShip()
    const response = await GET(request(tier.path))
    expect(response.status).toBe(200)
    const body = await response.text()
    for (const stop of tier.stops) {
      expect(body).toContain('href="' + stop.path + '"')
      const res = await GET(request(stop.path))
      expect(res.status).toBe(200)
      expect(res.headers.get('content-language')).toBe('ar')
      const html = await res.text()
      expect(html).toContain('lang="ar" dir="rtl"')
      expect(html).toContain('rel="canonical" href="' + absoluteUrl(stop.path) + '"')
      expect(html).toContain('href="' + tier.path + '"')
      expect(html).toContain('href="' + stop.walk.replace('&', '&amp;') + '"')
      const info = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1])
      expect(info.mainEntity.url).toBe(absoluteUrl(stop.walk))
      const space = ship.spaces.get(stop.id)!
      const deck = deckOf(ship, space.tierId)
      expect(deck?.id).toMatch(new RegExp('^tier-' + tier.number + '(?:-|$)'))
      expect(existsSync('static' + stop.image)).toBe(true)
    }
  })
  it('applies the reading limit to nested links, structured data and direct URLs', async () => {
    const docs = atlasDocuments()
    for (const tier of tiers) {
      for (const stop of tier.stops) {
        const cap = stop.visibleFrom - 1
        const hidden = await GET(request(stop.path, cap))
        expect(hidden.status).toBe(404)
        expect(hidden.headers.get('cache-control')).toBe('private, no-store')
        expect(hidden.headers.get('x-robots-tag')).toBe('noindex')
        expect(await (await GET(request(tier.path, cap))).text()).not.toContain(stop.path + '"')
        expect(visibleSearchDocuments(docs, cap).some((d) => d.href === stop.path)).toBe(false)
        const visible = await GET(request(stop.path, stop.visibleFrom))
        expect(visible.status).toBe(200)
        expect(visible.headers.get('vary')).toBe('Cookie')
      }
    }
    const empty = await guide(request('/ar/black-whale/tour', 0)).text()
    expect(empty).not.toContain('&amp;space=')
    expect(empty).not.toContain('/tour/tier-')
    expect((await GET(request('/ar/black-whale/tour/unknown'))).status).toBe(404)
  })
})

it('finds the Arabic suite guide only after its reveal', async () => {
  const { createSiteSearch } = await import('$lib/server/siteSearch')
  const { loadSearchCatalog } = await import('$lib/server/siteSearchCatalog')
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const query = 'غرفة ووبل 1014'
  const path = '/ar/black-whale/tour/suite-1014'
  const find = (cap: number) => search({ query, locale: 'en', cap, semantic: false })
  expect((await find(363)).results[0]?.href).toBe(path)
  expect((await find(362)).results.some((r) => r.href === path)).toBe(false)
})
