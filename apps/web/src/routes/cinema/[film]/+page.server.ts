import { connections } from '$lib/cinema/links'
import { parsePathname } from '$lib/i18n/config'
import { videoTranscript } from '$lib/cinema/transcript.server'
import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { watchVideo, secondaryTrailer, startAt } from '$lib/cinema/watch'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, url, cookies }) => {
  const limit = await cinemaLimit(cookies)
  const films = readableFilms(limit)
  const film = films.find(({ slug }) => slug === params.film)
  if (!film) error(404, 'Film not found')

  const releases = await cinemaReleases()
  const release = releases[film.slug] ?? {}
  const primary = watchVideo(release, film, localTrailerDate())

  return {
    links: connections(film, limit),
    film,
    related: films
      .filter((item) => item.slug !== film.slug)
      .sort(
        (a, b) =>
          Number(b.collection === film.collection) - Number(a.collection === film.collection),
      )
      .slice(0, 3),
    primary,
    hasTrailer: !!secondaryTrailer(film, release),
    start: startAt(primary, url.searchParams.get('t'), film.trailer?.seconds),
    transcript: videoTranscript(film, primary, parsePathname(url.pathname).locale),
  }
}
