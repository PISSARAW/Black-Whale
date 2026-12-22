import { atomicHypothesesAt } from './atomicHypotheses'
import { readings } from './readings'
import type { Reference } from './readings/model'

// A reading supersedes the earlier one only when ALL cited chapters are visible.
// Volume 0 (Kurapika's Memories) predates the entire succession catalogue.
// Never send the full history to the browser or feed it into the parent score.
export function readingAt(id: string, chapter: number) {
  if (!Number.isSafeInteger(chapter) || chapter < 359 || !Object.hasOwn(readings, id)) return null
  const history = readings[id]
  for (let i = history.length - 1; i >= 0; i--) {
    const reading = history[i]
    if (reading.chapters.every((n) => n === 'volume-0' || n <= chapter)) return reading
  }
  return null
}

type Entry = Parameters<typeof atomicHypothesesAt>[0]
type ChapterPath = (chapter: number) => string | null

export function reviewedHypothesesAt(entry: Entry, chapter: number, chapterPath: ChapterPath) {
  return atomicHypothesesAt(entry, chapter).map((point) => {
    const reading = readingAt(point.id, chapter)
    const reference = (number: Reference) => ({
      number,
      path: number === 'volume-0' ? null : chapterPath(number),
    })
    return {
      ...point,
      review: reading
        ? {
            verdict: reading.verdict,
            reason: reading.reason,
            objection: reading.objection,
            references: reading.chapters.map(reference),
          }
        : null,
    }
  })
}
export type ReviewedHypothesis = ReturnType<typeof reviewedHypothesesAt>[number]
