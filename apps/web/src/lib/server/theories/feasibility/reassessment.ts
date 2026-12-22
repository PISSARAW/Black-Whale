import pending from './pending420.json'
import type { WorldAudit } from './audit'
import type { extract } from './extract'

// Additional context is kept apart from proof. For instance, a decoy's
// identity says nothing about another person's ability to imitate him.
export const context: Record<string, string[]> = {
  'bw-017-1-claim-count': ['announcedPrinces'],
  'bw-064-1-claim-extra': ['announcedPrinces'],
  'bw-093-1-claim-alone': ['departureCompanions'],
  'bw-024-1-claim-mask': ['decoyIdentity'],
  'bw-024-1-claim-sighting': ['decoyIdentity'],
  'bw-028-1-claim-recruit': ['kissConditionMet', 'gameChoiceCoerced'],
  'bw-052-1-claim-kiss': ['kissConditionMet'],
  'bw-070-1-claim-levels': ['recruitInitialLevel'],
  'bw-054-1-claim-card': ['kissConditionMet', 'gameChoiceCoerced'],
  'bw-032-1-claim-alone': ['balsamilcoHost', 'hostRoom'],
  'bw-090-1-claim-priority': ['balsamilcoHost', 'originalBodyDead'],
  'bw-132-1-claim-chain': ['zetsuDuringAnnouncement'],
  'bw-132-1-claim-exit': ['fieldExitResetsIllusion', 'lateEntrantsSeeReality'],
  'bw-091-1-claim-advantage': ['benjaminBelievesDeath', 'executionIllusory'],
}
type Batch = {
  chapter: number
  checks: Array<WorldAudit extends Map<string, infer Row> ? Row : never>
}
export function reassessment(batch: Batch | undefined, reports: ReturnType<typeof extract>) {
  if (!batch || batch.chapter < 420) return null
  const checks = new Map(batch.checks.map((row) => [row.id, row]))
  const facts = reports.filter((r) => r.chapter <= batch.chapter).flatMap((r) => r.facts)
  const notes = reports.filter((r) => r.chapter <= batch.chapter).flatMap((r) => r.semantic ?? [])
  const rows = Object.entries(pending).map(([id, previous]) => {
    const row = checks.get(id)
    if (!row) throw new Error('Missing P22 hypothesis ' + id)
    const { status, measurement, anchors } = row.feasibility
    const relevant = new Set(context[id])
    const evidence = facts.flatMap(({ chapter, source, values }) =>
      Object.entries(values)
        .filter(([key]) => relevant.has(key))
        .map(([key, value]) => ({ chapter, source, key, value })),
    )
    const prior = new Set<string>(previous)
    const addedFields = Object.keys(measurement?.values ?? {}).filter((key) => !prior.has(key))
    return {
      id,
      status,
      score: row.score,
      impact: row.impact,
      addedFields,
      context: evidence,
      semantic: notes.filter((note) => note.target === id),
      anchors,
      measurement,
    }
  })
  return {
    baseline: 420,
    chapter: batch.chapter,
    total: rows.length,
    stillUnknown: rows.filter((r) => r.status === 'unknown').length,
    enriched: rows.filter((r) => r.addedFields.length || r.context.length).length,
    semanticTargets: rows.filter((r) => r.semantic.length).length,
    rows,
  }
}
