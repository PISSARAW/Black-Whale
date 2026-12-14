import { evaluateEntry } from '$lib/server/theories/evidence'
import { error, type ServerLoad } from '@sveltejs/kit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { readSpoilerLimit, parseSpoilerChapter } from '$lib/server/spoiler'
import { theories } from '$lib/server/theories/catalog'
import { registryAt } from '$lib/server/theories/registry'

export const load = (async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const max = Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
  const raw = url.searchParams.get('chapter')
  const requested = parseSpoilerChapter(raw)
  if (raw !== null && !requested) error(400, 'Invalid chapter')
  const chapter = Math.min(requested ?? max, max)
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100)
  const visible = registryAt(theories, chapter, query)
  const entries = await Promise.all(visible.map((entry) => evaluateEntry(entry, chapter)))
  return { max, chapter, query, entries }
}) satisfies ServerLoad
