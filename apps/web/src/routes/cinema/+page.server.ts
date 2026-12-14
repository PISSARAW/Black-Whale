import { secondaryTrailer } from '$lib/cinema/watch'
import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases } from '$lib/cinema/releases.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies }) => {
  const films = readableFilms(await cinemaLimit(cookies))
  const releases = films.length ? await cinemaReleases() : {}
  return {
    films,
    trailers: films
      .filter((film) => secondaryTrailer(film, releases[film.slug] ?? {}))
      .map(({ slug }) => slug),
    availability: Object.fromEntries(
      films.map(
        (film) =>
          [
            film.slug,
            releases[film.slug]?.film
              ? (film.format ?? 'film')
              : releases[film.slug]?.trailer || film.trailer
                ? 'trailer'
                : 'project',
          ] as const,
      ),
    ),
  }
}
