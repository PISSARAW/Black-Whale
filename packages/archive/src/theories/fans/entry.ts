import type { Revision, Theory } from '../definitions'

export type FanEntry = Pick<Revision, 'chapter' | 'title' | 'summary' | 'sourceArguments'> &
  Pick<Revision['hypotheses'][number], 'actors' | 'test'> & {
    id: string
    source: Revision['sources'][number]
  }

// Each imported title states one testable claim, even when several share a citation.
export function fanTheory(entry: FanEntry, topic: NonNullable<Revision['topic']>): Theory {
  const { id, chapter, title, summary, source, actors, test } = entry
  return {
    id,
    versions: [
      {
        chapter,
        topic,
        title,
        summary,
        sources: [source],
        ...(entry.sourceArguments ? { sourceArguments: entry.sourceArguments } : {}),
        hypotheses: [{ id: 'claim', claim: title, actors, test }],
      },
    ],
  }
}
