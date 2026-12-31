import Recommendations from './Recommendations.svelte'
import { connections } from './links'
import Trailer from '../../routes/cinema/[film]/trailer/+page.svelte'
import { load as preview } from '../../routes/cinema/[film]/trailer/+page.server'
import type { PageData as TrailerData } from '../../routes/cinema/[film]/trailer/$types'
import { GET as videoMap } from '../../routes/sitemap-video.xml/+server'
import { GET as feed } from '../../routes/cinema.rss/+server'
import { existsSync } from 'node:fs'
import { render } from 'svelte/server'
import type { Writable } from 'svelte/store'
import type { PageData as IndexData } from '../../routes/cinema/$types'
import type { PageData as FilmData } from '../../routes/cinema/[film]/$types'
import { describe, expect, it, vi } from 'vitest'
import { page } from '$app/stores'
import Index from '../../routes/cinema/+page.svelte'
import Detail from '../../routes/cinema/[film]/+page.svelte'
import { load as index } from '../../routes/cinema/+page.server'
import { load as detail } from '../../routes/cinema/[film]/+page.server'
import { collections, filmPoster, FILMS } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'

vi.mock('$env/dynamic/private', () => ({ env: { CINEMA_TRAILERS_PUBLISHED_AT: '2026-12-01' } }))
vi.mock('$app/stores', async () => ({ page: (await import('svelte/store')).writable() }))
vi.mock('$lib/server/effectiveLimit', () => ({
  cinemaLimit: (cookies: { limit?: number }) => cookies.limit,
}))

function visit(path: string) {
  const url = new URL(path, 'https://exploreblackwhale.com')
  ;(page as unknown as Writable<unknown>).set({ url, data: {} })
  return url
}

async function catalogue(path: string, limit?: number) {
  const url = visit(path)
  const data = await index({ url, cookies: { limit } } as unknown as Parameters<typeof index>[0])
  return render(Index, {
    props: { data: { ...data, spoilerFilter: { limit: limit ?? null } } as IndexData },
  }).body
}

function loadTrailer(slug: string, url: URL, limit?: number) {
  return preview({ url, params: { film: slug }, cookies: { limit } } as unknown as Parameters<
    typeof preview
  >[0])
}

describe('Cinema collections', () => {
  it.each(['en', 'fr'] as const)(
    'renders every collection and playable video in %s',
    async (locale) => {
      const path = locale === 'fr' ? '/fr/cinema' : '/cinema'
      const body = await catalogue(path)
      for (const label of Object.values(collections)) expect(body).toContain(label[locale])
      const ids = new Set<string>()
      async function checkFilm(film: (typeof FILMS)[number]) {
        const href = path + '/' + film.slug
        expect(body).toContain('href="' + href + '"')
        const release = PUBLISHED_RELEASES[film.slug]
        if (!release) return
        expect(existsSync('static' + filmPoster(film))).toBe(true)
        const url = visit(href)
        const data = await detail({
          url,
          params: { film: film.slug },
          cookies: {},
        } as unknown as Parameters<typeof detail>[0])
        const html = render(Detail, { props: { data: data as FilmData } })
        const prefix = locale === 'fr' ? '/fr' : ''
        verifyFilmDetails(film, html, url)
        if (!release.film && release.trailer) {
          expect(html.body).toContain('/embed/' + release.trailer.id)
          ids.add(release.trailer.id)
          return
        }
        if (!release.film) throw new Error('Missing primary video')
        expect(html.body).toContain('/embed/' + release.film.id)
        ids.add(release.film.id)
        if (release.trailer || film.trailer) {
          expect(body).toContain('href="' + href + '/trailer"')
          expect(html.body).toContain('id="trailer"')
          expect(html.body).toContain('href="' + href + '/trailer"')
          const trailerUrl = visit(href + '/trailer?t=9')
          const trailer = await loadTrailer(film.slug, trailerUrl)
          const rendered = render(Trailer, { props: { data: trailer as TrailerData } })
          expect(rendered.head).toContain(
            'rel="canonical" href="' + trailerUrl.origin + trailerUrl.pathname + '"',
          )
          for (const item of connections(film))
            expect(rendered.body).toContain('href="' + prefix + item.path + '"')
          expect(rendered.head).toContain('VideoObject')
          expect(rendered.head).toContain('type="text/markdown"')
          expect(rendered.head).toContain('"@type":"Question"')
          expect(rendered.head).toContain(trailerUrl.origin + trailerUrl.pathname + '#qa-watch')
          expect(rendered.body).toContain('id="qa-watch"')
          expect(rendered.body).toContain(trailerUrl.origin + trailerUrl.pathname + '/source.md')
          expect(rendered.body).toContain('href="' + href + '"')
          expect(rendered.body).not.toContain('/embed/' + release.film.id)
          if (release.trailer) {
            expect(rendered.body).toContain('/embed/' + release.trailer.id + '?start=9')
            expect(rendered.head).toContain('/embed/' + release.trailer.id)
            ids.add(release.trailer.id)
          } else {
            expect(rendered.body).toContain('/cinema-media/morenas-game.mp4#t=9')
            expect(rendered.body).toContain('id="transcript"')
            expect(rendered.body).toContain('morenas-game.fr.vtt')
          }
        }
      }

      function verifyFilmDetails(
        film: (typeof FILMS)[number],
        html: { body: string; head: string },
        url: URL,
      ) {
        const prefix = locale === 'fr' ? '/fr' : ''
        for (const item of connections(film))
          expect(html.body).toContain('href="' + prefix + item.path + '"')
        expect(html.head).toContain('VideoObject')
        expect(html.head).toContain('type="text/markdown"')
        expect(html.head).toContain('"@type":"Question"')
        expect(html.head).toContain(url.origin + url.pathname + '#qa-watch')
        expect(html.body).toContain('id="qa-watch"')
        expect(html.body).toContain(url.origin + url.pathname + '/source.md')
        expect(html.body).not.toContain('<iframe')
        expect(
          html.body.match(/<a [^>]*href="https:\/\/www\.youtube-nocookie\.com\/embed\//g),
        ).toHaveLength(1)
        expect(html.body).toContain(
          locale === 'fr' ? 'aria-label="Lancer la lecture · ' : 'aria-label="Play · ',
        )
        expect(html.body).toContain('src="' + filmPoster(film) + '"')
        if (film.slug === 'morenas-game') {
          expect(html.body).toContain('/cinema/subtitles/niveau-zero.fr.vtt')
          expect(html.body).toContain('/cinema/subtitles/niveau-zero.en.vtt')
          expect(html.head).toContain(locale === 'fr' ? 'Borksen a disparu' : 'Borksen')
          expect(html.body).toContain('?t=5#watch')
          expect(html.head).toContain('"transcript":')
        } else expect(html.body).not.toContain('id="transcript"')
      }

      for (const film of FILMS) await checkFilm(film)
      expect(ids.size).toBe(32)
    },
  )
  it('omits empty collections and restricted trailers at chapter 396', async () => {
    const body = await catalogue('/fr/cinema', 396)
    expect(body).toContain('/fr/cinema/hisoka-vs-chrollo/trailer')
    expect(body).not.toContain('meteor-city')
    expect(body).not.toContain('collection-nen')
    expect(body).not.toContain('greed-island')
  })

  it.each(['silent-majority', 'unknown', 'meteor-city', 'zetsu'])(
    'rejects duplicate, missing or hidden trailers for %s',
    async (slug) => {
      await expect(
        loadTrailer(
          slug,
          visit('/cinema/' + slug + '/trailer'),
          slug === 'meteor-city' ? 396 : undefined,
        ),
      ).rejects.toMatchObject({ status: 404 })
    },
  )
  it('lists the trailer pages separately in the video sitemap and both feeds', async () => {
    const map = await (await videoMap({} as never)).text()
    for (const prefix of ['', '/fr']) {
      const url = visit(prefix + '/cinema.rss')
      const rss = await (await feed({ url, cookies: {} } as never)).text()
      for (const slug of ['hisoka-vs-chrollo', 'meteor-city', 'morenas-game']) {
        const path = url.origin + prefix + '/cinema/' + slug + '/trailer'
        expect(map).toContain('<loc>' + path + '</loc>')
        expect(rss).toContain('<link>' + path + '</link>')
      }
      expect(rss).not.toContain('silent-majority/trailer')
    }
  })
})

it('keeps the later Nen dossier out of film data and reverse recommendations until 386', async () => {
  const url = visit('/fr/cinema/silent-majority')
  const target = '/abilities/silent-majority'
  for (const limit of [370, 385, 386]) {
    const data = await detail({
      url,
      params: { film: 'silent-majority' },
      cookies: { limit },
    } as unknown as Parameters<typeof detail>[0])
    expect(JSON.stringify(data)).toContain('/events/ch-369-')
    expect(JSON.stringify(data).includes(target)).toBe(limit >= 386)
    const html = render(Recommendations, { props: { target, chapter: limit } })
    expect(html.body.includes('/fr/cinema/silent-majority')).toBe(limit >= 386)
  }
})
