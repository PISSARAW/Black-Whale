import { existsSync } from 'node:fs'
import { render } from 'svelte/server'
import { describe, expect, it, vi } from 'vitest'
import { GET as videoMap } from '../../routes/sitemap-video.xml/+server'
import { GET as feed } from '../../routes/cinema.rss/+server'
import { load } from '../../routes/cinema/[film]/+page.server'
import { filmPoster, readableFilms } from './catalog'
import { videoSchema } from './watch'
import CinemaPlayer from './CinemaPlayer.svelte'

vi.mock('$env/dynamic/private', () => ({ env: {} }))

const releases = [
  ['meteor-city', '3OBKuwP1FH0'],
  ['power-cleaners', 'v5bAGLACxOg'],
  ['black-whale-opening', '0bndnGuXrjY'],
  ['the-crossing', 'fqjOb2QWu1g'],
] as const
const cookies = { getAll: () => [], get: () => undefined }

describe('Cinema catalogue', () => {
  it.each(releases)('publishes %s in both languages', async (slug, id) => {
    const xml = await (await videoMap({} as Parameters<typeof videoMap>[0])).text()
    for (const locale of ['en', 'fr'] as const) {
      const prefix = locale === 'fr' ? '/fr' : ''
      const url = new URL('https://exploreblackwhale.com' + prefix + '/cinema/' + slug)
      const data = await load({ url, cookies, params: { film: slug } } as unknown as Parameters<
        typeof load
      >[0])
      if (!data || !data.primary) throw new Error('Missing film')
      const { film, primary, trailer } = data
      const poster = filmPoster(film)
      expect(existsSync('static' + poster)).toBe(true)
      const title = film.copy[locale].title
      const schema = videoSchema({ film, video: primary, locale })
      expect(schema?.name).toBe(title)
      expect(schema?.embedUrl).toContain('/embed/' + id)
      expect(
        render(CinemaPlayer, { props: { film, video: primary, title, poster } }).body,
      ).toContain('/embed/' + id)
      if (slug === 'meteor-city') {
        if (!trailer) throw new Error('Missing trailer')
        expect(
          render(CinemaPlayer, {
            props: { film, video: { kind: 'youtube', video: trailer, full: false }, title, poster },
          }).body,
        ).toContain('/embed/hJgHKQwRj0k')
      }
      if (slug === 'the-crossing')
        expect(schema?.hasPart?.map((part) => part.startOffset)).toEqual([0, 401, 802])
      expect(xml.split('<loc>' + url.href + '</loc>')[1]?.split('</url>')[0]).toContain(
        '/embed/' + id,
      )
      const rss = await feed({
        cookies,
        url: new URL(prefix + '/cinema.rss', url),
      } as unknown as Parameters<typeof feed>[0])
      expect(await rss.text()).toContain(url.href + '#' + id)
    }
  })
  it('keeps the Meteor City ending behind chapter 397', () => {
    for (const slug of ['meteor-city', 'power-cleaners']) {
      expect(readableFilms(396).some((f) => f.slug === slug)).toBe(false)
      expect(readableFilms(397).some((f) => f.slug === slug)).toBe(true)
    }
  })
})
