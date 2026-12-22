import { crosscheck, type ConnectedHypothesis } from '../crosschecks'
import { withFeasibility } from '../feasibility/world'
import { readingAt, reviewedHypothesesAt } from '../hypothesisReviews'
import { readings } from '../readings'
import type { Assessment } from '../plausibility'
import type { registryAt } from '../registry'
import { profiles, signalPoints, extraCost, type Signal, type Extra } from './profiles'
import { focus } from './focus'
import { objections, type Objection } from './objections'

type Entry = ReturnType<typeof registryAt>[number]
export interface Rating {
  evidence?: { signal: Signal; extra: Extra; points: number; cost: number }
  base: number
  objection: Objection
  deduction: number
  spatial: number
  support?: string
  ceiling?: string
  score: number
  central: boolean
}
export interface Breakdown {
  original: number | null
  core: number
  mode: 'all' | 'any'
  ratings: Record<string, Rating>
}
const bases = { supported: 75, undecided: 50, contradicted: 15 }
const costs = { limit: 0, alternative: 5, challenge: 10 }

function localScore(base: number, deduction: number, evidence?: { points: number; cost: number }) {
  return base - deduction + (evidence ? evidence.points - evidence.cost : 0)
}

// A standalone, undecided claim with no graph or spatial modifiers.
export function isolatedScore(signal: Signal, extra: Extra, objection: Objection) {
  return localScore(bases.undecided, costs[objection], {
    points: signalPoints[signal],
    cost: extraCost[extra],
  })
}

// Reclassify only the reviewed citation sets. Later readings get their own profiles.
const revised: Readonly<Partial<Record<string, Signal>>> = {
  'bw-041-1-claim-lie@385,418,420': 'absent',
  'bw-079-1-claim-gum@420': 'absent',
  'bw-100-1-claim-trap@405,420': 'context',
  'bw-109-1-claim-prevent@418,420': 'precedent',
  'bw-128-1-claim-prince@420': 'absent',
  'bw-128-1-claim-final@420': 'context',
}
export type Edition = 'current' | 'p15'
function evidenceFor(id: string, chapters: readonly (string | number)[], edition: Edition) {
  const key = id + '@' + chapters.join(',')
  const profile = profiles[key]
  if (!profile) throw new Error('Unclassified evidence for ' + key)
  const [original, extra] = profile
  const signal = edition === 'current' ? (revised[key] ?? original) : original
  return { signal, extra, points: signalPoints[signal], cost: extraCost[extra] }
}

function local(point: ConnectedHypothesis, chapter: number, edition: Edition): Rating | undefined {
  const reading = readingAt(point.id, chapter)
  if (!reading) return
  const index = readings[point.id].indexOf(reading)
  const objection = objections[point.id]?.[index]
  if (!objection) throw new Error('Unclassified objection ' + point.id)
  const base = bases[reading.verdict]
  // The rebuttal to a contradiction is not evidence against the claim a second time.
  const deduction = reading.verdict === 'contradicted' ? 0 : costs[objection]
  // A failed condition caps this interpretation. Compatibility proves no action.
  const evidence =
    reading.verdict === 'undecided' ? evidenceFor(point.id, reading.chapters, edition) : undefined
  const after = localScore(base, deduction, evidence)
  const spatial = point.feasibility.status === 'excluded' ? Math.max(0, after - 35) : 0
  return {
    base,
    objection,
    deduction,
    spatial,
    score: after - spatial,
    central: false,
    ...(evidence ? { evidence } : {}),
  }
}

type Input = { point: ConnectedHypothesis; source: string; rating: Rating }
function supportingClaim(row: Input, rows: Map<string, Input>, initial: Map<string, number>) {
  if (row.rating.base === 15 || row.rating.spatial) return
  for (const link of row.point.links) {
    if (link.kind !== 'reinforces' || link.common.length) continue
    const other = rows.get(link.id)
    if (!other || other.source === row.source) continue
    if (other.rating.base === 75 && initial.get(link.id)! > 50) return link.id
  }
}

// Resolve the weakest prerequisite first. Read only the prerequisite-limited
// baseline for support, never another support bonus or the number of neighbours.
function resolveRatings(rows: Map<string, Input>) {
  const active = new Set<string>()
  const initial = new Map<string, number>()
  function bound(id: string): number {
    const memo = initial.get(id)
    if (memo !== undefined) return memo
    if (active.has(id)) throw new Error('Cyclic atomic prerequisite ' + id)
    active.add(id)
    const { point, rating } = rows.get(id)!
    let score = rating.score
    for (const link of point.links) {
      if (link.kind === 'requires' && rows.has(link.id)) score = Math.min(score, bound(link.id))
    }
    active.delete(id)
    initial.set(id, score)
    return score
  }
  for (const id of rows.keys()) bound(id)
  const result = new Map<string, Rating>()
  function visit(id: string): Rating {
    const existing = result.get(id)
    if (existing) return existing
    const row = rows.get(id)!
    const rating = { ...row.rating }
    const support = supportingClaim(row, rows, initial)
    if (support) {
      rating.support = support
      rating.score += 3
    }
    for (const link of row.point.links) {
      if (link.kind !== 'requires' || !rows.has(link.id)) continue
      const parent = visit(link.id)
      if (parent.score < rating.score) {
        rating.ceiling = link.id
        rating.score = parent.score
      }
    }
    result.set(id, rating)
    return rating
  }
  for (const id of rows.keys()) visit(id)
  return result
}

export async function credibilityAt(
  entries: Entry[],
  chapter: number,
  edition: Edition = 'current',
) {
  const rows = new Map<string, Input>()
  const groups = new Map<string, string[]>()
  const points = entries.flatMap((entry) => {
    const atoms = reviewedHypothesesAt(entry, chapter, () => null)
    groups.set(
      entry.id,
      atoms.map((a) => a.id),
    )
    return atoms
  })
  const nodes = crosscheck(await withFeasibility(points, chapter), chapter)
  const sources = new Map(entries.map((e) => [e.id, e.current.sources[0].url]))
  const byId = new Map(nodes.map((p) => [p.id, p]))
  for (const [theory, ids] of groups) {
    for (const id of ids) {
      const point = byId.get(id)!
      const rating = local(point, chapter, edition)
      if (!rating) continue
      rating.central = focus[theory].ids.includes(id)
      rows.set(id, { point, rating, source: sources.get(theory)! })
    }
  }
  const scores = resolveRatings(rows)
  return new Map(
    [...groups].map(([id, ids]) => [
      id,
      Object.fromEntries(ids.filter((i) => scores.has(i)).map((i) => [i, scores.get(i)!])),
    ]),
  )
}

export function combine(
  id: string,
  assessment: Assessment,
  ratings: Record<string, Rating>,
): Assessment & { credibility?: Breakdown } {
  const rule = focus[id]
  if (!rule || !rule.ids.every((i) => ratings[i])) return assessment
  const central = rule.ids.map((i) => ratings[i].score)
  const core = rule.mode === 'all' ? Math.min(...central) : Math.max(...central)
  const original = assessment.score
  const credibility = { original, core, mode: rule.mode, ratings }
  if (assessment.verdict !== 'unknown' && assessment.verdict !== 'open')
    return { ...assessment, credibility }
  // Blend two assessments instead of awarding the underlying scenes twice.
  const score = original === null ? core : Math.round((original + core) / 2)
  return { score, verdict: 'open', credibility }
}
