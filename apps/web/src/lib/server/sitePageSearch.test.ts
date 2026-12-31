import { resultMeta } from '$lib/search/resultMeta'
import { expect, it, vi } from 'vitest'
import { sectionOf } from '$lib/search/sections'
import { foldSearch } from '@black-whale/archive/search/text'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

const input = { locale: 'fr', cap: undefined, semantic: true } as const
const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })

it.each([
  ['Hisoka vs Chrolo', '/cinema/hisoka-vs-chrollo'],
  ['Film Le Concret de Senritsu', '/cinema/melodys-concert'],
  ['Jeu de traqeu', '/hunt'],
  ['Jeu Infiltraton', '/infiltration'],
  ['Black Whale Arean', '/arena'],
  ['Jeu de Mornea', '/tour/morena'],
  ['Savoiirs', '/knowledge'],
  ['Clahs', '/fighting'],
  ['NenDxe', '/nen-archive'],
  ['Outil Carte du navrie', '/ship'],
  ['Reading assitant', '/results'],
  ['Chronologie', '/timeline'],
  ['Chronolgie', '/timeline'],
])('returns the site destination first for %s', async (query, href) => {
  const interpret = vi.fn(async () => null)
  const find = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const response = await find({ ...input, query, semantic })
    expect(response.results[0]?.href).toBe(href)
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('matches localized titles in the full catalogue and in their own tabs', async () => {
  const { documents } = await loadSearchCatalog()
  const pages = documents.filter((doc) => doc.id.startsWith('page:') || doc.id.startsWith('film:'))
  expect(new Set(pages.map(sectionOf))).toEqual(new Set(['film', 'game', 'page']))
  for (const page of pages) {
    for (const locale of ['en', 'fr'] as const) {
      const name = foldSearch(locale === 'fr' ? page.titleFr : page.titleEn)
      const query = name.replace(/\p{L}/u, '$&x')
      for (const section of ['all', sectionOf(page)] as const) {
        const result = await search({ ...input, locale, query, section })
        const first = result.results[0]
        if (first?.id === page.id) continue
        // Some translated atlas entries share a title, e.g. Tribunal in ES and PT-BR.
        expect(foldSearch(first.title), query).toBe(name)
        const choices = result.results.slice(0, result.ambiguousCount ?? 0)
        expect(
          choices.map((item) => item.id),
          query,
        ).toContain(page.id)
        expect(resultMeta(first, locale)).not.toBe(resultMeta(page, locale))
      }
    }
  }
}, 180000)

it('keeps the game and film separate and respects the reading cap', async () => {
  for (const [query, href, section] of [
    ['The Game of Mornea', '/cinema/morenas-game', 'film'],
    ['Jeu de négociaton de Morena', '/tour/morena', 'game'],
  ] as const) {
    const find = (cap: number) => search({ ...input, query, section, cap })
    expect((await find(410)).results[0]?.href).toBe(href)
    expect((await find(409)).results.some((row) => row.href === href)).toBe(false)
    const other = await search({ ...input, query, section: section === 'game' ? 'film' : 'game' })
    expect(other.results.some((row) => row.href === href)).toBe(false)
  }
})
