import type { WitnessId } from '../state'
import type { HuntTerrainId } from '../../hunt/arena'
import type { InfiltrationFactionId } from '../factions'
import type { Vec2 } from '@black-whale/scene-kit/tour/types'

export type MissionId =
  | 'missing-report'
  | 'courier'
  | 'listening-device'
  | 'compromised-shift'
  | 'impossible-witness'
  | 'three-princes'
export type ObjectiveState = 'unknown' | 'believed' | 'confirmed' | 'invalidated'
export type ObjectiveKind =
  'copy' | 'identify' | 'trust' | 'follow' | 'plant' | 'escort' | 'duty' | 'extract'

export interface ObjectiveDefinition {
  id: string
  kind: ObjectiveKind
  required: boolean
  secret?: boolean
}

export interface MissionObjective extends ObjectiveDefinition {
  state: ObjectiveState
}

export interface MissionEvidence {
  objectiveId: string
  source: string
  accepted?: boolean
  spaceId: string
  witnessId?: WitnessId
}

export interface MissionProgress {
  objectiveSpaces?: Record<string, string[]>
  placementPoints?: Record<string, Vec2>
  observedCourierSpaces?: string[]
  courierPauseUntil?: number
  placedSourceSpaces?: string[]
  listeningSite?: 'screened' | 'exposed'
  recruitedWitnessId?: WitnessId
  escortingWitnessId?: WitnessId
  escortTrail?: { position: Vec2; spaceId: string }[]
  evidence?: MissionEvidence[]
  revealedObjectiveIds?: string[]
}

export interface WitnessDefinition {
  id: WitnessId
  spaceIndex: number
  social: boolean
  usesEn: boolean
  sight: number
  faction: InfiltrationFactionId
}

export interface MissionVariant {
  id: string
  routeOffset: number
  objectiveIndex: number
  decoyIndex?: number
  authority: 'maintenance' | 'security' | 'service'
  witnessStarts?: readonly [number, number, number]
}

export interface MissionDefinition {
  id: MissionId
  terrain: HuntTerrainId
  duration: number
  objectives: ObjectiveDefinition[]
  witnesses: WitnessDefinition[]
  variants: MissionVariant[]
  teaching: ('movement' | 'vision' | 'sound' | 'social' | 'nen' | 'traces' | 'hatsu')[]
}

export interface MissionSelection {
  definition: MissionDefinition
  variant: MissionVariant
  seed: number
}
