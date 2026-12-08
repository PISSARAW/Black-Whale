import { readableFilms } from '$lib/cinema/catalog'
import { cinemaReleases } from '$lib/cinema/releases.server'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ cookies }) => {
  const films = readableFilms(readSpoilerLimit(cookies))
  const releases = films.length ? await cinemaReleases() : {}
  return {
    films,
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
