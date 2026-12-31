import { mapLanguage } from '$lib/reading/mapLanguages'
import { afterEach, expect, it } from 'vitest'
import { get } from 'svelte/store'
import { writeFileSync } from 'node:fs'
import { clearRecent, recent, remember, rememberSearch, withRecent } from '$lib/search/recent'
import { sectionOf, tabs } from '$lib/search/sections'
import { foldSearch } from '@black-whale/archive/search/text'
import { verifyHistory, visit } from './catalogueHistoryFixtures'
import { loadSearchCatalog } from './siteSearchCatalog'
import { createSiteSearch } from './siteSearch'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const find = (query: string, cap?: number) => search({ query, locale: 'en', cap, semantic: false })
afterEach(clearRecent)

it('recognizes every distinct catalogue destination, including localized links', async () => {
  const { documents } = await loadSearchCatalog()
  const missing = []
  for (const doc of documents) {
    clearRecent()
    if (doc.kind === 'faction' || doc.href === '/results') remember(doc.id)
    // Map editions have their own locale in the catalogue identifier.
    else visit(mapLanguage(doc.href) ? doc.href : '/fr' + doc.href)
    if (!get(recent).some((entry) => entry.id === doc.id)) missing.push([doc.id, doc.href])
  }
  expect(missing).toEqual([])
})

function searchPrefixes(docs: Awaited<ReturnType<typeof loadSearchCatalog>>['documents']) {
  const inputs = new Set<string>()
  for (const doc of docs) {
    for (const text of [
      doc.titleEn,
      doc.titleFr,
      ...(doc.chapterTitles ?? []),
      ...(doc.aliases ?? []),
      ...(doc.uncappedAliases ?? []),
    ]) {
      const label = foldSearch(text)
      if (label.length < 2 || label.length > 160) continue
      inputs.add(label)
      inputs.add(label.slice(0, 3).trim())
      inputs.add(label.slice(0, 2).trim())
    }
  }
  return inputs
}

it('tests exact titles, aliases and shared prefixes in both languages and every section', async () => {
  const { documents } = await loadSearchCatalog()
  const rows = []
  const previous = new Set<string>()
  const shared = new Set<string>()
  for (const section of tabs.filter((tab) => tab !== 'all')) {
    const docs = documents.filter((doc) => sectionOf(doc) === section)
    const inputs = searchPrefixes(docs)
    for (const query of inputs) {
      if (previous.has(query)) shared.add(query)
      previous.add(query)
      for (const locale of ['fr', 'en'] as const) {
        const result = await search({ query, section, locale, cap: undefined, semantic: false })
        if (!result.ambiguousCount) continue
        verifyHistory(result)
        rows.push({ section, locale, query, count: result.ambiguousCount })
      }
    }
  }
  for (const query of shared) {
    for (const locale of ['fr', 'en'] as const) {
      const result = await search({ query, locale, cap: undefined, semantic: false })
      if (!result.ambiguousCount) continue
      verifyHistory(result)
      rows.push({ section: 'all', locale, query, count: result.ambiguousCount })
    }
  }
  if (process.env.BW_SEARCH_REPORT)
    writeFileSync(process.env.BW_SEARCH_REPORT + '.prefixes', JSON.stringify(rows))
  expect(rows.length).toBeGreaterThan(0)
}, 240000)

it('handles a mixed reading session, a search, a conflicting visit and a new cap', async () => {
  visit('/fr/guide')
  visit('/timeline#chapter-358')
  rememberSearch(await find('Faction Woble'))
  visit('/fr/war?view=knowledge&q=private')
  const people = await find('Who is vil?')
  expect(withRecent(people, get(recent))?.results[0].id).toBe('character:bill')
  rememberSearch(await find('Bill'))
  visit('/fr/characters/vict')
  expect(withRecent(people, get(recent))).toBe(people)
  const safe = await find('Who is vil?', 350)
  expect(withRecent(safe, get(recent))?.results.some((item) => item.id === 'character:bill')).toBe(
    false,
  )
  expect(JSON.stringify(get(recent))).not.toContain('private')
})

it.each(['Bill', 'Vict'])(
  'keeps choices when searches and visits disagree after %s',
  async (name) => {
    const other = name === 'Bill' ? 'Vict' : 'Bill'
    const people = await find('Who is vil?')
    visit('/fr/guide')
    rememberSearch(await find('Kurapika'))
    visit('/fr/chapters/358')
    rememberSearch(await find(name))
    expect(withRecent(people, get(recent))?.results[0].id).toBe('character:' + name.toLowerCase())
    visit('/characters/' + other.toLowerCase())
    expect(withRecent(people, get(recent))).toBe(people)
    clearRecent()
    rememberSearch(await find(other))
    rememberSearch(await find(name))
    expect(withRecent(people, get(recent))).toBe(people)
  },
)

it('keeps competing chapter visits across pages of the same choices', async () => {
  const options = {
    query: 'chapi',
    section: 'chapter',
    locale: 'fr',
    cap: undefined,
    semantic: false,
  } as const
  const first = await search(options)
  const second = await search({ ...options, offset: 20 })
  visit(first.results[1].href)
  visit(second.results[2].href)
  expect(withRecent(first, get(recent))).toBe(first)
  expect(withRecent(second, get(recent))).toBe(second)
})

it('records a precise search in each section and ignores an unresolved follow-up', async () => {
  const { documents } = await loadSearchCatalog()
  const ambiguous = await find('Who is vil?')
  for (const section of tabs.filter((tab) => tab !== 'all')) {
    clearRecent()
    const doc = documents.find((item) => sectionOf(item) === section)!
    const result = await search({
      query: doc.titleEn,
      locale: 'en',
      section,
      cap: undefined,
      semantic: true,
    })
    rememberSearch(result)
    rememberSearch(ambiguous)
    expect(
      get(recent).map((entry) => entry.id),
      section,
    ).toEqual([doc.id])
  }
})

it('distinguishes the full game title from the shared Clash shortcut', async () => {
  const full = await find('Black Whale Clash')
  expect(full.results[0].id).toBe('page:/clash')
  expect(full.identified).toBe(true)
  const shortcut = await find('Clash')
  expect(shortcut.identified).toBeFalsy()
  expect(shortcut.results.slice(0, 2).map((item) => item.id)).toEqual(
    expect.arrayContaining(['page:/clash', 'page:/fighting']),
  )
})
