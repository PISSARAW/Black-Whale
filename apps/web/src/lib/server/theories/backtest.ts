import { createHash } from 'node:crypto'
import type { Archive } from './history'
import type { Revision, Theory } from './registry'

type Point = Archive['series'][string][number]
type Forecast = { chapter: number; score: number }
export type Lock = Forecast & {
  id: string
  version: number
  signature: string
  adjusted: number
  training: number
}
export interface Sample {
  score: number
  adjusted: number
  outcome: 0 | 1
}

function signature(row: Revision) {
  return createHash('sha256')
    .update(JSON.stringify([row.chapter, row.hypotheses, row.requires ?? [], row.sources[0].url]))
    .digest('hex')
}

function terminal(p: Point) {
  return p.assessment.verdict === 'confirmed' || p.assessment.verdict === 'refuted'
}

function resolution(points: Point[]) {
  const index = points.findIndex(terminal)
  if (index < 0) return null
  const p = points[index]
  const verdict = p.assessment.verdict
  // A later withdrawal or reversal makes the label ambiguous, even if it returns.
  if (points.slice(index).some((q) => q.assessment.verdict !== verdict)) return null
  const outcome: 0 | 1 = verdict === 'confirmed' ? 1 : 0
  const reasons = p.assessment.claims
    .flatMap((c) => c.evidence)
    .filter((e) => e.effect === 'confirm' || e.effect === 'refute')
  return { chapter: p.chapter, outcome, reasons }
}

function opening(points: Point[]): Forecast | null {
  for (const p of points) {
    if (terminal(p)) break
    if (p.assessment.verdict === 'open' && p.assessment.score !== null)
      return { chapter: p.chapter, score: p.assessment.score }
  }
  return null
}

type Scope = { chapter: number; archive: Archive; locks: Lock[] }
function recorded(lock: Lock | undefined, digest: string) {
  const frozen = lock?.signature === digest ? lock : null
  return { frozen, changed: !!lock && !frozen }
}
function versions(row: Theory, scope: Scope) {
  const visible = (scope.archive.series[row.id] ?? []).filter((p) => p.chapter <= scope.chapter)
  return row.versions.flatMap((revision, index) => {
    const version = index + 1
    const points = visible.filter((p) => p.version === version)
    const last = points.at(-1)
    if (!last || revision.chapter > scope.chapter) return []
    const digest = signature(revision)
    const lock = scope.locks.find(
      (l) => l.id === row.id && l.version === version && l.chapter <= scope.chapter,
    )
    const settled = resolution(points)
    const disputed = points.some(terminal) && !settled
    return [
      {
        id: row.id,
        version,
        signature: digest,
        title: revision.title,
        settled,
        disputed,
        current: last === visible.at(-1),
        first: opening(points),
        ...recorded(lock, digest),
        score: last.assessment.verdict === 'open' ? last.assessment.score : null,
      },
    ]
  })
}
type Case = ReturnType<typeof versions>[number]

function loss(score: number, outcome: number) {
  return (score / 100 - outcome) ** 2
}

function mean(values: number[]) {
  return values.length ? values.reduce((sum, n) => sum + n, 0) / values.length : null
}

export function metrics(rows: Sample[]) {
  const scores = [...new Set(rows.map((r) => r.score))].sort((a, b) => a - b)
  return {
    count: rows.length,
    brier: mean(rows.map((r) => loss(r.score, r.outcome))),
    adjustedBrier: mean(rows.map((r) => loss(r.adjusted, r.outcome))),
    bands: scores.map((score) => {
      const group = rows.filter((r) => r.score === score)
      const hits = group.filter((r) => r.outcome === 1).length
      return { score, count: group.length, hits, observed: (100 * hits) / group.length }
    }),
  }
}

// Shrink each empirical frequency toward its initial score with ten prior observations.
export function calibrate(score: number, prior: Sample[]) {
  const band = prior.filter((p) => p.score === score)
  const hits = band.filter((p) => p.outcome === 1).length
  return { adjusted: (10 * score + 100 * hits) / (10 + band.length), training: band.length }
}

function evaluate(rows: Case[], mode: 'first' | 'frozen') {
  const results = rows
    .flatMap((row) => {
      const pick = row[mode]
      const end = row.settled
      if (!pick || !end || pick.chapter >= end.chapter) return []
      const adjusted = mode === 'frozen' && row.frozen ? row.frozen.adjusted : pick.score
      return [
        {
          id: row.id,
          version: row.version,
          title: row.title,
          chapter: pick.chapter,
          score: pick.score,
          adjusted,
          outcome: end.outcome,
          resolved: end.chapter,
          loss: loss(pick.score, end.outcome),
          reasons: end.reasons,
        },
      ]
    })
    .sort((a, b) => b.loss - a.loss)
  return { ...metrics(results), results }
}

export function casesAt(rows: Theory[], scope: Scope) {
  if (scope.chapter > scope.archive.through) throw new Error('Theory history is stale')
  return rows.flatMap((row) => versions(row, scope))
}

export function backtest(rows: Theory[], scope: Scope) {
  const cases = casesAt(rows, scope)
  const replay = evaluate(cases, 'first')
  const frozen = evaluate(cases, 'frozen')
  const settled = cases.filter((row) => row.settled)
  const abstentions = settled.flatMap((row) =>
    row.settled && !row.first
      ? [{ id: row.id, version: row.version, title: row.title, ...row.settled }]
      : [],
  )
  const pending = cases.flatMap((row) => {
    if (!row.current || row.disputed || row.settled || (row.score === null && !row.frozen))
      return []
    return [
      {
        id: row.id,
        version: row.version,
        title: row.title,
        score: row.score,
        first: row.first,
        forecast: row.frozen
          ? {
              chapter: row.frozen.chapter,
              score: row.frozen.score,
              adjusted: row.frozen.adjusted,
              training: row.frozen.training,
            }
          : null,
      },
    ]
  })
  return {
    replay,
    frozen,
    pending,
    scored: pending.filter((row) => row.score !== null).length,
    abstentions,
    total: cases.length,
    unrated: cases.filter((c) => c.current && !c.disputed && !c.settled && c.score === null).length,
    settled: settled.length,
    disputed: cases.filter((c) => c.disputed).length,
    changed: cases.filter((c) => c.changed).length,
    inactive: cases.filter((c) => !c.current && !c.settled && !c.disputed).length,
  }
}

export function capture(rows: Theory[], archive: Archive, locks: Lock[]) {
  const chapter = archive.through
  const cases = casesAt(rows, { archive, chapter, locks })
  const prior = evaluate(cases, 'frozen').results
  return cases
    .flatMap((row) => {
      if (!row.current || row.score === null || row.disputed || row.frozen || row.changed) return []
      const { id, version, signature, score } = row
      return [{ id, version, signature, chapter, score, ...calibrate(score, prior) }]
    })
    .sort((a, b) => a.id.localeCompare(b.id))
}
