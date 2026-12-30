import { worldCoverage } from './worldCoverage'
import { loadSearchCatalog } from './siteSearchCatalog'
import { effectiveLimit } from './effectiveLimit'
import { visibleSearchDocuments, type SearchDocument } from './siteSearchRanking'
import { sectionOf } from '$lib/search/sections'
import { readDataFile } from './data-files'
import type { Locale } from '$lib/i18n/config'
import type { CuratedEvent } from './eventSources'
import { publicText } from '$lib/i18n/publicText'
import content from './public-content.json'

// Keep the archive's citation counts, even when a later revelation makes a
// dossier unreadable. Only the spoiler-filtered catalogue can supply a link.
function chapterSeries(
  range: number[],
  verified: CuratedEvent[],
  options: { visible: SearchDocument[]; locale: Locale },
) {
  const { visible, locale } = options
  const titles = new Map(visible.map((item) => [item.id, item]))
  const grouped = new Map<number, CuratedEvent[]>()
  for (const event of verified) {
    const group = grouped.get(event.chapter) ?? []
    group.push(event)
    grouped.set(event.chapter, group)
  }
  function link(id: string) {
    const item = titles.get(id)
    if (!item) return null
    const title = locale === 'fr' ? item.titleFr : publicText(item.titleEn, locale, content.en)
    return { href: item.href, title }
  }
  let cumulative = 0
  return range.map((number) => {
    const records = grouped.get(number) ?? []
    const chapter = link('chapter:' + number)
    const citations = records
      .sort((a, b) => a.sequence - b.sequence)
      .map((event) => link('event:' + event.id))
    cumulative += records.length
    return {
      number,
      chapter: chapter?.href.startsWith('/chapters/') ? chapter : null,
      citations,
      cumulative,
    }
  })
}

export async function coverage(limit?: number, locale: Locale = 'en') {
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
  const records = await readDataFile<CuratedEvent[]>('events/events.json')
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
    series: chapterSeries(range, verified, { visible, locale }),
    expected: range.length,
    represented: range.length - gaps.length,
    linked: verified.length,
    events: events.length,
  }
}
