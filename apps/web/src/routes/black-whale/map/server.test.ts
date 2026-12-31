import { describe, it, expect } from 'vitest'
import { mapAlternates, mapLanguage } from '$lib/reading/mapLanguages'
import { mapEditions, mapDocuments } from '$lib/server/mapEditions'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { SITE_URL } from '$lib/seo/config'
import { resolveRegionLocationSlug } from '$lib/map/mapAssetRegistry'
import locations from '../../../../../../data/locations/locations.json'
import { GET as sitemap } from '../../sitemap.xml/+server'
import { reroute } from '../../../hooks'
import { shipMap } from './render'
import { GET } from './+server'

function request(path: string, limit?: number) {
  return GET({
    url: new URL(path, SITE_URL),
    cookies: { get: (key: string) => (key === SPOILER_COOKIE ? limit?.toString() : undefined) },
  } as never)
}

describe('International ship maps', () => {
  it('exposes 13 canonical pages with reciprocal alternates and matching text documents', async () => {
    const xml = await (await sitemap({} as never)).text()
    expect(mapEditions).toHaveLength(13)
    for (const { path, copy, tag } of mapEditions) {
      const response = await request(path)
      const html = await response.text()
      const plain = await request(path + '.txt')
      expect(response.headers.get('content-language')).toBe(tag)
      expect(plain.headers.get('x-robots-tag')).toBe('noindex')
      expect(await plain.text()).toContain(copy.graph)
      expect(html).toContain('rel="canonical" href="' + SITE_URL + path + '"')
      expect(html).not.toContain('undefined')
      expect(html.match(/<details id=/g)).toHaveLength(5)
      expect(html.match(/<li>/g)).toHaveLength(10)
      const urls = xml
        .split('<url>')
        .filter((block) => block.includes('<loc>' + SITE_URL + path + '</loc>'))
      expect(urls).toHaveLength(1)
      for (const other of mapAlternates) {
        const link = 'hreflang="' + other.tag + '" href="' + SITE_URL + other.path + '"'
        expect(html).toContain(link)
        expect(urls[0]).toContain(link)
      }
      expect(fullDiscoveryDocument('fr')).toContain(SITE_URL + path + '.txt')
      expect(reroute({ url: new URL(path, SITE_URL) } as never)).toBe('/black-whale/map')
    }
    expect(mapLanguage('/fr/ja/black-whale/map')).toBeUndefined()
  })
  it('resolves every room on the intended tier', () => {
    for (const item of shipMap(mapEditions[0]).decks) {
      const params = new URL(item.path, SITE_URL).searchParams
      const id = resolveRegionLocationSlug(params.get('location')!)
      expect(locations.find((location) => location.id === id)?.deck).toBe(item.tier)
    }
  })
  it('keeps early chapter links in the language of the map', async () => {
    for (const prefix of ['', '/fr']) {
      const body = await (await request(prefix + '/black-whale/map', 350)).text()
      expect(body).toContain('href="' + prefix + '/chapters/348"')
    }
  })
  it.each(mapEditions)(
    'filters names, links and markup before serialization in $code',
    async ({ path, copy }) => {
      for (const suffix of ['', '.txt']) {
        const page = await request(path + suffix, 382)
        expect(page.headers.get('cache-control')).toBe('private, no-store')
        expect(page.headers.get('vary')).toBe('Cookie')
        const body = await page.text()
        expect(body).not.toContain(copy.troupe)
        expect(body).not.toContain(copy.places[3])
        expect(body).not.toContain('ch-383')
        const empty = await (await request(path + suffix, 0)).text()
        expect(empty).not.toContain(copy.places[0])
        expect(empty).not.toContain('ch-348')
      }
    },
  )
  it('finds the corresponding language in site search', async () => {
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
    for (const doc of mapDocuments()) {
      for (const query of [doc.title, ...(doc.aliases ?? [])]) {
        const result = await search({ query, locale: 'en', cap: undefined, semantic: false })
        expect(result.results[0]?.href, query).toBe(doc.href)
      }
    }
  })
})
