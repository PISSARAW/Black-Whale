import { json, type RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { explorer } from '../explorer.server'
import { buildAtlas } from './index.server'
export const GET: RequestHandler = async ({ url, cookies }) => {
  const locale = parsePathname(url.pathname).locale
  const data = await explorer({
    locale,
    cap: readSpoilerLimit(cookies),
    chapter: parseSpoilerChapter(url.searchParams.get('chapter')),
  })
  return json(await buildAtlas(data, locale), { headers: { 'cache-control': 'private, no-store' } })
}
