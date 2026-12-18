import { it, expect } from 'vitest'
import { navigationKey, validNavigation } from '$lib/search/navigation'
import { suggestionHref } from '$lib/search/choice'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { load } from '../../routes/results/+page.server'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
const url = (path: string) => new URL(path, 'https://example.test')
const find = (query: string, path: string, cap?: number) =>
  search({ query, nav: navigationKey(url(path)), locale: 'fr', semantic: false, cap })

it.each([
  ['Couloir avant', '/fr/ship?tier=tier-4', 'place:tier-4-forward-corridor'],
  ['Couloir avant', '/ship?tier=tier-2', 'place:tier-2-forward-corridor'],
  ['Hypotheiss', '/fr/chapters/418', 'chapter:418'],
  ['Hypotheiss', '/timeline#chapter-394', 'chapter:394'],
  ['Hypotheiss', '/war?chapter=386', 'chapter:386'],
  ['Who is vil?', '/characters/bill', 'character:bill'],
  ['Who is vil?', '/characters/vict', 'character:vict'],
  ['Que peux-tu me dire sur blel ?', '/characters/bille', 'character:bille'],
  [
    'Où se trouve epne cetryle sur le bateau ?',
    '/tour?space=tier-3-b-central-spine',
    'place:tier-3-b-central-spine',
  ],
  ['What can you tell me about rpice?', '/chapters', 'chapter:350'],
])('resolves %s from %s', async (query, path, id) => {
  const response = await find(query, path)
  expect(response.results[0].id).toBe(id)
  expect(response.ambiguousCount).toBeFalsy()
  expect(response.contextUsed).toBe(true)
})

it('keeps explicit chapter, deck and reading limits authoritative', async () => {
  expect((await find('Hypotheiss chapitre 394', '/chapters/418')).results[0].id).toBe('chapter:394')
  expect((await find('Couloir avant pont 4', '/ship?tier=tier-2')).results[0].deck).toBe('4-A')
  const capped = await find('Hypotheiss', '/chapters/418', 400)
  expect(capped.ambiguousCount).toBe(2)
  expect(capped.results.some((doc) => doc.chapter === 418)).toBe(false)
  expect((await find('Bill', '/characters/bille')).results[0].id).toBe('character:bill')
})

it('uses live subdecks, drops stale rooms, and excludes unrelated URL data', () => {
  expect(
    navigationKey(url('/fr/tour?space=old&tier=tier-1&q=private'), {
      tier: 'tier-3-b',
      space: null,
      chapter: 394,
    }),
  ).toBe('place|3-B|394')
  expect(navigationKey(url('/fr/ship?tier=tier-5&filters=private'))).toBe('place|5-A|')
  for (const value of [null, {}, 'https://example.test', 'place|9|100', 'character:foo||-3'])
    expect(validNavigation(value)).toBe('')
})

it('keeps unresolved candidates clickable under the original context', async () => {
  const query = 'Who is vil?'
  const nav = navigationKey(url('/war?chapter=358'))
  const response = await find(query, '/war?chapter=358')
  expect(response.ambiguousCount).toBe(2)
  for (const item of response.results.slice(0, 2)) {
    const href = suggestionHref(query, { ...response, nav }, item)
    const page = await load({
      url: url(href),
      cookies: { get: () => undefined },
      getClientAddress: () => 'nav-test',
      setHeaders: () => {},
    } as unknown as Parameters<typeof load>[0])
    expect(page).toMatchObject({ nav, selected: { id: item.id } })
  }
})
