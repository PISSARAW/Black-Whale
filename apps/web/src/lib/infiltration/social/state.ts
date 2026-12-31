import type { InfiltrationState, WitnessId } from '../state'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { CoverClaimV3 } from './cover'

export type SuspicionReason =
  | 'trespass'
  | 'aura'
  | 'forgery'
  | 'forced-interrogation'
  | 'trace'
  | 'nen-counter'
  | 'contradiction'
  | 'cover-rejected'
  | 'timeout'

export interface CoverFeedback {
  witnessId: WitnessId
  status: 'accepted' | 'contradicted' | 'rejected' | 'timeout'
  reason:
    'document' | 'obligation' | 'authority' | 'inconsistent-story' | 'unconvincing' | 'timeout'
  at: number
}

export type BorrowableHatsuId = 'dowsing-chain' | 'secret-window' | 'surveillance-paper-dolls'

export interface SocialState {
  feedback?: CoverFeedback
  clearance?: {
    witnessId: WitnessId
    spaceId: string
    until: number
    trespass: boolean
    aura: boolean
  }
  observations?: Partial<Record<WitnessId, { at: number; reason: SuspicionReason }>>
  statements?: { witnessId: WitnessId; facts: CoverClaimV3[] }[]
  exposure?: { alert: number; integrityLoss: number; until: number }
  acquisition?: {
    witnessId: WitnessId
    abilityId: BorrowableHatsuId
    started: number
    stage: number
  }
  borrowSelection?: BorrowableHatsuId
  borrowed?: { abilityId: BorrowableHatsuId; witnessId: WitnessId; remainingUses: number }
  surveillanceOrigin?: Vec2
  filament?: { from: string; to: string; at: Vec2; until: number }
  restrained?: { witnessId: WitnessId; until: number }
}

export const REPORT_ACTIVE_SECONDS = 30

export function activeSecurityReports(state: InfiltrationState): InfiltrationState['reports'] {
  const active = new Map<WitnessId, InfiltrationState['reports'][number]>()
  for (const report of state.reports) {
    if (report.at + REPORT_ACTIVE_SECONDS <= state.clock) continue
    const previous = active.get(report.witnessId)
    if (!previous || report.at >= previous.at) active.set(report.witnessId, report)
  }
  return [...active.values()]
}

export function socialStatus(state: InfiltrationState) {
  const activeUntil = activeSecurityReports(state)
    .map((report) => report.at + REPORT_ACTIVE_SECONDS)
    .sort((a, b) => b - a)
  return {
    feedback: state.social?.feedback,
    lockdownRemaining:
      state.alertLevel === 'lockdown'
        ? Math.max(0, (activeUntil[1] ?? state.clock) - state.clock)
        : 0,
    observations: state.social?.observations ?? {},
  }
}

export function rememberSuspicion(
  state: InfiltrationState,
  witnessId: WitnessId,
  reason: SuspicionReason,
): NonNullable<SocialState['observations']> {
  return {
    ...state.social?.observations,
    [witnessId]: { at: state.clock, reason },
  }
}
