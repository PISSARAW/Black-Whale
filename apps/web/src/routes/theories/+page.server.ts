import { discussionFor } from '$lib/server/theories/xDiscussion'
import { creatorSlug } from '$lib/server/community/profiles'
import { theoryArchive } from '$lib/server/theories/archive'
import { historyAt } from '$lib/server/theories/history'
import type { ServerLoad } from '@sveltejs/kit'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { theoryPath } from '$lib/server/theories/paths'
import { theories } from '$lib/server/theories/catalog'
import { registryAt } from '$lib/server/theories/registry'

export const load = (async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { max, chapter, latest } = await theoryLimit(url, cookies)
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100)
  const visible = registryAt(theories, chapter, query)
  const archive = await theoryArchive()
  const total = visible.length
  const pages = Math.max(1, Math.ceil(total / 24))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const mode = url.searchParams.get('view')
  const view = mode === 'detail' || mode === 'list' ? mode : 'grid'
  const params = { q: query, chapter: String(chapter) }
  const entries = visible.slice((page - 1) * 24, page * 24).map((entry) => ({
    ...historyAt(archive, entry, chapter),
    path: theoryPath(entry.id),
    discussionCount: discussionFor(entry.id, chapter, entry.current.sources[0].url).length,
    creator: creatorSlug(entry.current.sources[0]),
  }))
  return {
    total,
    page,
    pages,
    view,
    params,
    max,
    chapter,
    query,
    entries,
    historical: chapter < latest,
  }
}) satisfies ServerLoad
