import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases, localTrailerDate } from '$lib/cinema/releases.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import { editions } from '$lib/cinema/browse'
import { visibleShorts } from '$lib/cinema/shorts'
import type { PageServerLoad } from './$types'

export const load = (async ({ cookies }) => {
  const limit = await cinemaLimit(cookies)
  const films = readableFilms(limit)
  const releases = films.length ? await cinemaReleases() : {}
  const date = localTrailerDate()
  const entries = films.flatMap((film) => editions(film, releases[film.slug] ?? {}, date))
  return {
    entries,
    films,
    shorts: visibleShorts(limit ?? null).filter((short) =>
      films.some((film) => film.slug === short.slug),
    ),
    trailers: entries.filter((e) => e.extra).map((e) => e.film.slug),
  }
}) satisfies PageServerLoad
