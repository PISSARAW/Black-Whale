import { editions } from '$lib/cinema/browse'
import { connections } from '$lib/cinema/links'
import { parsePathname } from '$lib/i18n/config'
import { videoTranscript } from '$lib/cinema/transcript.server'
import { error } from '@sveltejs/kit'
import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { secondaryTrailer, startAt } from '$lib/cinema/watch'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ params, url, cookies }) => {
  const limit = await cinemaLimit(cookies)
  const films = readableFilms(limit)
  const film = films.find((item) => item.slug === params.film)
  if (!film) error(404, 'Trailer not found')
  const releases = await cinemaReleases()
  const video = secondaryTrailer(film, releases[film.slug] ?? {}, localTrailerDate())
  if (!video) error(404, 'Trailer not found')
  const entries = films.flatMap((item) => editions(item, releases[item.slug] ?? {}))
  return {
    keys: entries.filter((item) => item.seconds).map((item) => item.key),
    origin: url.origin,
    links: connections(film, limit),
    film,
    video,
    transcript: videoTranscript(film, video, parsePathname(url.pathname).locale),
    start: startAt(video, url.searchParams.get('t'), film.trailer?.seconds),
  }
}
