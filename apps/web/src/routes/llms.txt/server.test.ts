import { describe, expect, it } from 'vitest'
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
      expect(body).toContain(`(${SITE_URL}${characters})`)
      expect(body).toContain(`(${SITE_URL}${full})`)
      expect(body).toContain(`(${SITE_URL}${path}/greed-island)`)
      expect(body).toContain('(https://greed-island.exploreblackwhale.com/)')
      expect(body).toContain(`(${SITE_URL}/sitemap.xml)`)
      expect(body).toContain(`(${SITE_URL}${path}/war/kakin-princes)`)
      expect(body).toContain(`(${SITE_URL}${path}/war/who-knows-what)`)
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
      expect(body).toContain(`(${SITE_URL}${prefix}/greed-island)`)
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
