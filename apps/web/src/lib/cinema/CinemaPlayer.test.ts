import { render } from 'svelte/server'
import { describe, expect, it, vi } from 'vitest'
import CinemaPlayer from './CinemaPlayer.svelte'
import { FILMS, filmPoster } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'
import { watchVideo } from './watch'

vi.mock('$app/stores', async () => ({
  page: (await import('svelte/store')).readable({
    url: new URL('https://exploreblackwhale.com/cinema/hisoka-vs-chrollo'),
    data: {},
  }),
}))

describe('Cinema player source', () => {
  const film = FILMS.find(({ slug }) => slug === 'hisoka-vs-chrollo')!
  const published = PUBLISHED_RELEASES[film.slug]!

  it('shows the local cover before loading YouTube, with a working fallback link', () => {
    const video = watchVideo(published, film)
    if (!video) throw new Error('YouTube fixture is missing')
    const html = render(CinemaPlayer, {
      props: { film, video, title: film.copy.en.title, poster: filmPoster(film), useCover: true },
    }).body
    expect(html).toContain(filmPoster(film))
    expect(html).toContain('href="https://www.youtube-nocookie.com/embed/' + published.film?.id)
    expect(html).toContain('aria-label="Play · ')
    expect(html).not.toContain('<iframe')
  })

  it('keeps chapter links pointed at the requested time', () => {
    const video = watchVideo(published, film)
    if (!video) throw new Error('YouTube fixture is missing')
    const html = render(CinemaPlayer, {
      props: {
        film,
        video,
        title: film.copy.en.title,
        poster: filmPoster(film),
        useCover: true,
        start: 130,
      },
    }).body
    expect(html).toContain('<iframe')
    expect(html).toContain('?start=130')
  })

  it.each([
    { source: 'film', release: published, id: published.film?.id },
    { source: 'trailer', release: { trailer: published.trailer }, id: published.trailer?.id },
  ])('keeps the local tracks out of the YouTube $source', ({ release, id }) => {
    const video = watchVideo(release, film)
    if (!video || !id) throw new Error('YouTube fixture is missing')
    const html = render(CinemaPlayer, {
      props: { film, video, title: film.copy.en.title, poster: filmPoster(film) },
    }).body
    expect(html).toContain(`/embed/${id}`)
    expect(html).not.toContain('<track')
    expect(html).not.toContain('/cinema-media/')
  })
})
