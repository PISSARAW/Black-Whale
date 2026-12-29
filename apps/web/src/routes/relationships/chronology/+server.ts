import { json, type RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { explorer } from '../explorer.server'
export const GET: RequestHandler = async ({ url, cookies }) => {
  const { chapter, factions } = await explorer({
    locale: parsePathname(url.pathname).locale,
    cap: readSpoilerLimit(cookies),
    chapter: parseSpoilerChapter(url.searchParams.get('chapter')),
  })
  const faction = factions.find((f) => f.id === url.searchParams.get('faction'))
  return json({ chapter, faction }, { headers: { 'cache-control': 'private, no-store' } })
}
