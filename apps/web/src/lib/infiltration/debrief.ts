import { campaignCoverCompromised } from './campaign'
import { objectiveResolved } from './missions/objectives'
import type { InfiltrationState, MissionEvent } from './state'

export type InformationVerdict = 'true' | 'false' | 'uncertain' | 'not-applicable'
export interface DebriefAxis {
  material: 'complete' | 'incomplete'
  information: InformationVerdict
  cover: 'intact' | 'compromised'
}
export interface CausalStep {
  at: number
  actor: string
  kind: 'trace' | 'report' | 'claim' | 'action' | 'alert'
  detail: string
  eventType?: MissionEvent['type']
  sourceId?: string
  spaceId?: string
  certainty?: number
}

export function debriefAxes(state: InfiltrationState): DebriefAxis {
  const required = state.objectives.filter(
    (objective) => objective.required && objective.kind !== 'extract',
  )
  const material = required.every(objectiveResolved) ? 'complete' : 'incomplete'
  const informed = state.objectives.filter((objective) => objective.kind === 'identify')
  const information: InformationVerdict =
    informed.length === 0
      ? 'not-applicable'
      : informed.some((objective) => objective.state === 'invalidated')
        ? 'false'
        : informed.every((objective) => objective.state === 'confirmed')
          ? 'true'
          : 'uncertain'
  return {
    material,
    information,
    cover: campaignCoverCompromised(state) ? 'compromised' : 'intact',
  }
}

export function causalTimeline(state: InfiltrationState): CausalStep[] {
  const reportKey = (actor: string, at: number) => `${actor}:${at}`
  const reports = new Map(
    state.reports.map((report) => [reportKey(report.witnessId, report.at), report]),
  )
  const resolvedChecks = new Set(
    state.journal.filter((event) => event.type === 'COVER_CHECK').map((event) => event.at),
  )
  const journal = state.journal.flatMap((event): CausalStep[] => {
    if (event.type === 'ANSWER' && resolvedChecks.has(event.at)) return []
    const reportId = reportKey(event.actor, event.at)
    const report = event.type === 'WITNESS_REPORTED' ? reports.get(reportId) : undefined
    if (report) reports.delete(reportId)
    return [
      {
        at: event.at,
        actor: event.actor,
        kind: event.type === 'ALERT_CHANGED' ? 'alert' : 'action',
        detail: event.payload ?? event.type,
        eventType: event.type,
        sourceId: event.sourceId,
        spaceId: event.spaceId,
        certainty: report?.certainty,
      },
    ]
  })

  return [
    ...state.traces.map((trace) => ({
      at: trace.at ?? 0,
      actor: trace.allegedAuthor ?? 'unknown',
      kind: 'trace' as const,
      detail: trace.kind,
      spaceId: trace.spaceId,
      sourceId: trace.id,
    })),
    ...state.claims
      .filter((claim) => !resolvedChecks.has(claim.at))
      .map((claim) => ({
        at: claim.at,
        actor: 'player',
        kind: 'claim' as const,
        detail: claim.answer,
      })),
    ...Array.from(reports.values(), (report) => ({
      at: report.at,
      actor: report.witnessId,
      kind: 'report' as const,
      detail: `${report.certainty}`,
    })),
    ...journal,
  ].sort((a, b) => a.at - b.at)
}

export function witnessPerspective(
  state: InfiltrationState,
  witnessId: keyof InfiltrationState['memories'],
) {
  return state.memories[witnessId].observations.map((observation) => ({
    at: observation.at,
    perceived: observation.value,
    certainty: observation.certainty,
    sourceId: observation.sourceId ?? observation.id,
  }))
}
