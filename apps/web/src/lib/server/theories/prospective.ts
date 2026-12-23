import { createHash } from 'node:crypto'
import { casesAt, metrics, type Lock } from './backtest'
import type { Archive } from './history'
import type { Theory } from './registry'

import original from './forecasts/420.json'
import p10 from './forecasts/420-p10.json'
import credibility from './forecasts/420-credibility-p10.json'

// Later batches at the same chapter are outside the original prospective study.
const participants = new Set([...original, ...p10, ...credibility].map((row) => row.id))
const baseline = 420
const fingerprint = 'ea83f639cdc7747f38f8fd6ffc757b912fbaeed21606d26d3b3054973d6eaaf0'

// Fixed before chapter 421. P13 story cases only, one observation per
// (score, resolution chapter). Only these three scores overlap the cohort.
const prior = new Map([
  [35, { count: 3, hits: 0 }],
  [45, { count: 2, hits: 1 }],
  [50, { count: 3, hits: 2 }],
])
function challenger(score: number) {
  const band = prior.get(score)
  return band ? (10 * score + 100 * band.hits) / (10 + band.count) : score
}

function cohort(locks: Lock[]) {
  const rows = locks
    .filter((l) => l.chapter === baseline && participants.has(l.id))
    .sort((a, b) => a.id.localeCompare(b.id, 'en'))
  const canonical = rows.map(({ id, version, signature, chapter, score, adjusted, training }) => ({
    id,
    version,
    signature,
    chapter,
    score,
    adjusted,
    training,
  }))
  if (createHash('sha256').update(JSON.stringify(canonical)).digest('hex') !== fingerprint)
    throw new Error('Chapter 420 forecast cohort changed')
  return rows
}

type Case = ReturnType<typeof casesAt>[number]
type Scope = { chapter: number; archive: Archive; locks: Lock[] }
function adjudicate(item: Case) {
  const end = item.settled
  if (!end) return { state: item.current ? 'pending' : 'superseded' } as const
  if (end.chapter <= baseline) return { state: 'retroactive' } as const
  const effect = end.outcome ? 'confirm' : 'refute'
  const evidence = end.reasons.filter((e) => e.effect === effect && e.chapter <= end.chapter)
  if (!evidence.length) return { state: 'unsupported' } as const
  return { state: 'resolved', resolved: end.chapter, outcome: end.outcome, evidence } as const
}

function status(item: Case | undefined, lock: Lock, scope: Scope) {
  if (!item) return { state: 'missing' } as const
  if (!item.frozen) return { state: 'edited' } as const
  const points = scope.archive.series[lock.id].filter(
    (p) => p.version === lock.version && p.chapter <= scope.chapter,
  )
  if (!points.some((p) => p.chapter <= baseline)) return { state: 'missing' } as const
  if (item.disputed) return { state: 'reversed' } as const
  if (points.at(-1)?.assessment.verdict === 'conflict') return { state: 'conflict' } as const
  return adjudicate(item)
}

export function prospectiveAt(theories: Theory[], scope: Scope) {
  if (scope.chapter < baseline) return null
  const index = new Map(
    casesAt(theories, scope).map((item) => [item.id + '/' + item.version, item]),
  )
  const rows = cohort(scope.locks).map((lock) => {
    const { id, version, score } = lock
    const item = index.get(id + '/' + version)
    return { id, version, score, adjusted: challenger(score), ...status(item, lock, scope) }
  })
  const resolved = rows.filter((row) => row.state === 'resolved')
  const pending = rows.filter((row) => row.state === 'pending').length
  const exclusions = rows.filter((row) => row.state !== 'pending' && row.state !== 'resolved')
  const confirmed = resolved.filter((r) => r.outcome === 1).length
  const changed = rows.filter((r) => r.adjusted !== r.score)
  return {
    baseline,
    through: scope.chapter,
    total: rows.length,
    pending,
    confirmed,
    refuted: resolved.length - confirmed,
    adjustedCount: changed.length,
    excluded: exclusions.length,
    ...metrics(resolved),
    affected: metrics(resolved.filter((r) => r.score !== r.adjusted)),
    rows,
  }
}
