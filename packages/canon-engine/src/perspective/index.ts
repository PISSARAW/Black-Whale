import {
  isActiveAt,
  type SubjectiveFact,
  type PerspectiveState,
  type PerspectiveRequest,
  type PerspectiveDifference,
  type Body,
} from '@black-whale/domain'
import type { PrismaClient } from '@black-whale/database'
import type { IIdentityEngine } from '../identity/index.js'
import type { IKnowledgeEngine, KnowledgeQuery } from '../knowledge/index.js'

// ──────────────────────────────────────────────
// Interface
// ──────────────────────────────────────────────

export interface IPerspectiveEngine {
  buildPerspective(request: PerspectiveRequest): Promise<PerspectiveState>

  comparePerspectives(
    leftRequest: PerspectiveRequest,
    rightRequest: PerspectiveRequest,
  ): Promise<PerspectiveDifference[]>
}

// ──────────────────────────────────────────────
// Implementation
// ──────────────────────────────────────────────

export class PerspectiveEngine implements IPerspectiveEngine {
  constructor(
    private readonly prisma: PrismaClient,
    private readonly identityEngine: IIdentityEngine,
    private readonly knowledgeEngine: IKnowledgeEngine,
  ) {}

  async buildPerspective(request: PerspectiveRequest): Promise<PerspectiveState> {
    const targetEvent = await this.prisma.narrativeEvent.findUnique({
      where: { id: request.eventId },
      include: { chapter: true },
    })

    if (!targetEvent) throw new Error(`Event ${request.eventId} not found`)

    // SPOILER FILTER:
    // If the targetEvent happens after the spoilerLimit, we must throw or clamp the event.
    // In this basic implementation, we just throw if the user is requesting an event past their spoiler limit.
    if (targetEvent.chapter.number > request.spoilerLimit) {
      throw new Error(
        `Spoiler limit exceeded: Event ${request.eventId} is from chapter ${targetEvent.chapter.number}, but limit is ${request.spoilerLimit}`,
      )
    }

    const revealedThroughChapter = Math.min(
      request.revealedThroughChapter ?? targetEvent.chapter.number,
      request.spoilerLimit,
    )

    // 1. Identify the Observer's location and identity
    const query: KnowledgeQuery = {
      observerId: request.observerCharacterId,
      eventId: request.eventId,
      revealedThroughChapter,
    }

    let currentBody: Body | null = null
    let currentConsciousnessId: string | undefined = undefined
    let currentBodyOwnerCharacterId: string | undefined = undefined
    let apparentCharacterId: string | undefined = undefined
    let isDissonant = false

    try {
      const consciousness = await this.prisma.consciousness.findUnique({
        where: { originCharacterId: request.observerCharacterId },
      })
      if (consciousness) {
        currentBody = await this.identityEngine.findBodyOf(consciousness.id, request.eventId)
        currentConsciousnessId = consciousness.id
      }

      // Legacy and partially seeded datasets may contain original bodies without
      // Consciousness/BodyOccupancy rows. The observer still inhabits their own
      // original body in that case.
      if (!currentBody) {
        const originalBody = await this.prisma.body.findUnique({
          where: { originalCharacterId: request.observerCharacterId },
        })
        if (originalBody) {
          currentBody = {
            id: originalBody.id,
            originalCharacterId: originalBody.originalCharacterId ?? undefined,
            label: originalBody.label,
            bodyType: originalBody.bodyType as Body['bodyType'],
            firstVisibleEventId: originalBody.firstVisibleEventId,
          }
        }
      }

      if (currentBody) {
        currentBodyOwnerCharacterId = currentBody.originalCharacterId
        const resolvedIdentity = await this.identityEngine.resolveIdentity(
          currentBody.id,
          request.eventId,
        )
        currentConsciousnessId = resolvedIdentity.consciousness?.id ?? currentConsciousnessId
        apparentCharacterId = resolvedIdentity.perceivedAs ?? currentBody.originalCharacterId
        isDissonant = resolvedIdentity.isDissonant
      }
    } catch (e) {
      // Perspective construction must remain usable for incomplete legacy data.
    }

    const [trueFacts, knowledge, beliefs] = await Promise.all([
      this.knowledgeEngine.getTrueFacts(request.eventId, undefined, revealedThroughChapter),
      this.knowledgeEngine.getKnowledgeOf(query),
      this.knowledgeEngine.getBeliefsOf(query),
    ])

    const beliefsBySubject = new Map<string, SubjectiveFact>()
    const factsBySubject = new Map<string, typeof trueFacts>()
    for (const fact of trueFacts) {
      if (fact.truthStatus !== 'CONFIRMED') continue
      const key = assertionKey(fact)
      const matching = factsBySubject.get(key)
      if (matching) matching.push(fact)
      else factsBySubject.set(key, [fact])
    }
    for (const belief of beliefs) {
      const key = assertionKey(belief)
      if (beliefsBySubject.has(key)) continue
      const facts = factsBySubject.get(key) ?? []
      const assessment = facts.some((fact) => sameValue(fact.value, belief.believedValue))
        ? 'corroborated'
        : facts.length > 0
          ? 'contradicted'
          : 'unverified'
      beliefsBySubject.set(key, {
        kind: 'belief',
        id: belief.id,
        subjectType: belief.subjectType,
        subjectId: belief.subjectId,
        predicate: belief.predicate,
        value: belief.believedValue,
        assessment,
        truthStatus: assessment === 'contradicted' ? 'CONTESTED' : undefined,
        sourceEventId: belief.sourceEventId,
        fromEventId: belief.fromEventId,
      })
    }

    const knowledgeByFact = new Map(knowledge.map((state) => [state.factId, state]))
    const subjectiveFacts: SubjectiveFact[] = [...beliefsBySubject.values()]
    for (const fact of trueFacts) {
      if (beliefsBySubject.has(assertionKey(fact))) continue
      const state = knowledgeByFact.get(fact.id)
      if (state?.epistemicState !== 'KNOWN' && state?.epistemicState !== 'BELIEVED') continue
      subjectiveFacts.push({
        ...fact,
        kind: 'editorial',
        epistemicState: state.epistemicState,
        acquisitionEventId: state.acquisitionEventId,
      })
    }

    // Direct perception is spatial, not epistemic: an observer sees bodies in
    // the same active location even when no Fact/KnowledgeState rows are seeded.
    const allBodyPresences = await this.prisma.presence.findMany({
      where: { entityType: 'BODY' },
      include: {
        fromEvent: { include: { chapter: true } },
        untilEvent: { include: { chapter: true } },
      },
    })
    const activeBodyPresences = allBodyPresences.filter((presence) =>
      isActiveAt(presence, targetEvent, revealedThroughChapter),
    )
    const observerPresence = currentBody
      ? activeBodyPresences.find((presence) => presence.entityId === currentBody?.id)
      : undefined
    const visibleBodies = observerPresence?.locationId
      ? activeBodyPresences
          .filter((presence) => presence.locationId === observerPresence.locationId)
          .map((presence) => presence.entityId)
      : currentBody
        ? [currentBody.id]
        : []

    const explicitlyKnownCharacterIds = subjectiveFacts
      .filter(
        (fact) =>
          fact.subjectType === 'CHARACTER' &&
          fact.kind === 'editorial' &&
          fact.epistemicState === 'KNOWN',
      )
      .map((fact) => fact.subjectId)
    const knownCharacters = [
      ...new Set([request.observerCharacterId, ...explicitlyKnownCharacterIds]),
    ]

    return {
      observer: {
        characterId: request.observerCharacterId,
        consciousnessId: currentConsciousnessId ?? '',
        currentBodyId: currentBody?.id ?? '',
        currentBodyOwnerCharacterId,
        apparentCharacterId,
        isDissonant,
      },
      visibleBodies,
      knownCharacters,
      knownLocations: observerPresence?.locationId ? [observerPresence.locationId] : [],
      knownEvents: [],
      knownFacts: subjectiveFacts,
      beliefs: beliefs,
      unknownElements: [],
      currentBodyId: currentBody?.id,
      currentConsciousnessId,
    }
  }

  async comparePerspectives(
    leftRequest: PerspectiveRequest,
    rightRequest: PerspectiveRequest,
  ): Promise<PerspectiveDifference[]> {
    if (leftRequest.eventId !== rightRequest.eventId) {
      throw new Error('Cannot compare perspectives at different events')
    }

    const leftState = await this.buildPerspective(leftRequest)
    const rightState = await this.buildPerspective(rightRequest)

    return comparePerspectiveFacts(leftState.knownFacts, rightState.knownFacts)
  }
}

type ComparableFact = Pick<SubjectiveFact, 'subjectId' | 'subjectType' | 'predicate' | 'value'> &
  Partial<Pick<SubjectiveFact, 'assessment'>>

function assertionKey({ subjectType, subjectId, predicate }: Omit<ComparableFact, 'value'>) {
  return JSON.stringify([subjectType, subjectId, predicate])
}

function sameValue(left: unknown, right: unknown): boolean {
  if (left === right) return true
  if (Array.isArray(left) || Array.isArray(right)) {
    return (
      Array.isArray(left) &&
      Array.isArray(right) &&
      left.length === right.length &&
      left.every((value, index) => sameValue(value, right[index]))
    )
  }
  if (!left || !right || typeof left !== 'object' || typeof right !== 'object') return false
  const rightFields = right as Record<string, unknown>
  const fields = Object.entries(left)
  return (
    fields.length === Object.keys(right).length &&
    fields.every(
      ([key, value]) =>
        Object.prototype.hasOwnProperty.call(right, key) && sameValue(value, rightFields[key]),
    )
  )
}

export function comparePerspectiveFacts(
  left: readonly ComparableFact[],
  right: readonly ComparableFact[],
): PerspectiveDifference[] {
  const leftByKey = new Map(left.map((fact) => [assertionKey(fact), fact]))
  const rightByKey = new Map(right.map((fact) => [assertionKey(fact), fact]))
  const keys = new Set([...leftByKey.keys(), ...rightByKey.keys()])
  const differences: PerspectiveDifference[] = []

  for (const key of keys) {
    const leftFact = leftByKey.get(key)
    const rightFact = rightByKey.get(key)
    const fact = leftFact ?? rightFact!
    if (
      leftFact &&
      rightFact &&
      sameValue(leftFact.value, rightFact.value) &&
      leftFact.assessment === rightFact.assessment
    )
      continue

    differences.push({
      subjectId: fact.subjectId,
      subjectType: fact.subjectType,
      predicate: fact.predicate,
      dimension: 'BELIEF',
      leftValue: leftFact ? leftFact.value : null,
      rightValue: rightFact ? rightFact.value : null,
      differenceType: !leftFact
        ? 'RIGHT_ONLY'
        : !rightFact
          ? 'LEFT_ONLY'
          : sameValue(leftFact.value, rightFact.value)
            ? 'CONFIDENCE_GAP'
            : 'CONTRADICTION',
    })
  }
  return differences
}
