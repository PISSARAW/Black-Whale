import type { Vec2 } from '@black-whale/scene-kit/tour/types'
import type { NenState } from '../hunt/nen/states'
import {
  castHatsu,
  configureHatsu,
  moveLittleEye,
  recallLittleEye,
  selectHatsu,
  type ForgerySurface,
  type InfiltrationHatsuId,
} from './hatsu'
import type { CoverRole } from './social/cover'
import { answerChallenge } from './social/challenge'
import type { ControlFocus, DialogueOptionId } from './social/dialogue'
import type { BorrowableHatsuId, SocialState } from './social/state'
import type { LittleEyeScout } from './hatsuSpatial'
import { selectMission } from './missions/definitions'
import {
  completeObjective,
  initialObjectives,
  objectivesPermitExtraction,
} from './missions/objectives'
import type {
  MissionId,
  MissionObjective,
  MissionProgress,
  MissionSelection,
} from './missions/types'
import type { MissionObjectiveAction } from './missions/objectives'
import {
  executeMissionAction,
  extractionStatus,
  missionObjectiveForEvidence,
  recordMissionEvidence,
} from './missions/interactions'
import { convinceWitness, submitIntelligence, type TrustProof } from './missions/decisions'
import { trackMissionWalk } from './missions/escort'
import { NO_CAMPAIGN_PRESSURE, type CampaignPressure } from './campaign'
import { createTrace } from './traces'
import { emptyMemory, type ActorMemory } from './actors/memory'
import type { CoverProfile } from './social/cover'
import { securityPolicy, type SecurityPolicy } from './security'
import {
  emptyFactionKnowledge,
  type FactionKnowledge,
  type InfiltrationFactionId,
} from './factions'
import type { ArenaHandoffResult } from '../arena/bridge'

export type WitnessId = 'steward' | 'guard' | 'nenGuard'
export type MissionOutcome = 'playing' | 'escaped' | 'identified' | 'timeUp'
export type TraceKind = 'door' | 'document' | 'diversion' | 'aura' | 'forgery'

export interface Belief {
  identity: 'maintenance' | 'intruder' | 'unknown'
  certainty: number
  lastSpaceId: string | null
  reported: boolean
}

export interface Witness {
  id: WitnessId
  position: Vec2
  heading: number
  spaceId: string
  sight: number
  social: boolean
  usesEn: boolean
  faction: InfiltrationFactionId
  belief: Belief
  route: string[]
  routeIndex: number
  investigating: string | null
  challenged: boolean
}

export interface Challenge {
  witnessId: WitnessId
  left: number
  focus?: ControlFocus
}

export interface Trace {
  id?: string
  kind: TraceKind
  spaceId: string
  position?: Vec2
  at?: number
  expiresAt?: number
  allegedAuthor?: string
  strength: number
  discoveredBy?: WitnessId[]
}

export interface CoverClaim {
  witnessId: WitnessId
  answer: 'workOrder' | 'bluff'
  at: number
}

export interface MissionMetrics {
  distance: number
  maxAlert: number
  challenges: number
  contradictions: number
  hatsuCasts: number
  tracesDiscovered: number
}

export interface InfiltrationState {
  clock: number
  outcome: MissionOutcome
  player: { position: Vec2; spaceId: string | null; nen: NenState; moving: boolean; speed: number }
  witnesses: Witness[]
  traces: Trace[]
  objectiveSpaceId: string
  extractionSpaceId: string
  documentCopied: boolean
  authorConfirmed: boolean
  diversion: { spaceId: string; left: number } | null
  coverIntegrity: number
  alert: number
  alertLevel: import('./alerts').AlertLevel
  challenge: Challenge | null
  reports: { witnessId: WitnessId; at: number; certainty: number }[]
  claims: CoverClaim[]
  social?: SocialState
  visitedSpaceIds: string[]
  campaignPressure: CampaignPressure
  verification: { witnessId: WitnessId; left: number } | null
  metrics: MissionMetrics
  mission: { id: MissionId; seed: number; variantId: string; duration: number }
  missionProgress?: MissionProgress
  training?: boolean
  objectives: MissionObjective[]
  memories: Record<WitnessId, ActorMemory>
  cover: CoverProfile
  security: SecurityPolicy
  factionKnowledge: FactionKnowledge
  journal: MissionEvent[]
  hatsu: {
    id: InfiltrationHatsuId
    aura: number
    uses: number
    activeUntil: number
    forgedOrder: boolean
    scouted: boolean
    scout: LittleEyeScout | null
    forgerySurface: ForgerySurface
    disguiseIdentity: CoverRole
    effect: {
      kind: string
      spaceId?: string
      witnessId?: WitnessId
      expiresAt?: number
      payload?: string
    } | null
    targetWitnessId: WitnessId | null
    targetSpaceId: string | null
  }
}

export interface MissionSetup {
  playerAt: { position: Vec2; spaceId: string }
  objectiveSpaceId: string
  extractionSpaceId: string
  witnesses: (Omit<
    Witness,
    'belief' | 'routeIndex' | 'investigating' | 'challenged' | 'faction'
  > & { faction?: InfiltrationFactionId })[]
  selection?: MissionSelection
  cover?: CoverProfile
  missionProgress?: MissionProgress
}

export type InfiltrationAction =
  | { type: 'WALKED'; position: Vec2; spaceId: string | null; moving: boolean; speed?: number }
  | { type: 'ZETSU' }
  | { type: MissionObjectiveAction }
  | { type: 'DIVERT' }
  | { type: 'CONVINCE_WITNESS'; proof: TrustProof }
  | { type: 'SUBMIT_INTELLIGENCE'; spaceId: string }
  | { type: 'ANSWER'; answer: 'workOrder' | 'bluff' }
  | { type: 'ANSWER'; optionId: DialogueOptionId }
  | { type: 'SELECT_HATSU'; id: InfiltrationHatsuId }
  | { type: 'CAST_HATSU' }
  | { type: 'CONFIGURE_HATSU'; forgerySurface?: ForgerySurface; disguiseIdentity?: CoverRole }
  | { type: 'TARGET_HATSU'; witnessId?: WitnessId; spaceId?: string; abilityId?: BorrowableHatsuId }
  | { type: 'SCOUT_MOVE'; position: Vec2; spaceId: string; visibleToGuard: boolean }
  | { type: 'SCOUT_RECALL' }
  | { type: 'EXTRACT' }
  | { type: 'ARENA_ESCAPE_RESOLVED'; result: ArenaHandoffResult }

export interface MissionEvent {
  id: string
  at: number
  type:
    | InfiltrationAction['type']
    | 'ALERT_CHANGED'
    | 'HATSU_COUNTERED'
    | 'COVER_CHECK'
    | 'WITNESS_SUSPICION'
    | 'WITNESS_REPORTED'
    | 'HATSU_EXPOSURE'
    | 'TRACE_DISCOVERED'
    | 'FILAMENT_TRIGGERED'
  actor: 'player' | WitnessId | 'system'
  spaceId?: string
  sourceId?: string
  payload?: string
}

const noBelief = (): Belief => ({
  identity: 'unknown',
  certainty: 0,
  lastSpaceId: null,
  reported: false,
})

export function initialInfiltrationState(setup: MissionSetup): InfiltrationState {
  const selection = setup.selection ?? selectMission('missing-report', 0x5eed)
  return {
    clock: 0,
    outcome: 'playing',
    player: { ...setup.playerAt, nen: 'ten', moving: false, speed: 0 },
    witnesses: setup.witnesses.map((witness) => ({
      ...witness,
      faction: witness.faction ?? defaultFaction(witness.id),
      belief: noBelief(),
      routeIndex: 0,
      investigating: null,
      challenged: false,
    })),
    traces: [],
    objectiveSpaceId: setup.objectiveSpaceId,
    extractionSpaceId: setup.extractionSpaceId,
    documentCopied: false,
    authorConfirmed: false,
    diversion: null,
    coverIntegrity: 100,
    alert: 0,
    alertLevel: 'normal',
    challenge: null,
    reports: [],
    claims: [],
    visitedSpaceIds: [setup.playerAt.spaceId],
    campaignPressure: NO_CAMPAIGN_PRESSURE,
    verification: null,
    metrics: {
      distance: 0,
      maxAlert: 0,
      challenges: 0,
      contradictions: 0,
      hatsuCasts: 0,
      tracesDiscovered: 0,
    },
    mission: {
      id: selection.definition.id,
      seed: selection.seed,
      variantId: selection.variant.id,
      duration: selection.definition.duration,
    },
    objectives: initialObjectives(selection.definition.objectives),
    missionProgress: setup.missionProgress,
    memories: { steward: emptyMemory(), guard: emptyMemory(), nenGuard: emptyMemory() },
    cover: setup.cover ?? {
      role: 'maintenance',
      superior: 'deck-operations',
      assignment: 'ventilation-inspection',
      allowedSpaces: [setup.playerAt.spaceId],
      evidence: ['work-order'],
      obligations: ['inspect-service-panel'],
    },
    security: securityPolicy('normal', setup.extractionSpaceId),
    factionKnowledge: emptyFactionKnowledge(),
    journal: [],
    hatsu: {
      id: 'little-eye',
      aura: 100,
      uses: 2,
      activeUntil: 0,
      forgedOrder: false,
      scouted: false,
      scout: null,
      forgerySurface: 'work-order',
      disguiseIdentity: 'maintenance',
      effect: null,
      targetWitnessId: null,
      targetSpaceId: null,
    },
  }
}

function defaultFaction(witnessId: WitnessId): InfiltrationFactionId {
  if (witnessId === 'steward') return 'royal-staff'
  if (witnessId === 'guard') return 'security'
  return 'hunter-association'
}

export function infiltrationReducer(
  state: InfiltrationState,
  action: InfiltrationAction,
): InfiltrationState {
  if (state.outcome !== 'playing' && action.type !== 'ARENA_ESCAPE_RESOLVED') return state
  const reduced = reduceAction(state, action)
  // A walk is sent every frame: journaling it buried the debrief under
  // thousands of steps and grew the save past what local storage holds.
  if (reduced === state || action.type === 'WALKED') return reduced
  return {
    ...reduced,
    journal: [
      ...reduced.journal,
      {
        id: `action:${reduced.journal.length}:${state.clock.toFixed(3)}`,
        at: state.clock,
        type: action.type,
        actor: 'player',
      },
    ],
  }
}

function reduceAction(state: InfiltrationState, action: InfiltrationAction): InfiltrationState {
  switch (action.type) {
    case 'WALKED':
      return trackMissionWalk(state, action)
    case 'ZETSU':
      return {
        ...state,
        player: { ...state.player, nen: state.player.nen === 'zetsu' ? 'ten' : 'zetsu' },
      }
    case 'CONVINCE_WITNESS':
      return convinceWitness(state, action.proof)
    case 'SUBMIT_INTELLIGENCE':
      return submitIntelligence(state, action.spaceId)
    case 'DIVERT':
      return divert(state)
    case 'ANSWER':
      return answerChallenge(state, answerId(action))
    case 'EXTRACT':
      return extract(state)
    case 'ARENA_ESCAPE_RESOLVED':
      return resolveArenaEscape(state, action.result)

    default:
      return reduceHatsu(state, action)
  }
}

type HatsuAction = Extract<
  InfiltrationAction,
  {
    type:
      | 'SELECT_HATSU'
      | 'CAST_HATSU'
      | 'CONFIGURE_HATSU'
      | 'TARGET_HATSU'
      | 'SCOUT_MOVE'
      | 'SCOUT_RECALL'
  }
>
function reduceHatsu(
  state: InfiltrationState,
  action: HatsuAction | { type: MissionObjectiveAction },
): InfiltrationState {
  switch (action.type) {
    case 'SELECT_HATSU':
      return selectHatsu(state, action.id)
    case 'CAST_HATSU':
      return useHatsu(state)
    case 'CONFIGURE_HATSU':
      return configureHatsu(state, action)
    case 'TARGET_HATSU':
      return {
        ...state,
        social: action.abilityId
          ? { ...state.social, borrowSelection: action.abilityId }
          : state.social,
        hatsu: {
          ...state.hatsu,
          targetWitnessId: action.witnessId ?? state.hatsu.targetWitnessId,
          targetSpaceId: action.spaceId ?? state.hatsu.targetSpaceId,
        },
      }

    case 'SCOUT_MOVE':
      return scoutMove(state, action)
    case 'SCOUT_RECALL':
      return recallLittleEye(state)
    default:
      return executeMissionAction(state, action.type)
  }
}

function scoutMove(
  state: InfiltrationState,
  action: Extract<InfiltrationAction, { type: 'SCOUT_MOVE' }>,
): InfiltrationState {
  const moved = moveLittleEye(state, {
    position: action.position,
    spaceId: action.spaceId,
    visibleToGuard: action.visibleToGuard,
  })
  return moved === state || !moved.hatsu.scout?.active
    ? moved
    : recordMissionEvidence(
        { ...moved, authorConfirmed: state.authorConfirmed },
        missionObjectiveForEvidence(state, { source: state.hatsu.id, spaceId: action.spaceId }),
      )
}

/** Resolves the last security cordon after an identified infiltrator enters Arena. */
export function resolveArenaEscape(
  state: InfiltrationState,
  result: ArenaHandoffResult,
): InfiltrationState {
  if (state.outcome !== 'identified') return state
  const escaped = result.outcome === 'won' && objectivesPermitExtraction(state.objectives)
  return {
    ...state,
    clock: state.clock + Math.max(0, result.elapsedSeconds),
    outcome: escaped ? 'escaped' : 'identified',
    objectives: escaped
      ? completeObjective(state.objectives, ['extract'], 'confirmed')
      : state.objectives,
    hatsu: {
      ...state.hatsu,
      aura: Math.min(100, Math.max(0, result.playerAura)),
    },
  }
}

function useHatsu(state: InfiltrationState): InfiltrationState {
  const cast = castHatsu(state)
  if (cast === state) return state
  const source = state.social?.borrowed?.abilityId ?? state.hatsu.id
  const evidence =
    ['dowsing-chain', 'body-and-soul'].includes(source) && cast.authorConfirmed
      ? missionObjectiveForEvidence(state, {
          source,
          spaceId: state.player.spaceId ?? undefined,
          witnessId: cast.hatsu.effect?.witnessId,
        })
      : null
  return recordMissionEvidence(
    {
      ...cast,
      authorConfirmed: state.authorConfirmed,
      metrics: { ...cast.metrics, hatsuCasts: cast.metrics.hatsuCasts + 1 },
    },
    evidence,
  )
}

function divert(state: InfiltrationState): InfiltrationState {
  if (!state.player.spaceId || state.diversion) return state
  return {
    ...state,
    diversion: { spaceId: state.player.spaceId, left: 18 },
    traces: [
      ...state.traces,
      createTrace({
        kind: 'diversion',
        spaceId: state.player.spaceId,
        position: state.player.position,
        at: state.clock,
        strength: 55,
        duration: 45,
      }),
    ],
  }
}

function extract(state: InfiltrationState): InfiltrationState {
  if (extractionStatus(state) !== 'available') return state
  return {
    ...state,
    objectives: completeObjective(state.objectives, ['extract'], 'confirmed'),
    outcome: 'escaped',
  }
}

export function addTrace(state: InfiltrationState, trace: Trace): InfiltrationState {
  return { ...state, traces: [...state.traces, trace] }
}

function answerId(action: Extract<InfiltrationAction, { type: 'ANSWER' }>) {
  return 'optionId' in action ? action.optionId : action.answer
}
