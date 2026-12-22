import type { Evidence as DecisionEvidence } from '../atomicForecasts'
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
  decision?: DecisionEvidence
  encounter?: { eventId: string; chapter: number }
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

// Only future encounters relevant to the specific test qualify. In particular,
// a later meeting cannot explain a past trap or establish intent to kill.
const roomEvidence: Readonly<Partial<Record<string, Signal>>> = {
  'bw-051-1-claim-delay': 'context',
  'bw-070-1-claim-team': 'context',
  'bw-089-1-claim-access': 'partial',
}
// A necessary, sourced encounter can supply context for a missing prerequisite.
// Only a test of direct access itself gets partial evidence. Never infer an action.
function encounterRating(point: ConnectedHypothesis, rating: Rating, chapter: number): Rating {
  const seen = point.feasibility.encounter
  const e = rating.evidence
  if (!seen || !e || seen.chapter <= 420 || seen.chapter > chapter || seen.chapter < point.since)
    return rating
  const reading = readingAt(point.id, chapter)!
  if (reading.chapters.some((n) => typeof n === 'number' && n >= seen.chapter)) return rating
  const signal = roomEvidence[point.id]
  if (!signal) return rating
  const points = signalPoints[signal]
  if (e.points >= points) return rating
  return {
    ...rating,
    encounter: seen,
    evidence: { ...e, signal, points },
    score: rating.score + points - e.points,
  }
}

function updated(
  point: ConnectedHypothesis,
  rating: Rating,
  { chapter, decision }: { chapter: number; decision?: DecisionEvidence },
): Rating {
  if (
    !decision ||
    decision.chapter > chapter ||
    decision.verdict === 'withdrawn' ||
    decision.id !== point.id
  )
    return encounterRating(point, rating, chapter)
  const score = decision.verdict === 'confirmed' ? 100 : 0
  return {
    base: score,
    score,
    decision,
    central: rating.central,
    objection: rating.objection,
    deduction: 0,
    spatial: 0,
  }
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
    if ([75, 100].includes(other.rating.base) && initial.get(link.id)! > 50) return link.id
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
    if (rows.get(id)!.rating.decision) {
      const score = rows.get(id)!.rating.score
      initial.set(id, score)
      return score
    }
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
    if (rating.decision) {
      result.set(id, rating)
      return rating
    }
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
  {
    edition = 'current',
    outcomes = new Map(),
  }: { edition?: Edition; outcomes?: ReadonlyMap<string, DecisionEvidence> } = {},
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
      rows.set(id, {
        point,
        rating: updated(point, rating, { chapter, decision: outcomes.get(id) }),
        source: sources.get(theory)!,
      })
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
  // A resolved atom alone cannot settle the theory or create a 0/100 forecast.
  const blend = original === null ? core : Math.round((original + core) / 2)
  const score = Math.max(10, Math.min(90, blend))
  return { score, verdict: 'open', credibility }
}
