import type { PositionObservation } from '@black-whale/world-model'
import type { Frame } from './synchronizedPositions'
import groups from './deckReviews.json'
import access from './deckAccess.json'
import timing from './deckTiming.json'
import cuts from './deckCuts.json'

// A search only describes its own instant and scope. Never turn it into a
// positive observation, including when its simulated window precedes the deck.
export function accessChecks(id: string) {
  return access
    .filter((check) => check.people.split(' ').includes(id))
    .map((check) => {
      const window = timing[check.scene as keyof typeof timing]
      const order =
        window.minElapsed > 0
          ? 'avant la sortie'
          : window.maxElapsed < 0
            ? 'après la sortie'
            : 'ordre incertain'
      return { ...check, order }
    })
}

type Review = (typeof groups)[number]
export const deckReviews = new Map<string, Review>()
for (const review of groups) {
  for (const id of review.people.split(' ')) {
    if (deckReviews.has(id)) throw new Error('Duplicate deck review: ' + id)
    const findings = accessChecks(id).map(
      (c) => c.finding + ' (Scène ' + c.scene + ', ' + c.order + ' dans le scénario.)',
    )
    deckReviews.set(
      id,
      findings.length
        ? { ...review, people: id, reason: [review.reason, ...findings].join(' ') }
        : review,
    )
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

// Conditional scene order only. A report about a character is not a sighting.
// Project after filtering so a shared timing constraint is never lost.
export function deckOrders(id: string, exitSecond: number) {
  const review = deckReviews.get(id)
  if (!review || !Number.isInteger(exitSecond)) return []
  const refs = new Set(review.refs.split(' '))
  const orders = new Map<string, { done: string[]; pending: string[] }>()
  for (const cut of cuts.cases) {
    if (exitSecond < cut.lo || exitSecond > cut.hi) continue
    const done = cut.done.filter((ref) => refs.has(ref))
    const pending = cut.pending.filter((ref) => refs.has(ref))
    if (done.length + pending.length) orders.set(done.join(' '), { done, pending })
  }
  return [...orders.values()]
}
