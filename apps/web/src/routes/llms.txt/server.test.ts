import { lastChapter } from '$lib/server/voyageFixture'
import { voyageNotes } from '$lib/server/voyageNotes'
import { fullDiscoveryDocument } from '$lib/server/discovery-documents'
import { describe, expect, it, vi } from 'vitest'
import { SITE_URL } from '$lib/seo/config'
import { SPOILER_COOKIE } from '$lib/server/spoiler'
import { GET as getFull } from '../llms-full.txt/+server'
import { GET } from './+server'

describe('llms.txt', () => {
  it.each([
    { path: '', locale: 'en', characters: '/characters', full: '/llms-full.txt' },
    { path: '/fr', locale: 'fr', characters: '/fr/characters', full: '/fr/llms-full.txt' },
  ])(
    'serves a short guide for $locale with localized links',
    async ({ path, locale, characters, full }) => {
      const response = await GET({ url: new URL(`${SITE_URL}${path}/llms.txt`) } as never)
      const body = await response.text()
      expect(response.headers.get('content-type')).toBe('text/plain; charset=utf-8')
      expect(response.headers.get('content-language')).toBe(locale)
      expect(response.headers.get('cache-control')).toContain('max-age=3600')
      expect(body).toContain('# Explore Black Whale')
      expect(body).toContain(
        locale === 'fr'
          ? 'Moteur de recherche et base de connaissances'
          : 'search engine and knowledge base',
      )
      expect(body).toContain(`(${SITE_URL}${path}/results?q=Kurapika)`)
      expect(body).toContain(`(${SITE_URL}${characters})`)
      expect(body).toContain(`(${SITE_URL}${full})`)
      expect(body).toContain(`(${SITE_URL}${path}/greed-island)`)
      expect(body).toContain('(https://greed-island.exploreblackwhale.com/)')
      expect(body).toContain('(https://greed-island.exploreblackwhale.com/cards)')
      expect(body).toContain(`(${SITE_URL}/sitemap.xml)`)
      expect(body).toContain(`(${SITE_URL}${path}/war/kakin-princes)`)
      expect(body).toContain(`(${SITE_URL}${path}/war/who-knows-what)`)
      for (const file of ['answers.json', 'catalog.json', 'feed.xml', 'sources.md', 'graph.jsonld'])
        expect(body).toContain(SITE_URL + path + '/theories/' + file)
      for (const route of ['/clash', '/nen-simulator', '/nen-academy'])
        expect(body).toContain(SITE_URL + path + route)
      expect(body).toContain(SITE_URL + path + '/cite/answers.json')
      expect(body).toContain(`[Hunter Earth](${SITE_URL}${path}/earth)`)
      expect(body.length).toBeLessThan(3_000)
    },
  )
})

describe('llms-full.txt', () => {
  const request = (path: string, limit?: string, cookieName = SPOILER_COOKIE) =>
    getFull({
      url: new URL(path, SITE_URL),
      cookies: { get: (name: string) => (name === cookieName ? limit : undefined) },
    } as never)

  it.each([
    { prefix: '', source: 'Manga chapters', locale: 'en' },
    { prefix: '/fr', source: 'Chapitres du manga', locale: 'fr' },
  ])(
    'exposes summaries, chapter references and dossier links in $locale',
    async ({ prefix, source, locale }) => {
      const response = await request(`${prefix}/llms-full.txt`)
      const body = await response.text()
      expect(response.status).toBe(200)
      expect(response.headers.get('content-language')).toBe(locale)
      expect(response.headers.get('vary')).toBe('Cookie')
      expect(body).toContain(`[Kurapika](${SITE_URL}${prefix}/characters/kurapika)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/abilities/bungee-gum)`)
      expect(body).toContain(
        `(${SITE_URL}${prefix}/events/ch-345-tserriednich-is-revealed-as-a-serial-killer)`,
      )
      expect(body).toContain(`${source} — 345`)
      expect(body).not.toContain(`${source} — unknown`)
      expect(body).toContain('Jump Ryu! vol. 21')
      expect(body).toContain(locale === 'fr' ? 'Avant de mourir, Hisoka' : 'Before dying, Hisoka')
      expect(body).not.toMatch(/autopsie Nen|After her death, Hisoka|Au-delà des abandons/i)
      expect(body).toContain(
        locale === 'fr' ? 'Beyond se livre aux Zodiaques' : 'Beyond surrenders to the Zodiacs',
      )
      expect(body).toContain(`(${SITE_URL}${prefix}/cinema/hisoka-vs-chrollo)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/cinema/hisoka-vs-chrollo/source.md)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/greed-island)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/theories/arena/silent-majority)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/cinema/guides/trailers)`)
      expect(body).toContain(`(${SITE_URL}${prefix}/cinema/guides/succession-war)`)
    },
  )

  it.each(['en', 'fr'] as const)(
    'serves a partial document first on a cold %s cache',
    async (locale) => {
      vi.resetModules()
      const { GET: coldGet } = await import('../llms-full.txt/+server')
      const url = new URL(locale === 'fr' ? '/fr/llms-full.txt' : '/llms-full.txt', SITE_URL)
      const fetchDocument = (cap?: string) =>
        coldGet({
          url,
          cookies: { get: (name: string) => (name === SPOILER_COOKIE ? cap : undefined) },
        } as never)
      const first = await fetchDocument('359')
      expect(first.status).toBe(200)
      expect(first.headers.get('cache-control')).toBe('private, no-store')
      const partial = await first.text()
      expect(partial).toContain(voyageNotes.get(359)![locale])
      expect(partial).not.toContain(voyageNotes.get(360)![locale])
      const second = await fetchDocument()
      expect(second.status).toBe(200)
      const complete = await second.text()
      expect(complete).toContain(voyageNotes.get(lastChapter)![locale])
      expect(complete).toContain('/characters/kurapika')
      expect(complete).toEqual(fullDiscoveryDocument(locale))
    },
  )

  it.each(['en', 'fr'] as const)(
    'keeps the warmed %s document intact across partial requests',
    async (locale) => {
      const path = (locale === 'fr' ? '/fr' : '') + '/llms-full.txt'
      const complete = await (await request(path)).text()
      const hidden = voyageNotes.get(412)![locale]
      expect(complete).toContain(hidden)
      for (const cookie of [SPOILER_COOKIE, 'spoiler_limit']) {
        for (const cap of [411, 359, 419]) {
          const response = await request(path, String(cap), cookie)
          expect(response.status).toBe(200)
          expect(response.headers.get('cache-control')).toBe('private, no-store')
          expect(response.headers.get('vary')).toBe('Cookie')
          const text = await response.text()
          expect(text).toContain(voyageNotes.get(cap)![locale])
          expect(text).not.toContain(voyageNotes.get(cap + 1)![locale])
          expect(text).not.toContain('/chapters/' + (cap + 1))
          expect(text).not.toContain('/theories/arena/')
          expect(text).not.toMatch(/\/(events|cinema|characters|abilities)\//)
          expect(text).toEqual(fullDiscoveryDocument(locale, cap))
        }
      }
      expect(fullDiscoveryDocument(locale, 0)).not.toContain('/chapters/')
      expect(await (await request(path, String(lastChapter))).text()).toEqual(complete)
      expect(await (await request(path)).text()).toEqual(complete)
    },
  )

  it.each([SPOILER_COOKIE, 'spoiler_limit'])(
    'withholds summaries when %s caps the catalogue',
    async (cookie) => {
      const response = await request('/fr/llms-full.txt', '340', cookie)
      expect(response.status).toBe(403)
      expect(response.headers.get('cache-control')).toBe('private, no-store')
      expect(await response.text()).not.toContain('/characters/kurapika')
    },
  )
})
