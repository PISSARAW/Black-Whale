import type { InfiltrationState } from '../state'
import { planMissionAction, recordMissionEvidence } from './interactions'

export type TrustProof = 'orders' | 'quiet-exit'

export function witnessTrustProofs(state: InfiltrationState): TrustProof[] {
  const plans: TrustProof[] = []
  if (state.cover.evidence.includes('work-order') && !state.hatsu.forgedOrder) plans.push('orders')
  if (state.player.nen === 'zetsu') plans.push('quiet-exit')
  return plans
}

export function convinceWitness(state: InfiltrationState, proof: TrustProof): InfiltrationState {
  const plan = planMissionAction(state)
  if (
    plan?.action !== 'GAIN_TRUST' ||
    !plan.available ||
    !witnessTrustProofs(state).includes(proof)
  )
    return state
  const next = recordMissionEvidence(state, {
    objectiveId: plan.objectiveId,
    source: proof === 'orders' ? 'trust-orders' : 'trust-quiet-exit',
    spaceId: plan.spaceId!,
    witnessId: 'steward',
  })
  return { ...next, missionProgress: { ...next.missionProgress, recruitedWitnessId: 'steward' } }
}

export function intelligenceReports(state: InfiltrationState) {
  const sites = state.missionProgress?.objectiveSpaces?.['place-sources'] ?? []
  const signedRoom = state.mission.variantId.endsWith('-b') ? sites[1] : sites[0]
  return sites.map((spaceId) => ({ spaceId, signed: spaceId === signedRoom }))
}

export function submitIntelligence(state: InfiltrationState, spaceId: string): InfiltrationState {
  const plan = planMissionAction(state)
  if (plan?.objectiveId !== 'assess-intelligence' || !plan.available) return state
  const report = intelligenceReports(state).find((candidate) => candidate.spaceId === spaceId)
  if (!report) return state
  return recordMissionEvidence(state, {
    objectiveId: plan.objectiveId,
    source: report.signed ? 'signed-dispatch' : 'unsigned-rumour',
    spaceId,
    accepted: report.signed,
  })
}
