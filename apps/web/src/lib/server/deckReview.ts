import type { PositionObservation } from '@black-whale/world-model'
import type { Frame } from './synchronizedPositions'
import groups from './deckReviews.json'

type Review = (typeof groups)[number]
export const deckReviews = new Map<string, Review>()
for (const review of groups) {
  for (const id of review.people.split(' ')) {
    if (deckReviews.has(id)) throw new Error('Duplicate deck review: ' + id)
    deckReviews.set(id, review)
  }
}

export function deckNote(review: Review) {
  return review.zone + ' — ' + review.reason
}

function mappable(
  review: Review,
  rows: PositionObservation[],
): review is Review & {
  kind: 'hint' | 'deduction' | 'history'
  location: string
} {
  return (
    documentedHistory(review, rows) &&
    !!review.location &&
    (review.kind === 'hint' || review.kind === 'deduction' || review.kind === 'history')
  )
}

function documentedHistory(review: Review, rows: PositionObservation[]) {
  if (review.kind !== 'history') return true
  // A retrospective deduction must be explicitly labelled and backed by the dated scene.
  const evidence = review.historicalEvidence === 'deduction' ? 'deduction' : 'sighting'
  const ref = review.refs.split(' ')[0]
  return rows.some(
    (row) => row.kind === evidence && row.sourceId === ref && row.locationId === review.location,
  )
}

// Conclusions apply only when the prince reaches the deck, never on the stair or
// at a simulated clock time. A review without a single mappable place is a note.
export function applyDeckReviews(
  byRef: Map<string, Frame>,
  index: Map<string, PositionObservation[]>,
  people: ReadonlySet<string>,
) {
  const notes = new Map<string, Review>()
  const target = byRef.get('420.3')?.moment
  if (!target || target.chapter !== 420) return notes
  for (const [id, review] of deckReviews) {
    if (!people.has(id)) continue
    const refs = review.refs.split(' ').filter(Boolean)
    const support = refs.flatMap((ref) => byRef.get(ref)?.moment.eventId ?? [])
    if (support.length !== refs.length) continue
    const rows = index.get(id) ?? []
    if (rows.some((o) => o.eventId === target.eventId)) continue
    notes.set(id, review)
    if (!mappable(review, rows)) continue
    rows.push({
      eventId: target.eventId,
      locationId: review.location,
      kind: review.kind,
      sourceId: 'deck-review-420.3/' + id,
      sourceIds: [...refs, 'characters/' + id],
      supportedBy: [...new Set(support)],
      revealedAtChapter: 420,
    })
    index.set(id, rows)
  }
  return notes
}
