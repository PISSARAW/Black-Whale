import type { InfiltrationState, WitnessId } from '../state'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import { createTrace } from '../traces'
import { ACTION_BY_KIND, objectivesPermitExtraction, setObjective } from './objectives'
import type { MissionObjectiveAction } from './objectives'
import type { MissionEvidence, MissionObjective } from './types'

export type MissionActionReason =
  | 'wrong-room'
  | 'missing-evidence'
  | 'approach-witness'
  | 'approach-point'
  | 'await-courier'
  | 'escort-in-progress'
  | 'unavailable'

export interface MissionActionPlan {
  objectiveId: string
  action: MissionObjectiveAction
  available: boolean
  reason: MissionActionReason | null
  spaceId: string | null
  at?: Vec2
}

export type ExtractionStatus = 'available' | 'outside' | 'locked' | 'objectives' | 'finished'

export function extractionStatus(state: InfiltrationState): ExtractionStatus {
  if (state.outcome !== 'playing') return 'finished'
  if (state.player.spaceId !== state.extractionSpaceId) return 'outside'
  if (state.security.lockedExits.includes(state.extractionSpaceId)) return 'locked'
  if (!objectivesPermitExtraction(state.objectives)) return 'objectives'
  return 'available'
}

const verificationPrerequisites: Record<string, string> = {
  'confirm-author': 'copy-report',
  'identify-recipient': 'follow-courier',
  'rich-placement': 'plant-device',
  'assess-intelligence': 'place-sources',
}

function done(state: InfiltrationState, id: string): boolean {
  return state.objectives.some(
    (objective) =>
      objective.id === id && (objective.state === 'confirmed' || objective.state === 'believed'),
  )
}

function objectiveSpace(state: InfiltrationState, objective: MissionObjective): string {
  const locations = state.missionProgress?.objectiveSpaces?.[objective.id] ?? []
  const primary = locations[0] ?? state.objectiveSpaceId
  if (objective.id === 'plant-device') {
    return locations.find((id) => id === state.player.spaceId) ?? primary
  }
  if (objective.id === 'place-sources') return nextSourceSpace(state, locations) ?? primary
  return primary
}

function nextSourceSpace(state: InfiltrationState, locations: string[]) {
  const placed = state.missionProgress?.placedSourceSpaces ?? []
  return locations.find((id) => !placed.includes(id))
}

export function closeToWitness(state: InfiltrationState, witnessId: WitnessId): boolean {
  const witness = state.witnesses.find((entry) => entry.id === witnessId)
  return (
    !!witness &&
    witness.spaceId === state.player.spaceId &&
    Math.hypot(
      witness.position[0] - state.player.position[0],
      witness.position[1] - state.player.position[1],
    ) <= 2.5
  )
}

function planObjective(
  state: InfiltrationState,
  objective: MissionObjective,
): MissionActionPlan | null {
  const action = ACTION_BY_KIND[objective.kind]
  if (!action) return null
  const spaceId = missionActionSpace(state, objective, action)
  const at =
    action === 'PLANT' && spaceId ? state.missionProgress?.placementPoints?.[spaceId] : undefined
  const reason = objectiveBlocker({ state, objective, action, spaceId, at })
  return { objectiveId: objective.id, action, available: reason === null, reason, spaceId, at }
}

function missionActionSpace(
  state: InfiltrationState,
  objective: MissionObjective,
  action: MissionObjectiveAction,
): string | null {
  if (action === 'ESCORT' && state.missionProgress?.escortingWitnessId)
    return state.extractionSpaceId
  if (action === 'FOLLOW' || action === 'GAIN_TRUST' || action === 'ESCORT')
    return state.witnesses.find((entry) => entry.id === 'steward')?.spaceId ?? null
  return objectiveSpace(state, objective)
}

function objectiveBlocker({
  state,
  objective,
  action,
  spaceId,
  at,
}: {
  state: InfiltrationState
  objective: MissionObjective
  action: MissionObjectiveAction
  spaceId: string | null
  at?: Vec2
}): MissionActionReason | null {
  if (state.outcome !== 'playing' || state.challenge) return 'unavailable'
  if (action === 'FOLLOW' || action === 'GAIN_TRUST' || action === 'ESCORT')
    return witnessActionBlocker(state, action, spaceId)
  if (spaceId !== state.player.spaceId) return 'wrong-room'
  if (at && Math.hypot(at[0] - state.player.position[0], at[1] - state.player.position[1]) > 1.6)
    return 'approach-point'
  return action === 'VERIFY' ? verificationBlocker(state, objective.id) : null
}

function witnessActionBlocker(
  state: InfiltrationState,
  action: 'FOLLOW' | 'GAIN_TRUST' | 'ESCORT',
  spaceId: string | null,
): MissionActionReason | null {
  if (action === 'ESCORT' && state.missionProgress?.escortingWitnessId) return 'escort-in-progress'
  const nearby = closeToWitness(state, 'steward')
  if (!nearby) return 'approach-witness'
  return action === 'FOLLOW' && hasObservedCourier(state, spaceId) ? 'await-courier' : null
}

function hasObservedCourier(state: InfiltrationState, spaceId: string | null): boolean {
  const observed = state.missionProgress?.observedCourierSpaces ?? []
  return spaceId !== null && observed.includes(spaceId)
}

function verificationBlocker(
  state: InfiltrationState,
  objectiveId: string,
): MissionActionReason | null {
  if (objectiveId === 'rich-placement') return 'missing-evidence'
  if (objectiveId === 'identify-recipient' && !closeToWitness(state, 'guard'))
    return 'approach-witness'
  const prerequisite = verificationPrerequisites[objectiveId]
  return prerequisite && !done(state, prerequisite) ? 'missing-evidence' : null
}

export function missionObjectiveVisible(state: InfiltrationState, objective: MissionObjective) {
  return (
    !objective.secret ||
    objective.state !== 'unknown' ||
    !state.missionProgress?.objectiveSpaces ||
    (state.missionProgress?.revealedObjectiveIds?.includes(objective.id) ?? false)
  )
}

export function planMissionAction(state: InfiltrationState): MissionActionPlan | null {
  const objectives = state.objectives.filter(
    (objective) =>
      objective.state === 'unknown' &&
      objective.id !== 'rich-placement' &&
      missionObjectiveVisible(state, objective),
  )
  const ordered = [
    ...objectives.filter((item) => item.required),
    ...objectives.filter((item) => !item.required),
  ]
  const plans = ordered.flatMap((objective) => planObjective(state, objective) ?? [])
  return plans.find((plan) => plan.available) ?? plans[0] ?? null
}

export function executeMissionAction(
  state: InfiltrationState,
  action: MissionObjectiveAction,
): InfiltrationState {
  const plan = planMissionAction(state)
  if (!plan?.available || plan.action !== action) return state
  if (action === 'FOLLOW') return observeCourier(state, plan)
  if (action === 'GAIN_TRUST') return state
  if (action === 'ESCORT') {
    return {
      ...state,
      missionProgress: {
        ...state.missionProgress,
        escortingWitnessId: 'steward',
        escortTrail: [{ position: state.player.position, spaceId: state.player.spaceId! }],
      },
    }
  }
  if (action === 'VERIFY') return verifyObjective(state, plan)
  return performPhysicalObjective(state, plan)
}

function verifyObjective(state: InfiltrationState, plan: MissionActionPlan): InfiltrationState {
  if (plan.objectiveId === 'assess-intelligence' || plan.objectiveId === 'rich-placement')
    return state
  return recordMissionEvidence(state, {
    objectiveId: plan.objectiveId,
    source: 'investigation',
    spaceId: plan.spaceId!,
    witnessId: plan.objectiveId === 'identify-recipient' ? 'guard' : undefined,
  })
}

function finishObjective(
  state: InfiltrationState,
  plan: MissionActionPlan,
  result: 'believed' | 'confirmed',
): InfiltrationState {
  return { ...state, objectives: setObjective(state.objectives, plan.objectiveId, result) }
}

function observeCourier(state: InfiltrationState, plan: MissionActionPlan): InfiltrationState {
  const spaceId = state.player.spaceId
  const observed = state.missionProgress?.observedCourierSpaces ?? []
  if (!spaceId || observed.includes(spaceId)) return state
  const progress = [...observed, spaceId]
  return {
    ...(progress.length >= 2 ? finishObjective(state, plan, 'confirmed') : state),
    missionProgress: { ...state.missionProgress, observedCourierSpaces: progress },
  }
}

function performPhysicalObjective(
  state: InfiltrationState,
  plan: MissionActionPlan,
): InfiltrationState {
  const spaceId = state.player.spaceId!
  const next =
    plan.objectiveId === 'plant-device'
      ? installListeningDevice(state, plan, spaceId)
      : completePhysicalProgress(state, plan, spaceId)
  const falseNarrative = plan.objectiveId === 'false-narrative'
  return {
    ...next,
    documentCopied: plan.action === 'COPY' || state.documentCopied,
    cover:
      plan.action === 'PERFORM_DUTY'
        ? {
            ...state.cover,
            allowedSpaces: [...new Set([...state.cover.allowedSpaces, state.objectiveSpaceId])],
            evidence: [...new Set([...state.cover.evidence, 'schedule' as const])],
          }
        : state.cover,
    diversion: falseNarrative ? { spaceId, left: 18 } : state.diversion,
    traces: [...state.traces, physicalObjectiveTrace(state, plan, spaceId)],
  }
}

function installListeningDevice(
  state: InfiltrationState,
  plan: MissionActionPlan,
  spaceId: string,
) {
  const exposed = state.missionProgress?.objectiveSpaces?.['plant-device']?.[1] === spaceId
  const planted = finishObjective(state, plan, 'believed')
  const result = {
    ...planted,
    missionProgress: {
      ...state.missionProgress,
      listeningSite: exposed ? ('exposed' as const) : ('screened' as const),
    },
  }
  return recordMissionEvidence(result, {
    objectiveId: exposed ? 'rich-placement' : 'plant-device',
    source: exposed ? 'exposed-listening-post' : 'screened-listening-post',
    spaceId,
  })
}

function completePhysicalProgress(
  state: InfiltrationState,
  plan: MissionActionPlan,
  spaceId: string,
): InfiltrationState {
  if (plan.objectiveId !== 'place-sources') return finishObjective(state, plan, 'believed')
  const placed = state.missionProgress?.placedSourceSpaces ?? []
  const placedSourceSpaces = [...new Set([...placed, spaceId])]
  const requiredSources = state.missionProgress?.objectiveSpaces?.[plan.objectiveId]?.length ?? 1
  const next =
    placedSourceSpaces.length >= requiredSources ? finishObjective(state, plan, 'believed') : state
  return { ...next, missionProgress: { ...next.missionProgress, placedSourceSpaces } }
}

function physicalObjectiveTrace(
  state: InfiltrationState,
  plan: MissionActionPlan,
  spaceId: string,
) {
  const duty = plan.action === 'PERFORM_DUTY'
  return createTrace({
    kind: plan.objectiveId === 'false-narrative' ? 'forgery' : duty ? 'door' : 'document',
    spaceId,
    position: state.player.position,
    at: state.clock,
    strength: traceStrength(state, plan, spaceId),
    duration: 180,
    allegedAuthor: plan.action === 'COPY' ? 'maintenance' : undefined,
  })
}

function traceStrength(state: InfiltrationState, plan: MissionActionPlan, spaceId: string): number {
  if (plan.objectiveId === 'plant-device') {
    return state.missionProgress?.objectiveSpaces?.['plant-device']?.[1] === spaceId ? 55 : 12
  }
  if (plan.action === 'PERFORM_DUTY') return 12
  return plan.action === 'PLANT' ? 30 : 35
}

export function missionObjectiveForEvidence(
  state: InfiltrationState,
  context: { source: string; spaceId?: string; witnessId?: WitnessId },
): MissionEvidence | null {
  const objective = state.objectives.find(
    (item) => item.kind === 'identify' && item.state === 'unknown',
  )
  if (!objective || !context.spaceId || context.spaceId !== objectiveSpace(state, objective))
    return null
  if (objective.id === 'identify-recipient') {
    if (
      context.source !== 'body-and-soul' ||
      context.witnessId !== 'guard' ||
      !closeToWitness(state, 'guard') ||
      !done(state, 'follow-courier')
    )
      return null
  } else if (objective.id !== 'confirm-author') return null
  return { ...context, spaceId: context.spaceId, objectiveId: objective.id }
}

export function recordMissionEvidence(
  state: InfiltrationState,
  evidence: MissionEvidence | null,
): InfiltrationState {
  if (!evidence) return state
  return {
    ...state,
    authorConfirmed: evidence.objectiveId === 'confirm-author' || state.authorConfirmed,
    objectives: setObjective(
      state.objectives,
      evidence.objectiveId,
      evidence.accepted === false ? 'invalidated' : 'confirmed',
    ),
    missionProgress: {
      ...state.missionProgress,
      evidence: [...(state.missionProgress?.evidence ?? []), evidence],
    },
  }
}
