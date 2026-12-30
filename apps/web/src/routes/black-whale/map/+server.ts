import { error, type RequestHandler } from '@sveltejs/kit'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { mapEditions } from '$lib/server/mapEditions'
import { mapLanguage } from '$lib/reading/mapLanguages'
import { mapHtml, mapText, shipMap } from './render'

export const GET: RequestHandler = ({ url, cookies }) => {
  const language = mapLanguage(url.pathname)
  const edition = mapEditions.find((item) => item.code === language?.code)
  if (!edition) error(404)
  const limit = readSpoilerLimit(cookies)
  const map = shipMap(edition, limit)
  const plain = url.pathname.endsWith('.txt')
  const headers = new Headers({
    'content-type': (plain ? 'text/plain' : 'text/html') + '; charset=utf-8',
    'content-language': edition.tag,
    'cache-control': limit === undefined ? 'public, max-age=3600' : 'private, no-store',
    vary: 'Cookie',
    'content-security-policy':
      "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'",
  })
  if (plain || limit !== undefined) headers.set('x-robots-tag', 'noindex')
  return new Response(plain ? mapText(map) : mapHtml(map), { headers })
}
