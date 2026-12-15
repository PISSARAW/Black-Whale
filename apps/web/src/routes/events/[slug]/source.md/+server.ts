import { localizePath, parsePathname } from '$lib/i18n/config'
import { absoluteUrl } from '$lib/seo/config'
import { citation, catalogueUrl, licenceUrl } from '$lib/reading/citation'
import { eventSource, translatedSource } from '$lib/server/eventSources'
import { archiveLimit } from '$lib/server/theories/connections'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { RequestHandler } from './$types'

export const GET: RequestHandler = async ({ params, url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { locale } = parsePathname(url.pathname)
  const event = await eventSource(params.slug, archiveLimit(readSpoilerLimit(cookies), url))
  const { title, summary } = translatedSource(event, locale)
  const path = localizePath('/events/' + encodeURIComponent(event.id), locale)
  const reference = citation({ title, path, chapters: [event.chapter] }, locale)
  const credit = locale === 'fr' ? 'Adapté du catalogue de' : 'Adapted from the catalogue by'
  const body = [
    '# ' + title,
    summary,
    reference.markdown,
    credit + ' [Ginks](' + catalogueUrl + ') · [CC BY 4.0](' + licenceUrl + ')',
  ]
    .filter(Boolean)
    .join('\n\n')
  return new Response(body + '\n', {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'content-language': locale,
      link: '<' + absoluteUrl(path) + '>; rel="canonical"',
    },
  })
}
