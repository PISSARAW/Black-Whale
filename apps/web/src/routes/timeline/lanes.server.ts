import { parallelLanes, storylines } from '$lib/reading/storylines'
import { loadParallelTimeline } from '$lib/server/reading'
import type { Locale } from '$lib/i18n/config'

export async function visibleLanes(limit: number, locale: Locale, ids: Set<string>) {
  if (limit < storylines['nen-classes'].first) return []
  const rows = await loadParallelTimeline(limit, locale)
  return rows.flatMap((row) => {
    const groups = parallelLanes.flatMap((id) => {
      const events = row.lanes[id].filter((event) => ids.has(event.id))
      return events.length ? [{ id, label: storylines[id][locale], events }] : []
    })
    const crossings = row.crossings.filter((c) => ids.has(c.from.id) && ids.has(c.to.id))
    return groups.length ? [{ chapter: row.chapter, groups, crossings }] : []
  })
}
