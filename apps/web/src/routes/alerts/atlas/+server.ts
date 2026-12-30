import { error, json, type RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { cinemaLimit, readChapterBounds } from '$lib/server/effectiveLimit'
import { privateHeaders } from '$lib/server/community/reader'
import { movementAtlas } from '$lib/server/movementAtlas'

export const GET: RequestHandler = async ({ cookies, url }) => {
  const { locale } = parsePathname(url.pathname)
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const limit = await cinemaLimit(cookies)
  const chapter = limit ?? bounds.last
  const atlas = await movementAtlas({
    chapter,
    since: 340,
    locale,
    mapLimit: limit ?? null,
    actor: '',
    room: '',
    query: '',
  })
  return json({ chapter, atlas }, { headers: privateHeaders })
}
