import { error, type ServerLoad } from '@sveltejs/kit'
import { readChapterBounds } from '$lib/server/effectiveLimit'
import { parseSpoilerChapter, readSpoilerLimit } from '$lib/server/spoiler'
import { theories } from '$lib/server/theories/catalog'
import { registryAt } from '$lib/server/theories/registry'
import { theoryArchive } from '$lib/server/theories/archive'
import { visiblePeople } from '$lib/server/warPeople'
import { arena } from '$lib/server/theories/arena'

export const load = (async ({ url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const bounds = await readChapterBounds()
  if (!bounds) error(503, 'Catalogue unavailable')
  const max = Math.min(bounds.last, readSpoilerLimit(cookies) ?? bounds.last)
  const params = url.searchParams
  const requested = parseSpoilerChapter(params.get('chapter'))
  if (params.has('chapter') && !requested) error(400, 'Invalid chapter')
  const chapter = Math.min(requested ?? max, max)
  const selection = { chapter, left: params.get('a'), right: params.get('b') }
  const result = arena(registryAt(theories, chapter), await theoryArchive(), selection)
  const shared = new Set(result.match?.relation.actors)
  const names = (await visiblePeople(chapter))
    .filter((p) => shared.has(p.id))
    .map((p) => p.canonicalName)
  return { chapter, max, names, ...result }
}) satisfies ServerLoad
