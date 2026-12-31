import { expect, it, vi } from 'vitest'
import { foldSearch } from '@black-whale/archive/search/text'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

const input = { locale: 'fr', cap: undefined, semantic: true } as const
const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })

it.each([
  ['Négociaton', 'chapter:407'],
  ['Chapitre Négociaton', 'chapter:407'],
  ['Chapitre 407 · Négocitaion', 'chapter:407'],
  ['Chap. 394 Hypotheiss', 'chapter:394'],
  ['Ch. 418 Hypothse', 'chapter:418'],
  ['Chapter 410 Negotiation: Prat 4', 'chapter:410'],
  ['Negotiation: Prt 2', 'chapter:408'],
  ['Chrollo tue Hiska', 'event:ch-356-chrollo-kills-hisoka'],
  ['Événement Chrollo tue Hisokaa', 'event:ch-356-chrollo-kills-hisoka'],
  ['Chrollo kllls Hisoka', 'event:ch-356-chrollo-kills-hisoka'],
])('ranks the title first for %s before inference', async (query, id) => {
  const interpret = vi.fn(async () => null)
  const find = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const result = await find({ ...input, query, semantic })
    expect(result.results[0]?.id).toBe(id)
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('groups identical chapter titles and respects section and spoiler limits', async () => {
  const query = 'Hypotheiss'
  const result = await search({ ...input, query, section: 'chapter' })
  expect(result.results.slice(0, 3).map((row) => row.chapter)).toEqual([386, 394, 418])
  const capped = await search({ ...input, query, cap: 400 })
  expect(capped.results.slice(0, 2).map((row) => row.chapter)).toEqual([386, 394])
  expect(capped.results.every((row) => row.chapter !== 418)).toBe(true)
  expect((await search({ ...input, query: 'Ch. 418 Hypothse', cap: 400 })).results).toEqual([])
  expect(
    (await search({ ...input, query: 'Chrollo tue Hiska', cap: 355 })).results.some(
      (row) => row.id === 'event:ch-356-chrollo-kills-hisoka',
    ),
  ).toBe(false)
})

it('finds every French and English narrative title with one extra letter', async () => {
  const { documents } = await loadSearchCatalog()
  const titles = new Map<string, Set<string>>()
  for (const doc of documents) {
    const labels = doc.kind === 'event' ? [doc.titleFr, doc.titleEn] : (doc.chapterTitles ?? [])
    for (const label of labels) {
      const name = foldSearch(label)
      const ids = titles.get(name) ?? new Set<string>()
      titles.set(name, ids.add(doc.id))
    }
  }
  expect(titles.size).toBeGreaterThan(400)
  for (const [name, ids] of titles) {
    const query = name.replace(/\p{L}/u, '$&x')
    const result = await search({ ...input, query })
    expect(new Set(result.results.slice(0, ids.size).map((row) => row.id)), name).toEqual(ids)
  }
}, 30000)
