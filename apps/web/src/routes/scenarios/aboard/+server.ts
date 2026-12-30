import { error, json, type RequestHandler } from '@sveltejs/kit'
import { parsePathname } from '$lib/i18n/config'
import { readChapterBounds, effectiveLimit } from '$lib/server/effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { privateHeaders } from '$lib/server/community/reader'
import { movementAtlas } from '$lib/server/movementAtlas'

export const GET: RequestHandler = async ({ cookies, url }) => {
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const ceiling = Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
  const chapter = Math.min(ceiling, parseSpoilerChapter(url.searchParams.get('chapter')) ?? ceiling)
  const atlas = await movementAtlas({
    chapter,
    since: 340,
    locale: parsePathname(url.pathname).locale,
    mapLimit: effectiveLimit(chapter, bounds.last) ?? null,
    actor: '',
    room: '',
    query: '',
  })
  const ids = new Set(url.searchParams.getAll('id'))
  const hits = atlas.hits.filter((s) => ids.has(s.id) && s.pin)
  const decks = new Set(hits.map((s) => s.pin!.deck))
  const plans = Object.fromEntries(Object.entries(atlas.plans).filter(([id]) => decks.has(id)))
  return json({ hits, plans, room: '' }, { headers: privateHeaders })
}
