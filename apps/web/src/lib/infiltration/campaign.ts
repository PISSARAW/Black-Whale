import type { MissionId } from './missions/types'
import type { InfiltrationState, MissionOutcome } from './state'
import { securityPolicy } from './security'

export interface CampaignPressure {
  alertFloor: 'normal' | 'doubt' | 'search'
  integrityCeiling: number
  sourceRoomId?: string
}

export const NO_CAMPAIGN_PRESSURE: CampaignPressure = {
  alertFloor: 'normal',
  integrityCeiling: 100,
}

export interface CampaignState {
  version: 1
  completed: MissionId[]
  knownSpaces: string[]
  compromisedRoles: string[]
  procedures: string[]
  sources: string[]
}

export interface MissionConsequences {
  missionId: MissionId
  outcome?: Exclude<MissionOutcome, 'playing'>
  discoveredSpaces: string[]
  compromisedRole?: string
  learnedProcedure?: string
  recruitedSource?: string
}

export const initialCampaign = (): CampaignState => ({
  version: 1,
  completed: [],
  knownSpaces: [],
  compromisedRoles: [],
  procedures: [],
  sources: [],
})
const unique = <T>(values: T[]) => [...new Set(values)]

export function applyConsequences(
  campaign: CampaignState,
  result: MissionConsequences,
): CampaignState {
  return {
    ...campaign,
    completed:
      (result.outcome ?? 'escaped') === 'escaped'
        ? unique([...campaign.completed, result.missionId])
        : campaign.completed,
    knownSpaces: unique([...campaign.knownSpaces, ...result.discoveredSpaces]),
    compromisedRoles: unique([
      ...campaign.compromisedRoles,
      ...(result.compromisedRole ? [result.compromisedRole] : []),
    ]),
    procedures: result.learnedProcedure
      ? [
          ...campaign.procedures.filter((procedure) => procedure !== result.learnedProcedure),
          result.learnedProcedure,
        ]
      : campaign.procedures,
    sources: unique([
      ...campaign.sources,
      ...(result.recruitedSource ? [result.recruitedSource] : []),
    ]),
  }
}

export function recordCampaignOutcome(
  campaign: CampaignState,
  state: InfiltrationState,
): CampaignState {
  if (state.outcome === 'playing' || state.training) return campaign
  return applyConsequences(campaign, campaignConsequences(state))
}

export function campaignConsequences(state: InfiltrationState): MissionConsequences {
  return {
    missionId: state.mission.id,
    outcome: state.outcome === 'playing' ? undefined : state.outcome,
    discoveredSpaces: state.visitedSpaceIds,
    compromisedRole: campaignCoverCompromised(state) ? state.cover.role : undefined,
    learnedProcedure: experiencedProcedure(state),
    recruitedSource:
      state.outcome === 'escaped' ? state.missionProgress?.recruitedWitnessId : undefined,
  }
}

function experiencedProcedure(state: InfiltrationState): string | undefined {
  const inherited = state.campaignPressure.alertFloor
  const observed = new Set([
    state.security.level,
    ...state.journal.flatMap((event) =>
      event.type === 'ALERT_CHANGED' ? (event.payload ?? '').split('>') : [],
    ),
  ])
  observed.delete(inherited)
  return ['lockdown', 'identified', 'search', 'doubt'].find((level) => observed.has(level))
}

export function campaignCoverCompromised(state: InfiltrationState): boolean {
  return (
    state.outcome === 'identified' || state.alertLevel === 'identified' || state.coverIntegrity < 50
  )
}

/** Applies remembered operational consequences before the next mission starts. */
export function applyCampaignContext(
  state: InfiltrationState,
  campaign: CampaignState,
): InfiltrationState {
  const coverCompromised = campaign.compromisedRoles.includes(state.cover.role)
  const knownProcedure = campaign.procedures.at(-1)
  const alertFloor =
    knownProcedure === 'lockdown'
      ? 'search'
      : coverCompromised || knownProcedure === 'identified'
        ? 'doubt'
        : 'normal'
  const sourceRoomId = sourceAccess(state, campaign)
  if (!coverCompromised && alertFloor === 'normal' && !sourceRoomId) return state

  const integrityCeiling = coverCompromised ? 65 : 100
  return {
    ...state,
    campaignPressure: { alertFloor, integrityCeiling, ...(sourceRoomId ? { sourceRoomId } : {}) },
    cover: sourceRoomId
      ? { ...state.cover, allowedSpaces: [...state.cover.allowedSpaces, sourceRoomId] }
      : state.cover,
    coverIntegrity: Math.min(integrityCeiling, state.coverIntegrity),
    alertLevel: alertFloor,
    security: securityPolicy(alertFloor, state.extractionSpaceId),
    witnesses: state.witnesses.map((witness) => ({
      ...witness,
      belief: coverCompromised
        ? { ...witness.belief, certainty: 15, identity: 'unknown' }
        : witness.belief,
    })),
  }
}

/** A recruited steward lends credentials for a side room already visited. */
function sourceAccess(state: InfiltrationState, campaign: CampaignState): string | undefined {
  if (!campaign.sources.includes('steward')) return undefined
  return Object.values(state.missionProgress?.objectiveSpaces ?? {})
    .flat()
    .find(
      (room) =>
        room !== state.objectiveSpaceId &&
        campaign.knownSpaces.includes(room) &&
        !state.cover.allowedSpaces.includes(room),
    )
}
