import { verifyHistory } from './catalogueHistoryFixtures'
import { sectionOf, tabs } from '$lib/search/sections'
import { choicePrompt, refine, suggestionHref } from '$lib/search/choice'
import { expect, it, vi } from 'vitest'
import { render } from 'svelte/server'
import { resultMeta } from '$lib/search/resultMeta'
import SearchChoices from '$lib/search/SearchChoices.svelte'
import { createSiteSearch, type SearchContext } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

const route = vi.hoisted(() => ({ path: '/fr/results' }))
vi.mock('$app/stores', async () => {
  const { readable } = await import('svelte/store')
  return {
    page: readable({
      data: {},
      get url() {
        return new URL(route.path, 'https://example.test')
      },
    }),
  }
})

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const find = (query: string, filters: Partial<SearchContext> = {}) =>
  search({ query, locale: 'fr', cap: undefined, semantic: true, ...filters })

it.each([
  ['Couloir avnat au niveau 4', 'place:tier-4-forward-corridor'],
  ['Où est le couloir avant du pont 4 ?', 'place:tier-4-forward-corridor'],
  ['Pont 3-B épine centrale', 'place:tier-3-b-central-spine'],
  ['Starboard corridor deck 1-B', 'place:tier-1-b-starboard-corridor'],
  ['Hypotheiss chapitre 394', 'chapter:394'],
  ['Chapitre 418 Hypotheiss', 'chapter:418'],
  ['Personnage epl', 'character:gel'],
  ['Qui est epl ?', 'character:gel'],
  ['Capacité dysor', 'ability:voconte-hideout-doors'],
  ['Chapitre rpice', 'chapter:350'],
])('resolves %s using its context', async (query, id) => {
  const result = await find(query)
  expect(result.results[0]?.id).toBe(id)
  expect(result.ambiguousCount).toBeFalsy()
})

it('groups homonyms once with localized deck details and separate links', async () => {
  const result = await find('Couloir avant')
  const items = result.results.slice(0, result.ambiguousCount)
  expect(items.map((i) => i.deck).sort()).toEqual(['2', '3-A', '4-A', '5-A'])
  const html = render(SearchChoices, {
    props: { items, query: 'Couloir avant', section: 'all' },
  }).body
  expect(html).toContain('Quel lieu cherchez-vous ?')
  for (const item of items) {
    expect(html).toContain('Lieu · Pont ' + item.deck)
    expect(html).toContain('/fr' + item.href)
  }
  expect((await find('Couloir avant', { offset: 20 })).ambiguousCount).toBeFalsy()
})

it('respects precise subdecks, tabs and spoiler caps', async () => {
  const all = await find('tier 1 starboard corridor', { locale: 'en' })
  expect(all.ambiguousCount).toBe(2)
  expect(resultMeta(all.results[0], 'en')).toContain('Place · Tier 1-')
  const chapters = await find('Hypotheiss', { cap: 400 })
  expect(chapters.ambiguousCount).toBe(2)
  expect(chapters.results.every((row) => row.chapter !== 418)).toBe(true)
  expect((await find('Hypotheiss chapitre 418', { cap: 400 })).results).toEqual([])
  const people = await find('tar', { section: 'character' })
  expect(people.results[0].id).toBe('character:taler')
  expect(people.results.every((row) => row.kind === 'character')).toBe(true)
})

async function results(path: string, cap?: string) {
  const { load } = await import('../../routes/results/+page.server')
  return load({
    url: new URL(path, 'https://example.test'),
    cookies: { get: () => cap },
    setHeaders: () => {},
    getClientAddress: () => '127.0.0.1',
  } as unknown as Parameters<typeof load>[0])
}

it('rejects choices outside the group or beyond the current reading limit', async () => {
  expect(await results('/fr/results?q=blel&choice=character:kurapika')).toMatchObject({
    selected: null,
  })
  expect(await results('/fr/results?q=Hypotheiss&choice=chapter:418', '400')).toMatchObject({
    selected: null,
    response: { ambiguousCount: 2 },
  })
})

it.each(
  (
    [
      ['en', 'character', 'vil', 'character:bill'],
      ['en', 'character', 'anda', 'character:sandra'],
      ['en', 'character', 'kanpo', 'character:kako'],
      ['fr', 'character', 'salkwa', 'character:slakka'],
      ['en', 'character', 'tar', 'character:taler'],
      [
        'fr',
        'place',
        'zone de protecton des zemofins vp pont 2',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'place',
        'vap witness protqciton aea tier 2',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      ['en', 'place', 'bnauqet hall vestibue tier 1-A', 'place:tier-1-banquet-hall-vestibule'],
      ['fr', 'character', 'gitoa', 'character:ginta'],
      ['en', 'character', 'sayi', 'character:saiyu'],
      ['fr', 'character', 'blel', 'character:bill'],
      ['en', 'character', 'bizllo', 'character:bille'],
      ['en', 'character', 'moae', 'character:maor'],
      ['en', 'character', 'vtc', 'character:vict'],
      ['fr', 'character', 'entore', 'character:notre'],
      ['en', 'character', 'icc', 'character:vic'],
      [
        'fr',
        'place',
        'zoen de rkjection des temoins vip pont 2',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'place',
        'vip wtnes proetcton area tier 2',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      ['en', 'place', 'byanquet hall sesiuble tier 1-A', 'place:tier-1-banquet-hall-vestibule'],
    ] as const
  ).map(([locale, section, query, target]) => ({ locale, section, query, target })),
)(
  'refines $locale $section search "$query" with each offered link',
  async ({ locale, section, query, target }) => {
    const response = await find(query, { locale, section })
    const items = response.results.slice(0, response.ambiguousCount ?? 0)
    expect(items.length).toBeGreaterThan(1)
    expect(items.map((item) => item.id)).toContain(target)
    expect(new Set(items.map((item) => item.title + resultMeta(item, locale))).size).toBe(
      items.length,
    )
    route.path = locale === 'fr' ? '/fr/results' : '/results'
    const html = render(SearchChoices, { props: { items, section, query } }).body
    expect(html).toContain(locale === 'fr' ? 'Choisir' : 'Select')
    const links = Array.from(html.matchAll(/href="([^"]*choice=[^"]+)"/g), (match) =>
      match[1].replaceAll('&amp;', '&'),
    )
    expect(links).toHaveLength(items.length)
    for (const [index, path] of links.entries()) {
      const id = items[index].id
      expect(await results(path)).toMatchObject({
        query,
        section,
        selected: { id },
        response: { total: 1, ambiguousCount: 0, results: [{ id }] },
      })
    }
  },
)

it.each(tabs.filter((tab) => tab !== 'all'))(
  'offers close long titles in %s after multiple edits',
  async (section) => {
    const { documents, latestChapter } = await loadSearchCatalog()
    const pair = documents
      .filter((doc) => sectionOf(doc) === section)
      .slice(0, 2)
      .map((doc, i) => {
        const title = i ? 'Silver watchtower' : 'Silver watchtowers'
        return {
          ...doc,
          title,
          titleEn: title,
          titleFr: title,
          aliases: [],
          chapterTitles: undefined,
          uncappedAliases: [],
        }
      })
    const run = createSiteSearch({
      catalogue: async () => ({ documents: pair, latestChapter }),
      interpret: async () => null,
    })
    const closer = await run({
      query: 'silvre watchtoxer',
      section,
      locale: 'fr',
      cap: undefined,
      semantic: false,
    })
    expect(closer.results[0].title).toBe('Silver watchtower')
    expect(closer.ambiguousCount).toBeFalsy()
    const query = 'silvre watchtoxerz'
    const response = await run({ query, section, locale: 'fr', cap: undefined, semantic: false })
    expect(response.ambiguousCount).toBe(2)
    verifyHistory(response)
    route.path = '/fr/results'
    const html = render(SearchChoices, { props: { query, items: response.results, section } }).body
    expect(html).not.toContain('Quel résultat cherchez-vous')
    for (const item of response.results) {
      expect(html).toContain('choice=' + encodeURIComponent(item.id))
      expect(refine(response, item.id).response?.results).toEqual([item])
    }
  },
)

it('preserves the page when choosing among many chapter prefixes', async () => {
  route.path = '/fr/results'
  const query = 'chapi'
  const response = await find(query, { section: 'chapter', offset: 20 })
  expect(response.ambiguousCount).toBe(20)
  const html = render(SearchChoices, {
    props: { items: response.results, query, section: 'chapter', page: 2 },
  }).body
  const path = html.match(/href="([^"]*choice=[^"]+)"/)?.[1].replaceAll('&amp;', '&')
  expect(path).toContain('p=2')
  expect(await results(path!)).toMatchObject({
    current: 2,
    selected: { id: response.results[0].id },
  })
})

it('distinguishes mixed sections and leaves unrelated links alone', async () => {
  const response = await find('vil', { locale: 'en' })
  const group = response.results.slice(0, response.ambiguousCount)
  expect(choicePrompt(group, 'en')).toBe('Which result do you mean?')
  const other = response.results[response.ambiguousCount!]
  expect(suggestionHref('vil', response, other)).toBe(other.href)
})

it.each([
  ['en', 'Where is ple?', 'character:gel'],
  ['fr', 'Où est alfr ?', 'character:taler'],
  ['en', 'Can you summarize the chapter wazzning?', 'chapter:385'],
  ['fr', 'Peux-tu résumer le chapitre hypohtee au chapitre 394 ?', 'chapter:394'],
  [
    'en',
    'Could you show me the location staboard corqridor on deck 1-B?',
    'place:tier-1-b-starboard-corridor',
  ],
  ['fr', 'Où se trouve epne cetryle sur le bateau au pont 3-B ?', 'place:tier-3-b-central-spine'],
  [
    'fr',
    'Où se trouve zone de protecton des zemofins vp au pont 2 du Bureau de la Justice ?',
    'place:tier-2-ministry-of-justice-witness-protection',
  ],
  [
    'en',
    'Where is bnauqet hall vestibue at the double-door entrance?',
    'place:tier-1-banquet-hall-vestibule',
  ],
] as const)('uses %s context to resolve %s without a choice', async (locale, query, id) => {
  const response = await find(query, { locale })
  expect(response.results[0]?.id).toBe(id)
  expect(response.ambiguousCount).toBeFalsy()
})

it('preserves indistinguishable passengers, chapters and locations', async () => {
  const people = await find('Who is vil in chapter 358?', { locale: 'en' })
  expect(
    people.results
      .slice(0, people.ambiguousCount)
      .map((item) => item.id)
      .sort(),
  ).toEqual(['character:bill', 'character:vict'])
  expect((await find('Peux-tu résumer le chapitre hypohtee ?')).ambiguousCount).toBe(3)
  expect((await find('Où se trouve epne cetryle sur le bateau ?')).ambiguousCount).toBe(3)
})

it('does not use a hidden area to resolve a place', async () => {
  const response = await find(
    'Où est la zone de protection des témoins VIP du Bureau de la Justice ?',
    { cap: 399 },
  )
  expect(
    response.results.some(
      (item) => item.id === 'place:tier-2-ministry-of-justice-witness-protection',
    ),
  ).toBe(false)
})

it.each([
  ['fr', 'Lac Möbius'],
  ['en', 'Northern forest'],
] as const)(
  'distinguishes the expedition sector from the atlas entry in %s for %s',
  async (locale, query) => {
    const response = await find(query, { locale, section: 'place' })
    const choices = response.results.slice(0, response.ambiguousCount)
    expect(choices).toHaveLength(2)
    expect(new Set(choices.map((item) => resultMeta(item, locale))).size).toBe(2)
    verifyHistory(response)
  },
)
