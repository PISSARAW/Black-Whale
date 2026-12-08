import type { Belief, Fact } from './knowledge.js'

export interface PerspectiveRequest {
  observerCharacterId: string
  eventId: string
  spoilerLimit: number
  /** Latest chapter whose evidence may inform the selected moment. */
  revealedThroughChapter?: number
}

export interface KnownPosition {
  locationId?: string
  knowledgeType: 'CURRENT_CONFIRMED' | 'CURRENT_BELIEVED' | 'LAST_KNOWN' | 'UNKNOWN'
  knownAtEventId?: string
  confidence?: number
}

export interface PerspectiveDifference {
  subjectId: string
  subjectType: string
  predicate?: string
  dimension:
    | 'EXISTENCE'
    | 'IDENTITY'
    | 'POSITION'
    | 'BIOLOGICAL_STATE'
    | 'ABILITY'
    | 'AFFILIATION'
    | 'EVENT'
    | 'BELIEF'
  leftValue: unknown
  rightValue: unknown
  differenceType: 'LEFT_ONLY' | 'RIGHT_ONLY' | 'CONTRADICTION' | 'CONFIDENCE_GAP' | 'SAME'
}

export interface PerspectiveObserver {
  characterId: string
  consciousnessId: string
  currentBodyId: string
  currentBodyOwnerCharacterId?: string
  apparentCharacterId?: string
  isDissonant?: boolean
}

export type BeliefAssessment = 'corroborated' | 'contradicted' | 'unverified'

/** An assertion with the provenance of the record that supplies its value. */
export type SubjectiveFact =
  | (Fact & {
      kind: 'editorial'
      epistemicState: 'KNOWN' | 'BELIEVED'
      acquisitionEventId: string
      assessment?: never
    })
  | (Pick<Fact, 'id' | 'subjectId' | 'predicate' | 'value'> & {
      kind: 'belief'
      subjectType: string
      sourceEventId: string
      fromEventId: string
      assessment: BeliefAssessment
      truthStatus?: 'CONTESTED'
    })

export interface PerspectiveState {
  observer: PerspectiveObserver
  /** Body ids the observer can currently see. */
  visibleBodies: string[]
  /** Character ids the observer knows to exist. */
  knownCharacters: string[]
  /** Location ids the observer knows about. */
  knownLocations: string[]
  /** Event ids the observer has witnessed or been told about. */
  knownEvents: string[]
  knownFacts: SubjectiveFact[]
  beliefs: Belief[]
  /** Ids of things the observer knows they do not know. */
  unknownElements: string[]
  currentBodyId?: string
  currentConsciousnessId?: string
}
