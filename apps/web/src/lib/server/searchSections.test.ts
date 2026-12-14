import { expect, it } from 'vitest'
import { loadSearchCatalog } from './siteSearchCatalog'
import { createSiteSearch } from './siteSearch'
import { sectionOf } from '$lib/search/sections'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const options = { locale: 'fr', semantic: false, cap: 409, query: 'Morena' } as const

it('filters films and playable scenes before returning titles or counts', async () => {
  for (const section of ['film', 'game'] as const) {
    const hidden = await search({ ...options, section })
    expect(hidden.total).toBe(0)
    const visible = await search({ ...options, section, cap: 410 })
    expect(
      visible.results.some((item) => item.chapter === 410 && sectionOf(item) === section),
    ).toBe(true)
  }
})
it('links chapter searches to a readable timeline anchor', async () => {
  const input = { ...options, query: 'chapitre 410', section: 'chapter' } as const
  expect((await search(input)).total).toBe(0)
  expect((await search({ ...input, cap: 410 })).results[0]?.href).toBe('/timeline#chapter-410')
})
it('paginates within the selected category', async () => {
  const input = { ...options, query: 'chapter', section: 'chapter', locale: 'en' } as const
  const first = await search(input)
  const next = await search({ ...input, offset: 20 })
  const { documents } = await loadSearchCatalog()
  const readable = documents.filter(
    (doc) => sectionOf(doc) === 'chapter' && doc.chapter !== null && doc.chapter <= input.cap,
  )
  expect(first.total).toBe(readable.length)
  expect(next.results).toHaveLength(20)
  expect(new Set([...first.results, ...next.results].map((item) => item.id)).size).toBe(40)
})

it('prefers a passenger over incidents containing their name', async () => {
  for (const query of ['Hiso', 'Hisoka']) {
    const result = await search({ ...options, query, cap: undefined })
    expect(result.results[0]?.id).toBe('character:hisoka')
  }
})
