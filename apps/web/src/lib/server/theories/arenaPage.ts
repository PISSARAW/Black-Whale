import { theoryPresentation } from '$lib/server/theories/translations'
import { error, type ServerLoad } from '@sveltejs/kit'
import { visiblePeople } from '../warPeople'
import { theories } from './catalog'
import { registryAt } from './registry'
import { theoryArchive } from './archive'
import { arena } from './arena'
import { theoryLimit } from './readingLimit'
import { visibleComparisons } from './comparisons'
import { mysteriesAt } from './mysteries'

export const loadArena = (async ({ url, cookies, setHeaders, params }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { max, chapter, latest } = await theoryLimit(url, cookies)
  const entries = registryAt(theories, chapter)
  const comparisons = visibleComparisons(entries)
  const slug = params?.comparison
  const feature = comparisons.find((item) => item.slug === slug)
  if (slug && !feature) error(404, 'Comparison unavailable')
  const selection = {
    chapter,
    left: feature?.left ?? url.searchParams.get('a'),
    right: feature?.right ?? url.searchParams.get('b'),
  }
  const result = arena(entries, await theoryArchive(), selection)
  const dossiers = mysteriesAt(chapter).map(({ slug, question, path, rows }) => ({
    slug,
    question,
    path,
    ids: rows.map((row) => row.id),
  }))
  const shared = new Set(result.match?.relation.actors)
  const names = (await visiblePeople(chapter))
    .filter((p) => shared.has(p.id))
    .map((p) => p.canonicalName)
  return theoryPresentation(url, {
    chapter,
    max,
    names,
    dossiers,
    comparisons,
    feature,
    historical: chapter < latest,
    ...result,
  })
}) satisfies ServerLoad
