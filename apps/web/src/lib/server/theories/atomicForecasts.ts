import { createHash } from 'node:crypto'
import { readerFactsAt } from '../theoryContext'
import { metrics } from './backtest'
import { atomicHypothesesAt } from './atomicHypotheses'
import { decisions, type AtomicDecision } from './atomicDecisions'
import { registryAt, type Theory } from './registry'
import type { Archive } from './history'
import { historicalAt } from './historical'
import { readingAt } from './hypothesisReviews'
import snapshot from './atomic-420.json'

const baseline = 420
function digest(value: unknown) {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex')
}
function definitions(theories: Theory[]) {
  return registryAt(theories, baseline).flatMap((entry) =>
    atomicHypothesesAt(entry, baseline).map((point) => {
      const { id, claim, test, parentId, since } = point
      const signature = digest([
        entry.id,
        entry.current.sources[0].url,
        parentId,
        since,
        claim.fr,
        claim.en,
        test.fr,
        test.en,
      ])
      return { id, theory: entry.id, signature, claim, test }
    }),
  )
}

// Only used to reproduce the original snapshot, never to rescore it at runtime.
export function captureAtoms(theories: Theory[], archive: Archive) {
  if (archive.through !== baseline) throw new Error('Expected the chapter 420 archive')
  const sample = historicalAt(baseline).results
  const participants = new Set(snapshot.map((row) => row.id))
  return definitions(theories)
    .filter((point) => participants.has(point.id))
    .map(({ id, theory, signature }) => {
      const rating = archive.series[theory].at(-1)?.assessment.credibility?.ratings[id]
      const initial = readingAt(id, baseline)?.verdict
      if (!rating || !initial) throw new Error('Incomplete atomic forecast ' + id)
      const { score } = rating
      const seen = new Set<number>()
      let hits = 0
      for (const row of sample) {
        if (row.score !== score || seen.has(row.resolved)) continue
        seen.add(row.resolved)
        hits += row.outcome
      }
      const adjusted = (10 * score + 100 * hits) / (10 + seen.size)
      return { id, theory, signature, initial, score, adjusted }
    })
    .sort((a, b) => a.id.localeCompare(b.id, 'en'))
}
export type AtomicLock = ReturnType<typeof captureAtoms>[number]
export function verifyAtoms(batch: AtomicLock[]) {
  const canonical = batch.map(({ id, theory, signature, initial, score, adjusted }) => [
    id,
    theory,
    signature,
    initial,
    score,
    adjusted,
  ])
  if (digest(canonical) !== 'cd0734a866e1c32d619f257d8007e223e1dc9b13641bb4a6e7870616c5b18778')
    throw new Error('Changed atomic cohort')
  return batch
}

type Fact = Pick<Awaited<ReturnType<typeof readerFactsAt>>[number], 'eventId' | 'chapter'>
export type Evidence = AtomicDecision & { href: string }
type Scope = { chapter: number; archive: Archive }
type Journal = { entries: readonly AtomicDecision[]; facts: readonly Fact[] }

function validateDecision(row: AtomicDecision, known: Set<string>, events: Map<string, number>) {
  if (
    !Number.isSafeInteger(row.chapter) ||
    row.chapter <= baseline ||
    !known.has(row.id) ||
    !['confirmed', 'refuted', 'withdrawn'].includes(row.verdict)
  )
    throw new Error('Invalid atomic decision ' + row.id)
  if (events.get(row.eventId) !== row.chapter || !row.reason.fr.trim() || !row.reason.en.trim())
    throw new Error('Missing atomic evidence ' + row.id)
}

function journalAt(chapter: number, journal: Journal, locks: AtomicLock[]) {
  const index = new Map<string, Evidence[]>()
  const known = new Set(locks.map((lock) => lock.id))
  const events = new Map(journal.facts.map((f) => [f.eventId, f.chapter]))
  for (const row of journal.entries) {
    if (row.chapter > chapter) continue
    validateDecision(row, known, events)
    const history = index.get(row.id) ?? []
    if (
      history.some(
        (r) => r.chapter === row.chapter && r.eventId === row.eventId && r.verdict === row.verdict,
      )
    )
      throw new Error('Duplicate atomic decision ' + row.id)
    history.push({ ...row, href: '/events/' + encodeURIComponent(row.eventId) })
    index.set(row.id, history)
  }
  for (const history of index.values()) history.sort((a, b) => a.chapter - b.chapter)
  return index
}

function adjudicate(history: Evidence[], replacement?: number) {
  const first = history[0]
  if (replacement && (!first || replacement <= first.chapter))
    return { state: 'superseded' } as const
  if (!first) return { state: 'pending' } as const
  if (history.some((r) => r.verdict === 'withdrawn')) return { state: 'withdrawn' } as const
  if (history.some((r) => r.verdict !== first.verdict)) return { state: 'conflict' } as const
  const outcome: 0 | 1 = first.verdict === 'confirmed' ? 1 : 0
  return { state: 'resolved', resolved: first.chapter, outcome } as const
}

type Definition = ReturnType<typeof definitions>[number]
function match(lock: AtomicLock, point: Definition | undefined, history: Evidence[]) {
  const { id, theory, initial, score, adjusted } = lock
  const base = { id, theory, initial, score, adjusted }
  if (!point || point.signature !== lock.signature)
    return { ...base, state: 'changed' as const, claim: null, test: null, history: [] }
  return { ...base, claim: point.claim, test: point.test, history }
}

function evaluate(
  lock: AtomicLock,
  point: Definition | undefined,
  context: { scope: Scope; index: Map<string, Evidence[]> },
) {
  const { scope, index } = context
  const history = index.get(lock.id) ?? []
  const row = match(lock, point, history)
  if (!row.claim) return row
  const points = scope.archive.series[lock.theory] ?? []
  if (!points.some((p) => p.chapter <= baseline && p.version === 1))
    return { ...row, state: 'missing' as const }
  const replacement = points.find((p) => p.chapter <= scope.chapter && p.version !== 1)
  return { ...row, ...adjudicate(history, replacement?.chapter) }
}

type Row = ReturnType<typeof evaluate>
function summary(rows: Row[]) {
  const resolved = rows.filter((row) => row.state === 'resolved')
  const confirmed = resolved.filter((r) => r.outcome === 1).length
  const pending = rows.filter((row) => row.state === 'pending').length
  return {
    ...metrics(resolved),
    total: rows.length,
    pending,
    confirmed,
    refuted: resolved.length - confirmed,
    excluded: rows.length - pending - resolved.length,
    adjustedCount: rows.filter((r) => r.score !== r.adjusted).length,
    affected: metrics(resolved.filter((r) => r.score !== r.adjusted)),
    theories: new Set(resolved.map((r) => r.theory)).size,
  }
}

export function evaluateAtoms(theories: Theory[], scope: Scope, journal: Journal) {
  if (scope.chapter < baseline) return null
  if (scope.chapter > scope.archive.through) throw new Error('Theory history is stale')
  const locks = verifyAtoms(snapshot as AtomicLock[])
  const points = new Map(definitions(theories).map((point) => [point.id, point]))
  const index = journalAt(scope.chapter, journal, locks)
  const rows = locks.map((lock) => evaluate(lock, points.get(lock.id), { scope, index }))
  return {
    baseline,
    through: scope.chapter,
    ...summary(rows),
    undecided: summary(rows.filter((r) => r.initial === 'undecided')),
    supported: summary(rows.filter((r) => r.initial === 'supported')),
    contradicted: summary(rows.filter((r) => r.initial === 'contradicted')),
    rows,
  }
}
export async function atomicForecastsAt(theories: Theory[], scope: Scope) {
  if (scope.chapter < baseline) return null
  const entries = decisions.filter((row) => row.chapter <= scope.chapter)
  const facts = entries.length ? await readerFactsAt(scope.chapter) : []
  return evaluateAtoms(theories, scope, { entries, facts })
}
