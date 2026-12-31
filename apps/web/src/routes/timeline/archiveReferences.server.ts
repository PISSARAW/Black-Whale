import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { voyagePath } from '$lib/server/voyageNotes'

type Entry = { id: string; chapter: number; title: string; summary?: string }
type Chapter = { number: number; events: { publicId: string | null }[] }

// The timeline is restricted to the ship. Keep off-ship deep links addressable
// without counting those scenes as part of the voyage or its character journeys.
export function archiveReferences(
  events: Entry[],
  chapters: Chapter[],
  { limit, storyline }: { limit?: number; storyline?: boolean } = {},
) {
  if (storyline) return []
  const present = new Set(chapters.flatMap((c) => c.events.map((e) => e.publicId)))
  const onBoard = new Set(chapters.map((c) => c.number))
  const groups = new Map<number, Entry[]>()
  for (const { id, chapter, title, summary } of events) {
    if (chapter > (limit ?? Infinity) || !readableEvent(id, limit) || present.has(id)) continue
    const entries = groups.get(chapter) ?? []
    entries.push({ id, chapter, title, summary })
    groups.set(chapter, entries)
  }
  return Array.from(groups, ([chapter, entries]) => ({
    chapter,
    anchor: onBoard.has(chapter) ? undefined : 'chapter-' + chapter,
    guide: voyagePath(chapter),
    entries,
  }))
}
