import { expect, it, vi } from 'vitest'
import * as catalog from './siteSearchCatalog'
import { GET } from '../../routes/discover/+server'
import { load as cinema } from '../../routes/cinema/+page.server'
vi.mock('$lib/cinema/releases.server', () => ({
  localTrailerDate: () => undefined,
  cinemaReleases: async () => ({}),
}))
import { loadSearchCatalog } from './siteSearchCatalog'
import { createSiteSearch } from './siteSearch'
import { sectionOf } from '$lib/search/sections'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const options = { locale: 'fr', semantic: false, cap: 409, query: 'Morena' } as const

it('filters films and playable scenes before returning titles or counts', async () => {
  for (const section of ['film', 'game'] as const) {
    const hidden = await search({ ...options, section })
    expect(hidden.total).toBe(0)
    expect(hidden.results).toEqual([])
    const visible = await search({ ...options, section, cap: 410 })
    expect(
      visible.results.some((item) => item.chapter === 410 && sectionOf(item) === section),
    ).toBe(true)
  }
})
it('links chapter searches to a readable chapter dossier', async () => {
  const input = { ...options, query: 'chapitre 410', section: 'chapter' } as const
  expect((await search(input)).total).toBe(0)
  expect((await search({ ...input, cap: 410 })).results[0]?.href).toBe('/chapters/410')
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

it.each(['fr', 'en'] as const)('prioritizes readable name prefixes in %s', async (locale) => {
  for (const semantic of [false, true]) {
    const input = { ...options, locale, semantic, cap: 340 }
    for (const query of ['kura', 'KURÁ', 'kurap']) {
      const result = await search({ ...input, query })
      expect(result.results[0]?.id).toBe('character:kurapika')
      expect(result.ambiguousCount).toBeFalsy()
    }
    const partial = await search({ ...input, query: 'kur', cap: undefined })
    expect(partial.results[0]?.id).toBe('character:kurapika')
    const short = await search({ ...input, query: 'le', cap: undefined })
    expect(short.results.some((item) => item.title.startsWith('Leorio'))).toBe(true)
    const hidden = await search({ ...input, query: 'komiy' })
    expect(hidden.results.some((item) => item.id === 'character:komiya')).toBe(false)
    const revealed = await search({ ...input, query: 'komiy', cap: 415 })
    expect(revealed.results[0]?.id).toBe('character:komiya')
  }
})

it('prefers a passenger over incidents containing their name', async () => {
  for (const query of ['Hiso', 'Hisoka']) {
    const result = await search({ ...options, query, cap: undefined })
    expect(result.results[0]?.id).toBe('character:hisoka')
  }
})

it('returns localized film genres from the same cached catalog', async () => {
  for (const locale of ['fr', 'en'] as const) {
    const result = await search({ ...options, locale, cap: 410, section: 'film' })
    expect(result.results.find((r) => r.href === '/cinema/morenas-game')?.excerpt).toBe(
      locale === 'fr' ? 'Thriller psychologique' : 'Psychological thriller',
    )
  }
})
it('includes undated films at or beyond the last chapter', async () => {
  const { latestChapter } = await loadSearchCatalog()
  for (const cap of [latestChapter - 1, latestChapter, latestChapter + 1, undefined]) {
    const result = await search({ ...options, query: 'Beyond', section: 'film', cap })
    expect(result.results.some((item) => item.href === '/cinema/beyond-neroes-children')).toBe(
      cap !== latestChapter - 1,
    )
    expect(result.spoilerLimit).toBe(cap ?? null)
  }
})
it('classifies game roots and variants without matching unrelated prefixes', async () => {
  const { documents } = await loadSearchCatalog()
  for (const href of [
    '/arena',
    '/hunt',
    '/infiltration',
    '/strategy',
    '/fighting',
    '/investigation',
  ]) {
    const doc = documents.find((d) => d.href === href)
    if (!doc) throw Error(href)
    for (const suffix of ['', '/', '?mode=1', '#play', '/match']) {
      expect(sectionOf({ ...doc, href: href + suffix })).toBe('game')
    }
    expect(sectionOf({ ...doc, href: href + 's' })).toBe('page')
  }
})

it('offers the same undated film through discovery and cinema only at full coverage', async () => {
  const { documents, latestChapter } = await loadSearchCatalog()
  const film = documents.find((doc) => doc.onlyUncapped && doc.id.startsWith('film:'))
  if (!film) throw Error('Missing undated film fixture')
  const mock = vi
    .spyOn(catalog, 'loadSearchCatalog')
    .mockResolvedValue({ latestChapter, documents: [film] })
  try {
    for (const cap of [latestChapter - 1, latestChapter, latestChapter + 1]) {
      const event = {
        url: new URL('https://example.test/fr/discover'),
        cookies: { get: () => String(cap) },
      } as unknown as Parameters<typeof GET>[0]
      const response = await GET(event)
      expect(response.headers.get('location')).toBe(
        '/fr' + (cap < latestChapter ? '/guide' : film.href),
      )
      const page = await cinema({ cookies: event.cookies } as Parameters<typeof cinema>[0])
      if (!page) throw Error('Missing cinema page')
      expect(
        page.films.some((item: { slug: string }) => '/cinema/' + item.slug === film.href),
      ).toBe(cap >= latestChapter)
    }
  } finally {
    mock.mockRestore()
  }
})
it('recognizes free visits without making the source guide a game', async () => {
  const { documents } = await loadSearchCatalog()
  const free = documents.find((d) => d.href === '/tour?world=free')
  if (!free) throw Error('Missing tour')
  for (const href of [
    '/tour/?world=free&lang=en',
    '/tour?x=1&world=free',
    '/tour?world=other',
    '/tour/',
  ]) {
    expect(sectionOf({ ...free, href })).toBe('game')
  }
  expect(sectionOf({ ...free, href: '/tour/sources' })).toBe('page')
})
