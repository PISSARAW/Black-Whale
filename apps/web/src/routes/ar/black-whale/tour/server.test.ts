import { expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { arabicTourPath } from '$lib/reading/arabicTour'
import { absoluteUrl } from '$lib/seo/config'
import { discoveryGuides } from '$lib/server/discovery-documents'
import blueprint from '../../../../../../../data/ship/blueprint.json'
import { GET as sitemap } from '../../../sitemap.xml/+server'
import { GET } from './+server'

it('publishes five real Arabic tour starts in HTML and JSON-LD', async () => {
  const response = GET()
  expect(response.headers.get('content-language')).toBe('ar')
  const html = await response.text()
  expect(html).toContain('<html lang="ar" dir="rtl">')
  expect(html).toContain(`rel="canonical" href="${absoluteUrl(arabicTourPath)}"`)
  const schema = JSON.parse(html.match(/application\/ld\+json">(.+?)<\/script>/)![1])
  expect(schema.inLanguage).toBe('ar')
  expect(schema.mainEntity.itemListElement).toHaveLength(5)
  for (const item of schema.mainEntity.itemListElement) {
    const url = new URL(item.url)
    expect(url.pathname).toBe('/ar/tour')
    expect(url.searchParams.get('world')).toBe('free')
    const id = url.searchParams.get('space')!
    expect(id.startsWith('tier-' + item.position + '-')).toBe(true)
    expect(blueprint.spaces.some((space) => space.id === id)).toBe(true)
    expect(existsSync('static' + new URL(item.image).pathname)).toBe(true)
    expect(html).toContain('href="/ar/tour?world=free&amp;space=' + id + '"')
  }
})
it('links the canonical URL from the sitemap and both discovery guides', async () => {
  const xml = await (await sitemap({} as never)).text()
  for (const doc of [xml, ...Object.values(discoveryGuides)])
    expect(doc).toContain(absoluteUrl(arabicTourPath))
})

it('finds the tour for Arabic visitor queries', async () => {
  const { createSiteSearch } = await import('$lib/server/siteSearch')
  const { loadSearchCatalog } = await import('$lib/server/siteSearchCatalog')
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  for (const query of ['جولة الحوت الأسود 3D', 'استكشاف سفينة بلاك ويل']) {
    const result = await search({ query, locale: 'en', cap: undefined, semantic: false })
    expect(result.results[0]?.href).toBe(arabicTourPath)
  }
})
