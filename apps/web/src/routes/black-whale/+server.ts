import { archiveLimit } from '$lib/server/theories/connections'
import { guideCreators } from './creators.server'
import { error, type RequestHandler } from '@sveltejs/kit'
import { guideLanguage } from '$lib/reading/guideLanguages'
import { editions, readingGuide } from '$lib/server/readingGuide'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { guideHtml, guideText } from './render'

export const GET: RequestHandler = async ({ url, cookies }) => {
  const language = guideLanguage(url.pathname)
  const edition = editions.find((item) => item.code === language?.code)
  if (!edition) error(404)
  const limit = archiveLimit(readSpoilerLimit(cookies), url)
  const guide = await readingGuide(edition, limit)
  const plain = url.pathname.endsWith('.txt')
  const headers = new Headers({
    'content-type': (plain ? 'text/plain' : 'text/html') + '; charset=utf-8',
    'content-language': edition.tag,
    'cache-control': limit === undefined ? 'public, max-age=3600' : 'private, no-store',
    'content-security-policy':
      "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    vary: 'Cookie',
  })
  if (plain || limit !== undefined) headers.set('x-robots-tag', 'noindex')
  return new Response(plain ? guideText(guide) : guideHtml(guide, await guideCreators(guide)), {
    headers,
  })
}
