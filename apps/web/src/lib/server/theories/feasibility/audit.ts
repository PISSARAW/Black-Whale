import { credibilityAt, type Rating } from '../credibility'
import { reviewedHypothesesAt } from '../hypothesisReviews'
import { registryAt, type Theory } from '../registry'
import type { Archive } from '../history'
import { criteria, matchScene, prepare } from '../reviewScenes'
import { policyFor } from './policy'
import { sightingsAt, withFeasibility } from './world'
import type { Result } from './model'

function observations(target: ReturnType<typeof criteria>, scenes: ReturnType<typeof prepare>[]) {
  return scenes.flatMap((scene) => {
    const hit = matchScene(target, scene)
    if (!hit?.actors.length) return []
    const { key, title, href } = scene
    return [{ key, title, href, actors: hit.actors, terms: hit.terms }]
  })
}
export function difference(previous: Result | undefined, now: Result) {
  if (!previous) return false
  return (
    previous.status !== now.status ||
    JSON.stringify(previous.measurement) !== JSON.stringify(now.measurement) ||
    previous.seconds !== now.seconds ||
    previous.encounter?.eventId !== now.encounter?.eventId ||
    JSON.stringify(previous.anchors) !== JSON.stringify(now.anchors)
  )
}

function scoreDetails(rating: Rating | undefined, baseline: Rating | undefined) {
  const score = rating?.score ?? null
  const neutral = baseline?.score ?? null
  return {
    score,
    neutral,
    impact: score !== null && neutral !== null ? score - neutral : null,
    ceiling: rating?.ceiling,
    support: rating?.support,
  }
}
function effect(rating?: Rating) {
  if (rating?.decision) return 'decision'
  if (rating?.encounter) return 'encounter'
  if (rating?.spatial) return 'excluded'
  return 'none'
}
function ratingsAt(archive: Archive, chapter: number) {
  const ratings = new Map<string, Rating>()
  for (const rows of Object.values(archive.series)) {
    const point = rows.filter((p) => p.chapter <= chapter).at(-1)
    for (const [id, rating] of Object.entries(point?.assessment.credibility?.ratings ?? {}))
      ratings.set(id, rating)
  }
  return ratings
}
export async function evaluateWorld(theories: Theory[], archive: Archive, chapter: number) {
  if (!Number.isSafeInteger(chapter) || chapter < 420 || chapter > archive.through)
    throw new Error('Invalid World Model horizon')
  const owners = new Map<string, { theory: string; actors: string[] }>()
  const entries = registryAt(theories, chapter)
  const ratings = ratingsAt(archive, chapter)
  // Remove only World Model evidence and run the entire prerequisite graph again.
  const outcomes = new Map(
    [...ratings].flatMap(([id, r]) => (r.decision ? [[id, r.decision] as const] : [])),
  )
  const baseline = await credibilityAt(entries, chapter, { ignoreWorld: true, outcomes })
  const points = entries.flatMap((entry) => {
    const list = reviewedHypothesesAt(entry, chapter, () => null)
    for (const point of list) {
      if (owners.has(point.id)) throw new Error('Duplicate World Model test ' + point.id)
      const actors = entry.current.hypotheses.find((h) => h.id === point.parentId)?.actors ?? []
      owners.set(point.id, { theory: entry.id, actors })
    }
    return list
  })
  const nodes = await withFeasibility(points, chapter)
  const scenes = (await sightingsAt(chapter)).map(prepare)
  return nodes.map((point) => {
    const { id, feasibility } = point
    const { theory, actors } = owners.get(id)!
    const target = criteria(point.claim.en + ' ' + point.test.en, actors)
    const rating = ratings.get(id)
    return {
      id,
      theory,
      ...policyFor(id),
      feasibility,
      observations: observations(target, scenes),
      ...scoreDetails(rating, baseline.get(theory)?.[id]),
      adjustment: effect(rating),
    }
  })
}
export type Evaluation = Awaited<ReturnType<typeof evaluateWorld>>
export function compareWorld(rows: Evaluation, previous: Evaluation) {
  const prior = new Map(previous.map((p) => [p.id, p]))
  return new Map(
    rows.map((row) => [
      row.id,
      {
        ...row,
        changed:
          difference(prior.get(row.id)?.feasibility, row.feasibility) ||
          (prior.has(row.id) && prior.get(row.id)?.impact !== row.impact),
      },
    ]),
  )
}
export type WorldAudit = ReturnType<typeof compareWorld>
export function coverage(audit: WorldAudit) {
  const total = { test: 0, gap: 0, outside: 0, changed: 0, affected: 0 }
  for (const row of audit.values()) {
    total[row.scope]++
    if (row.kind === 'measurement' && row.feasibility.status === 'unknown') total.gap++
    if (row.changed) total.changed++
    if (row.impact) total.affected++
  }
  return total
}
