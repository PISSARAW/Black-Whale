import { FILMS } from '$lib/cinema/catalog'
import { cinemaReleases } from '$lib/cinema/releases.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async () => {
  const releases = await cinemaReleases()
  return {
    availability: Object.fromEntries(
      FILMS.map(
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
