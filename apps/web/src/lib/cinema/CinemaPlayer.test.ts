import { render } from 'svelte/server'
import { describe, expect, it } from 'vitest'
import CinemaPlayer from './CinemaPlayer.svelte'
import { FILMS, filmPoster } from './catalog'
import { PUBLISHED_RELEASES } from './published.server'
import { watchVideo } from './watch'

describe('Cinema player source', () => {
  const film = FILMS.find(({ slug }) => slug === 'hisoka-vs-chrollo')!
  const published = PUBLISHED_RELEASES[film.slug]!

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
