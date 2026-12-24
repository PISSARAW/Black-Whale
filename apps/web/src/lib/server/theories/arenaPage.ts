import { error, type ServerLoad } from '@sveltejs/kit'
import { visiblePeople } from '../warPeople'
import { theories } from './catalog'
import { registryAt } from './registry'
import { theoryArchive } from './archive'
import { coinIds } from './coins'
import { theoryPath } from './paths'
import { arena } from './arena'
import { theoryLimit } from './readingLimit'
import { visibleComparisons } from './comparisons'

export const loadArena = (async ({ url, cookies, setHeaders, params }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { max, chapter, latest } = await theoryLimit(url, cookies)
  const entries = registryAt(theories, chapter)
  const comparisons = visibleComparisons(entries)
  const slug = params?.comparison
  const feature = comparisons.find((item) => item.slug === slug)
  if (slug && !feature) error(404, 'Comparison unavailable')
  const coins = slug === 'zhang-lei-coins'
  const pool = coins ? entries.filter((e) => coinIds.includes(e.id)) : entries
  function side(key: string, fallback?: string) {
    const id = url.searchParams.get(key)
    if (coins && pool.some((e) => e.id === id)) return id
    return fallback ?? id
  }
  const selection = { chapter, left: side('a', feature?.left), right: side('b', feature?.right) }
  const result = arena(pool, await theoryArchive(), selection)
  const shared = new Set(result.match?.relation.actors)
  const names = (await visiblePeople(chapter))
    .filter((p) => shared.has(p.id))
    .map((p) => p.canonicalName)
  const collection = coins
    ? pool
        .map(({ id, current }) => ({
          id,
          path: theoryPath(id),
          title: current.title,
          author: current.sources[0].author,
        }))
        .sort((a, b) => a.id.localeCompare(b.id))
    : []
  return {
    collection,
    chapter,
    max,
    names,
    comparisons,
    feature,
    historical: chapter < latest,
    ...result,
  }
}) satisfies ServerLoad
