import { cinemaGuides, guidePath } from '$lib/cinema/guides'
import { FILMS, filmPath, type Film } from './catalog'
import { cinemaReleases, localTrailerDate } from './releases.server'
import { watchPages } from './watch'

export async function publishedPages(films: readonly Film[] = FILMS) {
  const releases = await cinemaReleases()
  const date = localTrailerDate()
  return films.flatMap((film) => watchPages(film, releases[film.slug] ?? {}, date))
}

// Editorial projects keep their page even before a video becomes available.
export async function cinemaPaths() {
  const paths = new Set([
    '/cinema',
    ...cinemaGuides.map((item) => guidePath(item.slug)),
    ...FILMS.map(filmPath),
  ])
  for (const page of await publishedPages()) paths.add(page.path)
  return [...paths]
}
