import { describe, expect, it, vi } from 'vitest'
import { selectEvent } from '@black-whale/canon-engine'
import { FILMS, filmPath, filmIsReadable } from '$lib/cinema/catalog'
import { listCases } from '$lib/investigation/catalog'
import { SITE_URL } from '$lib/seo/config'
import { mangaViewById } from '$lib/tour/mangaViews'
import { MORENA_MODE_CHAPTER } from '$lib/tour/modePaths'
import { readShipUrlState } from '../../routes/ship/shipUrlState'
import { GET as sitemap } from '../../routes/sitemap.xml/+server'
import { load as loadJourney } from '../../routes/journeys/[slug]/+page.server'
import { load as loadIndex } from '../../routes/journeys/+page.server'
import { loadAbilityVisibility } from './ability-visibility'
import { readDataFile } from './data-files'
import { discoveryGuides, fullDiscoveryDocument } from './discovery-documents'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { forkEvent } from './forkEvent'
import { journeys, journeyPath } from './journeyCatalog'
import { journeyContext, journeyDetail, journeyIndex } from './journeys'
import { scenarios } from './scenarios'
import { loadSearchCatalog } from './siteSearchCatalog'
import { visibleSearchDocuments } from './siteSearchRanking'
import { SPOILER_COOKIE } from './spoiler'
import { voyageChapter } from './voyage'
import { questionTopic } from './voyageQuestions'

const url = (path: string) => new URL(path, SITE_URL)
const pages = import.meta.glob('../../routes/**/+page.svelte')
const request = (slug: string, cap: number) => ({
  params: { slug },
  url: url('/fr/journeys/' + slug),
  cookies: { get: (name: string) => (name === SPOILER_COOKIE ? String(cap) : undefined) },
  setHeaders: vi.fn(),
})
const languages = ['fr', 'en'] as const

describe('Black Whale journeys', () => {
  it('targets selectable onboard events, locations, characters and Nen abilities', async () => {
    const locations = (
      await readDataFile<{ id: string; parentLocationId: string | null }[]>(
        'locations/locations.json',
      )
    ).map((l) => ({ ...l, slug: l.id }))
    const characters = await readDataFile<{ id: string; firstAppearanceChapterId: string }[]>(
      'characters/characters.json',
    )
    const abilities = await loadAbilityVisibility()
    const events =
      await readDataFile<
        { id: string; chapter: number; occursOnBlackWhale?: boolean; sequence: number }[]
      >('events/events.json')
    for (const item of journeys) {
      const { paths } = journeyDetail(item.slug, 'fr', item.chapter)!
      const event = events.find((e) => e.id === item.event)!
      expect(event.chapter).toBe(item.chapter)
      expect(event.occursOnBlackWhale).not.toBe(false)
      expect(readableEvent(event.id, item.chapter)).toBe(true)
      const map = url(paths.map)
      expect(readShipUrlState(map, locations), item.slug).toMatchObject({
        tier: 'tier-' + item.place[0],
        location: item.place[1],
      })
      const rows = [
        { id: 'db-key', sourceId: event.id, sequence: event.sequence },
        { id: 'other', sequence: 1 },
      ]
      expect(selectEvent(rows, { eventId: map.searchParams.get('eventId') }).event?.id).toBe(
        'db-key',
      )
      expect(forkEvent(rows, url(paths.simulation).searchParams, item.chapter)).toBe('db-key')
      expect(forkEvent([], url(paths.simulation).searchParams, item.chapter - 1)).toBeNull()
      const person = characters.find((c) => c.id === item.person[0])!
      expect(Number(person.firstAppearanceChapterId.slice(3))).toBeLessThanOrEqual(item.chapter)
      if (item.ability) expect(abilities.isVisible(item.ability[0], item.chapter)).toBe(true)
    }
  })
  it('keeps off-ship events out of the map and lab and rejects invalid starting points', async () => {
    const events = (await voyageChapter('383', { locale: 'en' }))!.events
    expect(events.filter((e) => e.aboard).map((e) => e.id)).toEqual([
      'ch-383-melody-covers-the-twins-escape',
      'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale',
    ])
    const rows = [{ id: 'db-key', sourceId: 'ch-393-bonolenov-kills-lynch' }]
    for (const query of ['', 'eventId=unknown', 'eventId=db-key', 'eventId=' + rows[0].sourceId]) {
      expect(forkEvent(rows, new URLSearchParams(query), 404)).toBeNull()
    }
  })
  function verifyFilm(item: (typeof journeys)[number], path: string | undefined) {
    if (item.film) {
      const film = FILMS.find((f) => f.slug === item.film)!
      expect(journeyDetail(item.slug, 'en')?.paths.film).toBe(filmPath(film))
      expect(path).toBe(filmIsReadable(film, item.chapter) ? filmPath(film) : undefined)
    }
  }
  it('matches real game, film, 3D and political scenario inputs', async () => {
    for (const item of journeys) {
      const { paths } = journeyDetail(item.slug, 'en', item.chapter)!
      if (item.view) {
        const view = mangaViewById(url(paths.view!).searchParams.get('mangaView'))
        expect(view?.chapter, item.slug).toBeLessThanOrEqual(item.chapter)
      }
      if (item.source) {
        const params = url(paths.scenario!).searchParams
        expect(params.get('chapter')).toBe(String(item.chapter))
        const panel = await scenarios(item.chapter, 'fr', params)
        expect(panel.model.source, item.slug).toBe(item.source)
        expect(panel.rows.length).toBeGreaterThan(0)
      }
      verifyFilm(item, paths.film)
      if (item.game === 'investigate')
        expect(listCases('fr', item.chapter).map((c) => '/investigation/' + c.slug)).toContain(
          paths.game,
        )
      else if (item.game)
        expect(Object.keys(pages)).toContain('../../routes' + paths.game + '/+page.svelte')
      if (item.game === 'morena') expect(item.chapter).toBeGreaterThanOrEqual(MORENA_MODE_CHAPTER)
    }
  })
  it.each(languages)(
    'keeps search, navigation and text guides behind the same chapter in %s',
    async (locale) => {
      const prefix = locale === 'fr' ? '/fr' : ''
      const { documents } = await loadSearchCatalog()
      const docs = documents.filter((d) => d.id.startsWith('journey:'))
      const xml = await (await sitemap({} as never)).text()
      const base = SITE_URL + prefix
      const paths = ['/journeys', ...journeys.map(journeyPath)]
      expect(new Set(paths).size).toBe(paths.length)
      expect(paths.length).toBeGreaterThan(10)
      expect(discoveryGuides[locale]).toContain('(' + base + '/journeys)')
      for (const path of paths) expect(xml.split('<loc>' + base + path + '</loc>')).toHaveLength(2)
      for (const item of journeys) {
        const href = journeyPath(item)
        const { chapter } = item
        const detail = journeyDetail(item.slug, locale, chapter)!
        expect(detail.title.trim()).not.toBe('')
        expect(detail.focus.trim()).not.toBe('')
        const [topic, id] = item.question.split('#')
        expect(questionTopic(topic, locale, chapter)?.cards.some((c) => c.id === id)).toBe(true)
        for (const cap of [chapter - 1, chapter]) {
          const allowed = cap === chapter
          expect(journeyIndex(locale, cap).some((j) => j.href === href)).toBe(allowed)
          expect(visibleSearchDocuments(docs, cap).some((d) => d.href === href)).toBe(allowed)
          expect(fullDiscoveryDocument(locale, cap).includes('(' + base + href + ')')).toBe(allowed)
          for (const path of Object.values(detail.paths)) {
            if (!path) continue
            const context = journeyContext(url(prefix + path), cap)
            expect(
              context.some((j) => j.href === href),
              path,
            ).toBe(allowed)
          }
        }
      }
    },
  )
  it('never attaches unrelated journeys to generic or mismatched selectors', () => {
    for (const path of [
      '/ship',
      '/simulations',
      '/tour?mangaView=unknown',
      '/scenarios?chapter=410&source=unknown',
      '/tour',
      '/cinema/hisoka-vs-chrollo',
    ])
      expect(journeyContext(url(path))).toEqual([])
    expect(journeyContext(url('/cinema/beyond-neroes-children'), 410)).toEqual([])
  })
  it('returns a private filtered response or 404 for future and unknown journeys', async () => {
    const event = request('morena', 410)
    expect(await loadJourney(event as never)).toMatchObject({
      chapter: 410,
      game: 'Négocier avec Morena',
      brief: { href: '/cite#morena' },
    })
    expect(event.setHeaders).toHaveBeenCalledWith({
      'cache-control': 'private, no-store',
      vary: 'Cookie',
    })
    for (const item of journeys) {
      const denied = request(item.slug, item.chapter - 1)
      expect(() => loadJourney(denied as never)).toThrow(expect.objectContaining({ status: 404 }))
    }
    expect(() => loadJourney(request('unknown', 420) as never)).toThrow(
      expect.objectContaining({ status: 404 }),
    )
    expect(await loadIndex(request('', 358) as never)).toEqual({ journeys: [] })
    expect(await loadJourney(request('silent-majority', 370) as never)).toMatchObject({
      brief: undefined,
    })
  })
})
