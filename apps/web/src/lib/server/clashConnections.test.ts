import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { describe, expect, it, vi } from 'vitest'
import { FIGHTING_ROSTER } from '@black-whale/clash/roster'
import FightSocial from '$lib/components/fighting/FightSocial.svelte'
import ClashExplore from '$lib/clash/ClashExplore.svelte'
import { clashConnections } from './clashConnections'
import { clashPath } from './clashIndex'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { visibleSearchDocuments } from './siteSearchRanking'
import { sectionOf } from '$lib/search/sections'
import { readDataFile } from './data-files'
import type { CatalogCharacterRecord } from './character-profile'
vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
async function profile(path: string, limit: number | null) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  ;(page as unknown as Writable<unknown>).set({
    url,
    data: { localizedContent: {}, spoilerFilter: { limit } },
  })
  const connections = await clashConnections('kurapika', limit)
  return render(ClashExplore, { props: { name: 'Kurapika', connections, capped: limit !== null } })
    .body
}
describe('Clash discovery across Explore Black Whale', () => {
  it('indexes each fighter exactly once as a game with a return path from the archive', async () => {
    const { documents } = await loadSearchCatalog()
    const profiles = documents.filter((doc) => doc.href.startsWith('/clash/'))
    const people = await readDataFile<CatalogCharacterRecord[]>('characters/characters.json')
    expect(profiles).toHaveLength(FIGHTING_ROSTER.length)
    for (const fighter of FIGHTING_ROSTER) {
      const person = people.find((p) => p.id === fighter.modelId)
      expect(person, fighter.id).toBeDefined()
      const path = clashPath(person!, null)
      expect(path).toBe('/clash/' + fighter.id)
      const doc = profiles.find((d) => d.href === path)!
      expect(sectionOf(doc)).toBe('game')
      if (doc.chapter) {
        expect(visibleSearchDocuments([doc], doc.chapter - 1)).toHaveLength(0)
        expect(visibleSearchDocuments([doc], doc.chapter)).toHaveLength(1)
      }
    }
  })
  it('finds a fighter by name in Games in both languages', async () => {
    for (const locale of ['en', 'fr'] as const) {
      const results = await search({
        locale,
        query: 'Clash Kurapika',
        cap: undefined,
        section: 'game',
        semantic: false,
      })
      expect(results.results[0].href).toBe('/clash/kurapika')
    }
  })
  it('respects aliases and rejects premature identities', async () => {
    expect((await clashConnections('chrollo', null))?.slug).toBe('chrollo-lucilfer')
    expect(await clashConnections('theta', 0)).toBeNull()
    expect(
      clashPath(
        {
          id: 'theta',
          firstAppearanceChapterId: 'ch-365',
          identityRevealedInChapterId: 'ch-370',
        } as CatalogCharacterRecord,
        369,
      ),
    ).toBeUndefined()
  })
  it('connects all destinations and a matching specimen through localized URLs', async () => {
    const html = await profile('/fr/clash/kurapika', null)
    for (const path of [
      'results?q=Kurapika',
      'characters/kurapika',
      'ship',
      'tour?world=free',
      'timeline',
      'nen-archive?entry=',
      'nen-academy',
      'theories?q=Kurapika',
      'hunter',
      'cinema',
      'shorts',
      'tiktok',
      'abilities/dowsing-chain',
    ])
      expect(html).toContain('/fr/' + path)
    expect(html).toContain('HlVzdMmW8C4')
  })
  it('keeps undated ownership, NenDex and external companion videos out of limited views', async () => {
    const html = await profile('/clash/kurapika', 370)
    expect(html).toContain('/characters/kurapika')
    expect(html).toContain('Visible abilities')
    expect(html).not.toContain('dowsing-chain')
    expect(html).not.toContain('nen-archive')
    expect(html).not.toContain('HlVzdMmW8C4')
  })

  it('keeps the game hub ahead of individual fighters for a general query', async () => {
    const results = await search({
      locale: 'fr',
      query: 'Clash',
      cap: undefined,
      section: 'game',
      semantic: false,
    })
    expect(results.results[0].href).toBe('/clash')
  })
  it('reopens the exact match, deduplicates mirror profiles and omits unavailable picks', () => {
    const show = (fighters: ('theta' | 'hisoka')[]) => {
      ;(page as unknown as Writable<unknown>).set({
        url: new URL('https://exploreblackwhale.com/fr/fighting'),
        data: { localizedContent: {}, spoilerFilter: { limit: 370 }, playable: { fighters } },
      })
      return render(FightSocial, { props: { fighters: ['theta', 'hisoka'] } }).body
    }
    const html = show(['theta', 'hisoka'])
    expect(html).toContain('/fr/nen-simulator?fighter=theta&amp;enemy=hisoka')
    expect(html).toContain('/fr/clash/theta#explore')
    const limited = show(['hisoka'])
    expect(limited).not.toContain('nen-simulator')
    expect(limited).not.toContain('/clash/theta')
    const mirror = render(FightSocial, { props: { fighters: ['hisoka', 'hisoka'] } }).body
    expect(mirror.match(/clash\/hisoka/g)).toHaveLength(1)
  })
})
