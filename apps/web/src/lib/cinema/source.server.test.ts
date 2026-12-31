import { describe, it, expect, vi } from 'vitest'
import { GET as main } from '../../routes/cinema/[film]/source.md/+server'
import { GET as preview } from '../../routes/cinema/[film]/trailer/source.md/+server'
import { FILMS } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'
import { secondaryTrailer } from './watch'
import { SITE_URL } from '$lib/seo/config'
import { youtubeWatch } from './youtube'

vi.mock('$env/dynamic/private', () => ({ env: {} }))
vi.mock('$lib/server/effectiveLimit', () => ({
  cinemaLimit: (cookies: { limit?: number }) => cookies.limit,
}))

async function read(path: string, film: string, limit?: number) {
  const handler = path.endsWith('/trailer') ? preview : main
  return handler({
    url: new URL(path + '/source.md?ref=ignored', SITE_URL),
    params: { film },
    cookies: { limit },
  } as unknown as Parameters<typeof main>[0])
}

function publishedPages(film: (typeof FILMS)[number]) {
  const release = PUBLISHED_RELEASES[film.slug] ?? {}
  const suffixes = secondaryTrailer(film, release) ? ['', '/trailer'] : ['']
  return { release, suffixes }
}

describe('Cinema Markdown sources', () => {
  it.each(['en', 'fr'])('covers each main page and each distinct trailer in %s', async (locale) => {
    const prefix = locale === 'fr' ? '/fr' : ''
    let pages = 0
    for (const film of FILMS) {
      const { release, suffixes } = publishedPages(film)
      for (const suffix of suffixes) {
        const path = prefix + '/cinema/' + film.slug + suffix
        const response = await read(path, film.slug)
        expect(response.headers.get('content-type')).toContain('text/markdown')
        expect(response.headers.get('content-language')).toBe(locale)
        expect(response.headers.get('link')).toBe('<' + SITE_URL + path + '>; rel="canonical"')
        expect(response.headers.get('vary')).toBe('Cookie')
        expect(response.headers.get('cache-control')).toContain('private')
        const text = await response.text()
        expect(text).toContain(SITE_URL + path + '#qa-origin')
        expect(text).not.toContain('ref=ignored')
        const video = suffix ? release.trailer : (release.film ?? release.trailer)
        if (video) expect(text).toContain(youtubeWatch(video.id))
        if (suffix && release.film) expect(text).not.toContain(release.film.id)
        pages++
      }
    }
    expect(pages).toBe(35)
  })
  it('separates the published cut from its trailer', async () => {
    const slug = 'hisoka-vs-chrollo'
    const path = '/fr/cinema/' + slug
    const mainText = await (await read(path, slug, 357)).text()
    expect(mainText).toContain('/fr/chapters/356')
    expect(mainText).not.toContain('/fr/chapters/357')
    expect(await (await read(path + '/trailer', slug, 357)).text()).toContain('/fr/chapters/357')
  })
  it('does not advertise a playable video for a project', async () => {
    const slug = 'beyond-neroes-children'
    const text = await (await read('/cinema/' + slug, slug)).text()
    expect(text).toContain('In development')
    expect(text).not.toContain('#qa-watch')
  })
  it('rejects unknown, unavailable and hidden editions', async () => {
    await expect(read('/cinema/missing', 'missing')).rejects.toMatchObject({ status: 404 })
    await expect(read('/cinema/meteor-city/trailer', 'meteor-city', 396)).rejects.toMatchObject({
      status: 404,
    })
    await expect(read('/cinema/franklin/trailer', 'franklin')).rejects.toMatchObject({
      status: 404,
    })
    await expect(read('/cinema/franklin', 'franklin', 386)).rejects.toMatchObject({ status: 404 })
    const slug = 'silent-majority'
    expect(await (await read('/cinema/' + slug, slug, 370)).text()).not.toContain(
      '/abilities/silent-majority',
    )
  })
})
