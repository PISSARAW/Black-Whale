import { describe, expect, it } from 'vitest'
import { createSiteSearch } from '$lib/server/siteSearch'
import { loadSearchCatalog } from '$lib/server/siteSearchCatalog'
import { tools } from './tools'
import { searchPages } from '$lib/server/siteSearchPages'
import { sectionOf } from '$lib/search/sections'
import { discoveryGuides, fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { localizePath } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'

describe('public tools', () => {
  it('indexes each tool exactly once and keeps the demo under games', () => {
    const pages = searchPages()
    for (const tool of tools) {
      const results = pages.filter((doc) => doc.href === tool.path)
      expect(results).toHaveLength(1)
      expect(results[0].text).toContain(tool.fr[1])
      expect(results[0].text).toContain(tool.en[1])
    }
    expect(sectionOf(pages.find((doc) => doc.href === '/greed-island')!)).toBe('game')
    expect(tools.map((tool) => tool.path)).not.toContain('/compare')
  })

  it.each([
    ['Greed Island', '/greed-island'],
    ['NenDex', '/nen-archive'],
    ['Nen Academy', '/nen-academy'],
    ['Comparer les théories', '/theories/arena'],
    ['Compare Nen abilities', '/abilities#compare'],
    ['Comparer les pouvoirs de Nen', '/abilities#compare'],
    ['Créateurs de théories', '/theories/community'],
    ['Reconstruction vivante', '/reconstruction'],
    ['Simulations', '/simulations'],
    ['Universal search', '/'],
  ])('finds %s using the public search engine', async (query, href) => {
    const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
    const response = await search({ query, locale: 'fr', semantic: false, cap: 359 })
    expect(response.results[0]?.href).toBe(href)
  })

  it.each(['en', 'fr'] as const)('publishes the %s tools without story spoilers', (locale) => {
    const full = fullDiscoveryDocument(locale)
    const capped = fullDiscoveryDocument(locale, 359)
    for (const tool of tools) {
      const target = absoluteUrl(localizePath(tool.path, locale))
      for (const doc of [full, capped]) {
        expect(doc).toContain('(' + target + ')')
        expect(doc).toContain(tool[locale][1])
      }
    }
    for (const path of [
      '/theories/arena',
      '/theories/community',
      '/nen-archive',
      '/reconstruction',
      '/simulations',
      '/abilities',
      '/greed-island',
    ]) {
      expect(discoveryGuides[locale]).toContain('(' + absoluteUrl(localizePath(path, locale)) + ')')
    }
    for (const path of ['/tiktok', '/shorts', '/community', '/tour/sources', '/tour/modes']) {
      expect(full).toContain('(' + absoluteUrl(localizePath(path, locale)) + ')')
    }
  })
})
