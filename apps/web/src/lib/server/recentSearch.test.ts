import { afterEach, expect, it, vi } from 'vitest'
import { get } from 'svelte/store'
import { navigationKey } from '$lib/search/navigation'
import {
  clearRecent,
  recent,
  rememberVisit,
  rememberSearch,
  remember,
  withRecent,
  startRecent,
} from '$lib/search/recent'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
afterEach(() => {
  clearRecent()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it.each(
  (
    [
      ['en', 'Who is vil?', 'event||358', '/characters/bill', 'character:bill'],
      [
        'fr',
        'Où se trouve zone de protecton des zemofins vp sur le bateau ?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'Where is vap witness protqciton aea on the ship?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'Where is bnauqet hall vestibue on the ship?',
        'place|1-A|',
        '/tour?space=tier-1-banquet-hall-vestibule',
        'place:tier-1-banquet-hall-vestibule',
      ],
      [
        'fr',
        'Que peux-tu me dire sur zoen de rkjection des temoins vip ?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'What can you tell me about vip wtnes proetcton area?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'What can you tell me about byanquet hall sesiuble?',
        'place|1-A|',
        '/tour?space=tier-1-banquet-hall-vestibule',
        'place:tier-1-banquet-hall-vestibule',
      ],
      [
        'en',
        'Could you show me the location ami corridro?',
        'place|5-A|',
        '/tour?space=tier-5-main-corridor',
        'place:tier-5-main-corridor',
      ],
      [
        'fr',
        'Peux-tu me montrer le lieu zne de protection des emoins fip ?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'Could you show me the location ivp witness protection arae?',
        'place|2|',
        '/tour?space=tier-2-ministry-of-justice-witness-protection',
        'place:tier-2-ministry-of-justice-witness-protection',
      ],
      [
        'en',
        'Could you show me the location banquet hall vestinbpule?',
        'place|1-A|',
        '/tour?space=tier-1-banquet-hall-vestibule',
        'place:tier-1-banquet-hall-vestibule',
      ],
    ] as const
  ).map(([locale, query, nav, path, id]) => ({ locale, query, nav, path, id })),
)(
  'resolves $locale "$query" only with consistent recent activity',
  async ({ locale, query, nav, path, id }) => {
    const base = await search({ locale, query, nav, cap: undefined, semantic: false })
    expect(base.ambiguousCount).toBe(2)
    expect(withRecent(base, [])).toBe(base)
    rememberSearch(base)
    expect(get(recent)).toHaveLength(0)
    rememberVisit(navigationKey(new URL(path, 'https://example.test')))
    const resolved = withRecent(base, get(recent))
    expect(resolved?.results[0].id).toBe(id)
    expect(resolved?.ambiguousCount).toBe(0)
    expect(resolved?.results.length).toBe(base.results.length)
    const other = base.results.slice(0, 2).find((item) => item.id !== id)!
    remember(other.id)
    expect(withRecent(base, get(recent))).toBe(base)
    clearRecent()
    remember(other.id)
    expect(withRecent(base, get(recent))?.results[0].id).toBe(other.id)
  },
)

it('learns from an identified search and a previously visited parent room', async () => {
  const find = (query: string) => search({ query, locale: 'en', semantic: true, cap: undefined })
  rememberSearch(await find('Bill'))
  expect(withRecent(await find('Who is vil?'), get(recent))?.results[0].id).toBe('character:bill')
  rememberSearch(await find('Ministry of Justice'))
  const vip = await find('VIP Witness Protection Area')
  expect(withRecent(vip, get(recent))?.results[0].id).toBe(
    'place:tier-2-ministry-of-justice-witness-protection',
  )
  expect(withRecent(await find('Vict'), get(recent))?.results[0].id).toBe('character:vict')
})

it('does not reintroduce a hidden target or override the current view', async () => {
  remember('chapter:418')
  const find = (nav: string, cap?: number) =>
    search({ query: 'Hypotheiss', locale: 'en', semantic: true, nav, cap })
  const capped = await find('', 400)
  expect(withRecent(capped, get(recent))).toBe(capped)
  const current = await find('chapter:394||394')
  expect(withRecent(current, get(recent))?.results[0].id).toBe('chapter:394')
})

it('limits the tab history, expires it and clears storage', () => {
  vi.useFakeTimers()
  const store = new Map<string, string>()
  vi.stubGlobal('sessionStorage', {
    setItem: (k: string, v: string) => store.set(k, v),
    getItem: (k: string) => store.get(k),
    removeItem: (k: string) => store.delete(k),
  })
  const stop = startRecent()
  for (let n = 0; n < 16; n++) remember('chapter:' + (360 + n))
  expect(get(recent)).toHaveLength(12)
  expect(store.size).toBe(1)
  vi.advanceTimersByTime(1800001)
  expect(get(recent)).toEqual([])
  expect(store.size).toBe(0)
  remember('character:bill')
  clearRecent()
  expect(store.size).toBe(0)
  stop()
})
