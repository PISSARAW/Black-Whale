import { page } from '$app/stores'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import { expect, it, vi } from 'vitest'
import Seo from '../components/Seo.svelte'
import { appCover } from '../server/appCards'
import { coverSvg } from '../server/appCardSvg'
import { FILMS } from '../cinema/catalog'
import { cardUrl, resultCard, resultQuery, type AppCard } from './appCard'
import { morenaCard } from './morenaCard'
import { decodeMorenaChallenge } from '../tour/morenaChallenge'
import { GET } from '../../routes/og/[app]/card.png/+server'
import { cardPng } from '../server/theories/cardPng'
import { DEFAULT_IMAGE } from './config'

vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
vi.mock('../server/theories/cardPng', () => ({
  cardPng: vi.fn(async () => new Uint8Array([137, 80, 78, 71])),
}))

function cover(app: string, result: string, limit?: number) {
  const url = new URL('https://example.org')
  url.searchParams.set('result', result)
  return appCover(app, { locale: 'fr', url, limit })
}

it.each(['en', 'fr'] as const)(
  'renders Open Graph and X tags in %s without copying unrelated query fields',
  (locale) => {
    const path = locale === 'fr' ? '/fr/simulations' : '/simulations'
    const url = new URL(
      'https://exploreblackwhale.com' +
        path +
        resultQuery([400, 10, 2]) +
        '&branch=private&note=secret',
    )
    ;(page as unknown as Writable<unknown>).set({ url, data: { localizedContent: {} } })
    const card = resultCard('simulations', url)
    const head = render(Seo, { props: { card, title: 'Simulation' } }).head
    const image = cardUrl(card, locale)
    expect(head).toContain('property="og:image" content="' + image + '"')
    expect(head).toContain('name="twitter:image" content="' + image + '"')
    expect(head).toContain('property="og:url" content="' + url.origin + path + '?result=400.10.2"')
    expect(head).toContain('rel="canonical" href="' + url.origin + path + '"')
    expect(head).not.toMatch(/secret|private/)
  },
)

it('allows only known applications, fighters and bounded scores', () => {
  expect(cover('fighting', 'hisoka.chrollo.2.1')?.detail).toContain('2 – 1')
  expect(cover('fighting', 'solo.hisoka.1000.2.3')?.detail).toContain('1000 points')
  expect(cover('greed-island', 'gon.biscuit.1.0')?.title).toContain('Gon Freecss')
  for (const bad of [
    'hisoka.unknown.2.1',
    'hisoka.chrollo.100.0',
    '<svg>',
    '../../foo',
    'solo.hisoka.1.8.2',
  ]) {
    expect(cover('fighting', bad)).toEqual(cover('fighting', ''))
  }
  expect(cover('unknown', '')).toBeNull()
  expect(cover('fighting', 'hisoka.chrollo.2.1', 350)?.title).not.toContain('Hisoka')
})

it('keeps only validated challenge fields and puts only the streak and rounds on the image', () => {
  const challenge = decodeMorenaChallenge(
    btoa(
      JSON.stringify({
        v: 2,
        seed: 123,
        detectionSeed: 456,
        streak: 3,
        rounds: 9,
        verdict: 'forced',
        marked: null,
        loadout: { technique: null, bookmark: null },
        private: true,
      }),
    ),
  )
  const card = morenaCard(challenge)
  expect(card.result).toBe('3.9')
  expect(
    decodeMorenaChallenge(new URLSearchParams(card.query).get('challenge')),
  ).not.toHaveProperty('private')
  expect(cover('morena', '3.9')?.detail).toContain('Série 3')
  expect(cover('morena', '0.9')).toEqual(cover('morena', ''))
})

it('respects chapter limits and generates distinct hypothetical results', () => {
  expect(cover('scenarios', '402.4.10')?.detail).toContain('4 / 10')
  expect(cover('simulations', '402.4.10')?.detail).toContain('Entités 4')
  expect(cover('scenarios', '402.4.10', 380)).toEqual(cover('scenarios', ''))
  expect(cover('cinema', 'hisoka-vs-chrollo', 350)?.poster).toBeUndefined()
  expect(cover('cinema', '../../secret')?.poster).toBeUndefined()
})

it.each(['fr', 'en'] as const)(
  'renders all catalogue posters and app covers in %s',
  async (locale) => {
    const cards: AppCard[] = [
      { app: 'tiktok' },
      { app: 'morena' },
      { app: 'fighting' },
      { app: 'greed-island' },
      { app: 'simulations' },
      { app: 'scenarios' },
    ]
    for (const film of FILMS) cards.push({ app: 'cinema', result: film.slug })
    for (const card of cards) {
      const url = new URL(cardUrl(card, locale))
      const model = appCover(card.app, { locale, url })!
      if (card.result) expect(model.poster).toBe(card.result)
      const svg = await coverSvg(model)
      expect(svg).toContain('width="1200" height="630"')
      expect(svg).toContain('data:image/jpeg;base64,')
      expect(svg.replace(/base64,[^"]+/, '')).not.toMatch(/<script|undefined|NaN/)
    }
  },
)

function request(app: string, limit?: string) {
  const url = new URL('https://exploreblackwhale.com/fr/og/' + app + '/card.png')
  return GET({ params: { app }, url, cookies: { get: () => limit } } as unknown as Parameters<
    typeof GET
  >[0])
}
it('sets PNG and cache headers, isolates capped responses and recovers from renderer failures', async () => {
  const png = await request('tiktok')
  expect(png.headers.get('content-type')).toBe('image/png')
  expect(png.headers.get('content-language')).toBe('fr')
  expect(png.headers.get('vary')).toBe('Cookie')
  expect((await request('cinema', '350')).headers.get('cache-control')).toContain('private')
  await expect(request('other')).rejects.toMatchObject({ status: 404 })
  vi.mocked(cardPng).mockRejectedValueOnce(new Error('unavailable'))
  const fallback = await request('fighting')
  expect(fallback.status).toBe(302)
  expect(fallback.headers.get('location')).toBe(DEFAULT_IMAGE)
})
