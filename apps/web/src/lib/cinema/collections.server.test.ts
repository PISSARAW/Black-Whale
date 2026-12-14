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

vi.mock('$env/dynamic/private', () => ({ env: {} }))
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

describe('Cinema collections', () => {
  it.each(['en', 'fr'] as const)(
    'renders every collection and playable video in %s',
    async (locale) => {
      const path = locale === 'fr' ? '/fr/cinema' : '/cinema'
      const body = await catalogue(path)
      for (const label of Object.values(collections)) expect(body).toContain(label[locale])
      const ids = new Set<string>()
      for (const film of FILMS) {
        const href = path + '/' + film.slug
        expect(body).toContain('href="' + href + '"')
        const release = PUBLISHED_RELEASES[film.slug]
        if (!release) continue
        expect(existsSync('static' + filmPoster(film))).toBe(true)
        const url = visit(href)
        const data = await detail({
          url,
          params: { film: film.slug },
          cookies: {},
        } as unknown as Parameters<typeof detail>[0])
        const html = render(Detail, { props: { data: data as FilmData } })
        expect(html.head).toContain('VideoObject')
        if (release.trailer) {
          expect(body).toContain('href="' + href + '#trailer"')
          expect(html.body).toContain('id="trailer"')
        }
        for (const video of [release.film, release.trailer]) {
          if (!video) continue
          expect(ids.has(video.id)).toBe(false)
          ids.add(video.id)
          expect(html.body).toContain('/embed/' + video.id)
        }
      }
      expect(ids.size).toBe(25)
    },
  )
  it('omits empty collections and restricted trailers at chapter 396', async () => {
    const body = await catalogue('/fr/cinema', 396)
    expect(body).toContain('/fr/cinema/hisoka-vs-chrollo#trailer')
    expect(body).not.toContain('meteor-city')
    expect(body).not.toContain('collection-nen')
    expect(body).not.toContain('greed-island')
  })
})
