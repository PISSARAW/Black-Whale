import { error, type RequestHandler } from '@sveltejs/kit'
import { parsePathname, localizePath } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { markdownLink } from '$lib/seo/discovery'
import { cinemaLimit } from '$lib/server/effectiveLimit'
import { readableFilms, filmPath, trailerPath } from './catalog'
import { cinemaReleases, localTrailerDate } from './releases.server'
import { watchVideo, secondaryTrailer } from './watch'
import { citationSheet, type Edition } from './citations'
import { cinemaCopy } from './copy'
import { connections } from './links'

function document(edition: Edition, limit?: number) {
  const { film, locale, video } = edition
  const { page, name, answers, source, publishedAt } = citationSheet(edition)
  const fr = locale === 'fr'
  const copy = cinemaCopy[locale]
  const lines = [
    '# ' + name,
    copy.heading + ' · ' + film.copy[locale].genre,
    copy.notice,
    markdownLink(fr ? 'Page à citer' : 'Page to cite', page),
  ]
  if (!video) lines.push(copy.project)
  if (source) lines.push(markdownLink(fr ? 'Vidéo source' : 'Source video', source))
  if (publishedAt) lines.push((fr ? 'Publication le ' : 'Published on ') + publishedAt.slice(0, 10))
  for (const row of answers) {
    lines.push(
      '## ' + row.question,
      row.answer,
      markdownLink(fr ? 'Réponse à citer' : 'Cite this answer', row.url),
      row.citations.map((url, i) => markdownLink('Source ' + (i + 1), url)).join(' · '),
    )
  }
  const resources = [
    ...film.cast.map((person) => ({ path: '/characters/' + person.id, label: person.name })),
    ...connections(film, limit).map((item) => ({ path: item.path, label: item[locale] })),
  ]
  if (resources.length)
    lines.push(
      '## ' + copy.related,
      resources
        .map(
          (item) => '- ' + markdownLink(item.label, absoluteUrl(localizePath(item.path, locale))),
        )
        .join('\n'),
    )
  return new Response(lines.join('\n\n') + '\n', {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'content-language': locale,
      'cache-control': 'private, no-store',
      vary: 'Cookie',
      link: '<' + page + '>; rel="canonical"',
    },
  })
}

export function cinemaSource(trailer: boolean): RequestHandler {
  return async ({ params, url, cookies }) => {
    const limit = await cinemaLimit(cookies)
    const film = readableFilms(limit).find((item) => item.slug === params.film)
    if (!film) error(404, 'Film not found')
    const release = (await cinemaReleases())[film.slug] ?? {}
    const video = trailer
      ? secondaryTrailer(film, release, localTrailerDate())
      : watchVideo(release, film, localTrailerDate())
    if (trailer && !video) error(404, 'Trailer not found')
    const path = trailer ? trailerPath(film) : filmPath(film)
    return document({ film, video, path, locale: parsePathname(url.pathname).locale }, limit)
  }
}
