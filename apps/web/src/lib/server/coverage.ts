import { worldCoverage } from './worldCoverage'
import { loadSearchCatalog } from './siteSearchCatalog'
import { effectiveLimit } from './effectiveLimit'
import { visibleSearchDocuments } from './siteSearchRanking'
import { sectionOf } from '$lib/search/sections'
import { readDataFile } from './data-files'
interface EventSource {
  chapter: number
  sources?: { chapterId: string }[]
}

export async function coverage(limit?: number) {
  const { documents, latestChapter } = await loadSearchCatalog()
  const cap = effectiveLimit(limit, latestChapter)
  const visible = visibleSearchDocuments(documents, cap)
  const chapters = documents
    .filter((d) => d.id.startsWith('chapter:'))
    .map((d) => d.chapter)
    .filter((n): n is number => Number.isSafeInteger(n) && n !== null)
  const first = Math.min(...chapters)
  const last = cap ?? latestChapter
  const indexed = new Set(chapters)
  const records = await readDataFile<EventSource[]>('events/events.json')
  const events = records.filter((e) => e.chapter <= last)
  const verified = events.filter((e) => e.sources?.some((s) => s.chapterId === 'ch-' + e.chapter))
  const range = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => i + first)
  const gaps = range.filter((n) => !indexed.has(n))
  const counts = { character: 0, ability: 0, place: 0, event: 0, faction: 0, film: 0, game: 0 }
  for (const item of visible) {
    const key = sectionOf(item)
    if (key === 'film' && !item.id.startsWith('film:')) continue
    if (Object.hasOwn(counts, key)) counts[key as keyof typeof counts]++
  }
  return {
    first,
    world: await worldCoverage(last),
    last,
    counts,
    missing: gaps,
    expected: range.length,
    represented: range.length - gaps.length,
    linked: verified.length,
    events: events.length,
  }
}
