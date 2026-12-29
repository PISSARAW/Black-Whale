import { editions } from '$lib/cinema/browse'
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

  const entries = films.flatMap((item) => editions(item, releases[item.slug] ?? {}))
  return {
    keys: entries.filter((item) => item.seconds).map((item) => item.key),
    origin: url.origin,
    links: connections(film, limit),
    film,
    related: entries
      .filter((item) => !item.extra && item.film.slug !== film.slug && item.seconds)
      .sort(
        (a, b) =>
          Number(b.film.collection === film.collection) -
          Number(a.film.collection === film.collection),
      )
      .slice(0, 3),
    primary,
    hasTrailer: !!secondaryTrailer(film, release),
    start: startAt(primary, url.searchParams.get('t'), film.trailer?.seconds),
    transcript: videoTranscript(film, primary, parsePathname(url.pathname).locale),
  }
}
