import { error } from '@sveltejs/kit'
import { readableFilms, filmPath } from '$lib/cinema/catalog'
import { cinemaGuides } from '$lib/cinema/guides'
import { publishedPages } from '$lib/cinema/discovery.server'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import { PUBLISHED_CHANNEL } from '$lib/cinema/published.server'
import type { PageServerLoad } from './$types'

export const load = (async ({ params, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const guide = cinemaGuides.find((item) => item.slug === params.guide)
  if (!guide) error(404, 'Unknown cinema guide')
  const limit = await cinemaLimit(cookies)
  const films = readableFilms(limit).filter((film) => guide.slug === 'trailers' || film.chapters)
  const pages = await publishedPages(films)
  const videos = pages
    .filter(({ film, path, video }) =>
      guide.slug === 'trailers' ? video.kind === 'trailer' || !video.full : path === filmPath(film),
    )
    .sort((a, b) => (a.film.chapters?.[0] ?? Infinity) - (b.film.chapters?.[0] ?? Infinity))
  return { guide, videos, channel: 'https://www.youtube.com/channel/' + PUBLISHED_CHANNEL, limit }
}) satisfies PageServerLoad
