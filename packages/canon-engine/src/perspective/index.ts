import {
  isActiveAt,
  type OrderedEvent,
  type PerspectiveState,
  type PerspectiveRequest,
  type PerspectiveDifference,
  type Body,
} from '@black-whale/domain'
import type { PrismaClient } from '@black-whale/database'
import type { IIdentityEngine } from '../identity/index.js'
import type { IKnowledgeEngine, KnowledgeQuery } from '../knowledge/index.js'

import { domainBody } from '../identity/mapping.js'
import { comparePerspectiveFacts, knownFacts } from './facts.js'
export { comparePerspectiveFacts } from './facts.js'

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
    private readonly prisma: Pick<
      PrismaClient,
      'narrativeEvent' | 'consciousness' | 'body' | 'presence'
    >,
    private readonly identityEngine: IIdentityEngine,
    private readonly knowledgeEngine: IKnowledgeEngine,
  ) {}

  private async resolveObserver(request: PerspectiveRequest) {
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

        if (originalBody) currentBody = domainBody(originalBody)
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
    } catch {
      // Perspective construction must remain usable for incomplete legacy data.
    }

    return {
      currentBody,
      currentConsciousnessId,
      currentBodyOwnerCharacterId,
      apparentCharacterId,
      isDissonant,
    }
  }

  private async surroundings(
    currentBody: Body | null,
    targetEvent: OrderedEvent,
    revealedThroughChapter: number,
  ) {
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

    return {
      visibleBodies,
      knownLocations: observerPresence?.locationId ? [observerPresence.locationId] : [],
    }
  }

  async buildPerspective(request: PerspectiveRequest): Promise<PerspectiveState> {
    const targetEvent = await this.prisma.narrativeEvent.findUnique({
      where: { id: request.eventId },
      include: { chapter: true },
    })

    if (!targetEvent) throw new Error(`Event ${request.eventId} not found`)

    if (targetEvent.chapter.number > request.spoilerLimit) {
      throw new Error(
        `Spoiler limit exceeded: Event ${request.eventId} is from chapter ${targetEvent.chapter.number}, but limit is ${request.spoilerLimit}`,
      )
    }

    const revealedThroughChapter = Math.min(
      request.revealedThroughChapter ?? targetEvent.chapter.number,
      request.spoilerLimit,
    )

    const query: KnowledgeQuery = {
      observerId: request.observerCharacterId,
      eventId: request.eventId,
      revealedThroughChapter,
    }

    const {
      currentBody,
      currentConsciousnessId,
      currentBodyOwnerCharacterId,
      apparentCharacterId,
      isDissonant,
    } = await this.resolveObserver(request)
    const [trueFacts, knowledge, beliefs] = await Promise.all([
      this.knowledgeEngine.getTrueFacts(request.eventId, undefined, revealedThroughChapter),
      this.knowledgeEngine.getKnowledgeOf(query),
      this.knowledgeEngine.getBeliefsOf(query),
    ])

    const subjectiveFacts = knownFacts(trueFacts, knowledge, beliefs)
    const { visibleBodies, knownLocations } = await this.surroundings(
      currentBody,
      targetEvent,
      revealedThroughChapter,
    )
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

      knownLocations,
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
