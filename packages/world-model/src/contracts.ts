export type ReconstructionSubjectType =
  | 'BODY'
  | 'CONSCIOUSNESS'
  | 'APPEARANCE'
  | 'CHARACTER'
  | 'OBJECT'
  | 'NEN_ENTITY'
  | 'AURA_ENTITY'
  | 'COHORT'
  | 'LOCATION'
  | 'EVENT'

export type ReconstructionPredicate =
  'location' | 'presence' | 'body-state' | 'consciousness-occupancy' | 'appearance' | 'identity'

export type ReconstructionPrecision = 'EXACT_ROOM' | 'ZONE' | 'TIER' | 'UNKNOWN'
export type ReconstructionCertainty = 'CONFIRMED' | 'PROBABLE' | 'LAST_KNOWN'

export type ReconstructionMethod =
  'explicit' | 'temporal-calculation' | 'last-known' | 'editorial-inference'

export interface ReconstructionSubject {
  type: ReconstructionSubjectType
  id: string
}

/**
 * A half-open narrative interval: the claim applies from `from` and stops just
 * before `until`. `until: null` means that no later canonical event has closed it.
 */
export interface ReconstructionInterval {
  from: { eventId: string; ordinal: number | null }
  until: { eventId: string; ordinal: number | null } | null
}

/**
 * One auditable assertion used to build a Reconstruction snapshot.
 *
 * `value` remains generic because location, identity and body state do not
 * share a useful scalar type. Callers narrow it through `predicate`; the
 * common envelope is what provenance, perspectives and validation consume.
 */
export interface ReconstructionClaim<Value = unknown> {
  id: string
  eventId: string
  subject: ReconstructionSubject
  predicate: ReconstructionPredicate
  value: Value
  interval: ReconstructionInterval
  precision: ReconstructionPrecision
  certainty: ReconstructionCertainty
  sourceIds: readonly string[]
  method: ReconstructionMethod
}

export type ReconstructionClaimDraft<Value = unknown> = Omit<
  ReconstructionClaim<Value>,
  'sourceIds'
> & {
  sourceIds?: readonly string[]
}

/**
 * Canonical constructor for claims. It performs only structural normalization;
 * cross-claim editorial rules belong to the REC2-D08 validator.
 */
export function defineReconstructionClaim<Value>(
  draft: ReconstructionClaimDraft<Value>,
): ReconstructionClaim<Value> {
  if (!draft.id.trim()) throw new Error('A reconstruction claim requires an id')
  if (!draft.eventId.trim()) throw new Error(`Claim ${draft.id} requires an eventId`)
  if (!draft.subject.id.trim()) throw new Error(`Claim ${draft.id} requires a subject id`)
  if (!draft.interval.from.eventId.trim()) {
    throw new Error(`Claim ${draft.id} requires an interval start event`)
  }

  return {
    ...draft,
    id: draft.id.trim(),
    eventId: draft.eventId.trim(),
    subject: { ...draft.subject, id: draft.subject.id.trim() },
    interval: {
      from: { ...draft.interval.from, eventId: draft.interval.from.eventId.trim() },
      until: draft.interval.until
        ? { ...draft.interval.until, eventId: draft.interval.until.eventId.trim() }
        : null,
    },
    sourceIds: [...new Set((draft.sourceIds ?? []).map((source) => source.trim()).filter(Boolean))],
  }
}

export function claimAppliesAt(claim: ReconstructionClaim, ordinal: number): boolean {
  const from = claim.interval.from.ordinal
  const until = claim.interval.until?.ordinal ?? null
  return (from === null || from <= ordinal) && (until === null || ordinal < until)
}

/** The event under study and the chapter the reader has reached are independent. */
export interface WorldContext {
  readonly targetEventId: string
  readonly revealedThroughChapter: number
}

export interface EvidenceNode {
  readonly id: string
  readonly sourceIds: readonly string[]
  readonly dependencyIds: readonly string[]
  readonly assumptions: readonly string[]
  readonly revealedAtChapter: number
}

export type PresenceKind = 'SIGHTING' | 'CONTINUOUS' | 'UNSPECIFIED'
export type InferenceCertainty =
  'CONFIRMED' | 'DEDUCED' | 'PROBABLE' | 'POSSIBLE' | 'UNKNOWN' | 'EXCLUDED'

export type InferenceMethod =
  | 'EXPLICIT'
  | 'PERSISTENCE'
  | 'INTERPOLATION'
  | 'TEMPORAL_CONSTRAINT'
  | 'SPATIAL_CONSTRAINT'
  | 'IDENTITY_RESOLUTION'
  | 'NEN_CONSTRAINT'
  | 'ELIMINATION'
  | 'EDITORIAL'
  | 'LAST_KNOWN'

export interface WorldAssertion<Value = unknown> extends EvidenceNode {
  readonly subject: ReconstructionSubject
  readonly predicate: ReconstructionPredicate
  readonly value: Value
  readonly precision: ReconstructionPrecision
  readonly certainty: InferenceCertainty
  readonly method: InferenceMethod
  readonly presenceKind: PresenceKind
  readonly scope:
    { kind: 'event'; eventId: string } | { kind: 'interval'; from: number; until: number }
}

const methods: Record<ReconstructionMethod, InferenceMethod> = {
  explicit: 'EXPLICIT',
  'temporal-calculation': 'TEMPORAL_CONSTRAINT',
  'last-known': 'LAST_KNOWN',
  'editorial-inference': 'EDITORIAL',
}

function claimScope(claim: ReconstructionClaim, continuous: boolean): WorldAssertion['scope'] {
  const from = claim.interval.from.ordinal
  const until = claim.interval.until?.ordinal
  if (continuous && from !== null && until != null && until > from) {
    return { kind: 'interval', from, until }
  }
  return { kind: 'event', eventId: claim.eventId }
}

/**
 * Import one already spoiler-filtered claim. The disclosure chapter must cover
 * all its evidence, including any attested end. A legacy handoff/open interval
 * alone never authorizes continuous presence. Even a declared continuous stay
 * needs two dated bounds before we use it beyond the observation itself.
 */
export function assertionFromClaim<Value>(
  claim: ReconstructionClaim<Value>,
  metadata: { revealedAtChapter: number; presenceKind?: PresenceKind },
): WorldAssertion<Value> {
  const { revealedAtChapter, presenceKind = 'UNSPECIFIED' } = metadata
  if (!Number.isSafeInteger(revealedAtChapter) || revealedAtChapter < 1) {
    throw new RangeError('Expected a positive disclosure chapter')
  }
  const normalized = defineReconstructionClaim(claim)
  const { id, subject, predicate, value, precision, sourceIds } = normalized
  const historical = claim.certainty === 'LAST_KNOWN' || claim.method === 'last-known'
  const continuous = !historical && presenceKind === 'CONTINUOUS'
  return {
    id,
    subject,
    predicate,
    value,
    precision,
    sourceIds,
    revealedAtChapter,
    presenceKind,
    dependencyIds: [],
    assumptions: [],
    certainty: historical
      ? 'UNKNOWN'
      : claim.certainty === 'CONFIRMED' && claim.method === 'explicit'
        ? 'CONFIRMED'
        : 'PROBABLE',
    method: historical ? 'LAST_KNOWN' : methods[claim.method],
    scope: claimScope(normalized, continuous),
  }
}

/** Historical hints are available for inspection but never answer a present-tense query. */
export function assertionAppliesAt(
  assertion: WorldAssertion,
  context: WorldContext,
  targetOrdinal: number | null,
): boolean {
  if (!(assertion.revealedAtChapter <= context.revealedThroughChapter)) return false
  if (assertion.method === 'LAST_KNOWN') return false
  const { scope } = assertion
  if (scope.kind === 'event') return scope.eventId === context.targetEventId
  return targetOrdinal !== null && scope.from <= targetOrdinal && targetOrdinal < scope.until
}
