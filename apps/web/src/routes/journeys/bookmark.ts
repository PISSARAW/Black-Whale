import { includesPerson } from './track'
import { journeyUrl, readFilters, type Filters, type Journey } from './journeyReader'

const key = 'black-whale.journeys.reading.v1'

// Save only identifiers. Resolve them again against the current spoiler limit,
// including the chapter of continuations within an otherwise visible story.
export function remember(item: Journey, step: number, filters: Filters) {
  const { view, follow } = filters
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ slug: item.slug, step, view, follow, chapter: item.stages[step].chapter }),
    )
  } catch {
    /* Reading also works with storage disabled. */
  }
}

export function restore(items: Journey[], value: string) {
  const entry = JSON.parse(value)
  const item = items.find((j) => j.slug === entry?.slug)
  if (!item || !Number.isInteger(entry.step)) return
  const step: number = entry.step
  const stage = item.stages[step]
  if (!stage || stage.chapter !== entry.chapter) return
  const filters = readFilters(new URLSearchParams({ view: entry.view }))
  if (includesPerson(stage, entry.follow)) filters.follow = entry.follow
  return { item, step, filters, href: journeyUrl(item.href, filters, step) }
}

export function lastRead(items: Journey[]) {
  try {
    return restore(items, localStorage.getItem(key) ?? 'null')
  } catch {
    return undefined
  }
}
