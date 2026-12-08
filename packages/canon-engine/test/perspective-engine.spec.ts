import { describe, expect, it } from 'vitest'
import { comparePerspectiveFacts, KnowledgeEngine, PerspectiveEngine } from '../src/index.js'

const EVENT = { id: 'event-3', sequence: 3, ordinal: 30, chapter: { number: 405 } }
const EARLIER = { id: 'event-1', sequence: 1, ordinal: 10, chapter: { number: 401 } }

const KURAPIKA_BODY = {
  id: 'body-kurapika',
  originalCharacterId: 'kurapika',
  label: 'Kurapika',
  bodyType: 'HUMAN',
  firstVisibleEventId: 'event-1',
}

function presence(entityId: string, locationId: string | null, untilEvent: unknown = null) {
  return { entityId, entityType: 'BODY', locationId, fromEvent: EARLIER, untilEvent }
}

function fact(id: string, overrides: Record<string, unknown> = {}) {
  return {
    id,
    subjectType: 'CHARACTER',
    subjectId: 'tserriednich',
    predicate: 'location',
    value: 'tier-1',
    truthStatus: 'CONFIRMED',
    firstVisibleEventId: 'event-1',
    validFromEventId: 'event-1',
    fromEvent: EARLIER,
    firstVisibleEvent: EARLIER,
    untilEvent: null,
    ...overrides,
  }
}

function belief(overrides: Record<string, unknown> = {}) {
  return {
    id: 'b1',
    observerCharacterId: 'kurapika',
    subjectType: 'CHARACTER',
    subjectId: 'tserriednich',
    predicate: 'location',
    believedValue: 'tier-1',
    fromEventId: EARLIER.id,
    sourceEventId: EARLIER.id,
    confidence: 0.6,
    fromEvent: EARLIER,
    sourceEvent: EARLIER,
    untilEvent: null,
    ...overrides,
  }
}

function build(
  options: {
    event?: typeof EVENT | null
    presences?: unknown[]
    trueFacts?: unknown[]
    knowledge?: unknown[]
    beliefs?: unknown[]
    body?: unknown
    useKnowledgeEngine?: boolean
  } = {},
) {
  const prisma = {
    narrativeEvent: {
      findUnique: async () => (options.event === undefined ? EVENT : options.event),
    },
    consciousness: { findUnique: async () => null },
    body: { findUnique: async () => (options.body === undefined ? KURAPIKA_BODY : options.body) },
    presence: { findMany: async () => options.presences ?? [] },
    fact: { findMany: async () => options.trueFacts ?? [] },
    belief: { findMany: async () => options.beliefs ?? [] },
    knowledgeState: { findMany: async () => options.knowledge ?? [] },
  } as never

  const identityEngine = {
    resolveIdentity: async () => ({
      body: KURAPIKA_BODY,
      consciousness: null,
      perceivedAs: 'kurapika',
      isDissonant: false,
    }),
    findBodyOf: async () => null,
    track: async () => {
      throw new Error('not used')
    },
  } as never

  const knowledgeEngine = {
    getTrueFacts: async () => options.trueFacts ?? [],
    getKnowledgeOf: async () => options.knowledge ?? [],
    getBeliefsOf: async () => options.beliefs ?? [],
  } as never

  return new PerspectiveEngine(
    prisma,
    identityEngine,
    options.useKnowledgeEngine ? new KnowledgeEngine(prisma) : knowledgeEngine,
  )
}

const request = {
  observerCharacterId: 'kurapika',
  eventId: 'event-3',
  spoilerLimit: Number.POSITIVE_INFINITY,
}

describe('PerspectiveEngine spoiler handling', () => {
  it('refuses to build a perspective past the reader’s limit', async () => {
    await expect(build().buildPerspective({ ...request, spoilerLimit: 402 })).rejects.toThrow(
      /Spoiler limit exceeded/,
    )
  })

  it('builds it when the event is within the limit', async () => {
    const state = await build().buildPerspective({ ...request, spoilerLimit: 405 })
    expect(state.observer.characterId).toBe('kurapika')
  })

  it('refuses an unknown event', async () => {
    await expect(build({ event: null }).buildPerspective(request)).rejects.toThrow(
      /Event event-3 not found/,
    )
  })
})

describe('PerspectiveEngine subjective facts', () => {
  it('hides a true fact the observer does not know', async () => {
    const state = await build({ trueFacts: [fact('f1')] }).buildPerspective(request)
    expect(state.knownFacts).toEqual([])
  })

  it('keeps a fact the observer knows', async () => {
    const state = await build({
      trueFacts: [fact('f1')],
      knowledge: [{ factId: 'f1', epistemicState: 'KNOWN' }],
    }).buildPerspective(request)

    expect(state.knownFacts).toHaveLength(1)
  })

  it('keeps a fact the observer merely believes', async () => {
    const state = await build({
      trueFacts: [fact('f1')],
      knowledge: [{ factId: 'f1', epistemicState: 'BELIEVED' }],
    }).buildPerspective(request)

    expect(state.knownFacts).toHaveLength(1)
  })

  it('hides a fact the observer has rejected', async () => {
    const state = await build({
      trueFacts: [fact('f1')],
      knowledge: [{ factId: 'f1', epistemicState: 'REJECTED' }],
    }).buildPerspective(request)

    expect(state.knownFacts).toEqual([])
  })

  it('replaces a fact with a contradicting belief and marks it contested', async () => {
    // The heart of the perspective model: what Kurapika thinks is true, even
    // when the world says otherwise.
    const state = await build({
      trueFacts: [fact('f1', { value: 'tier-4' })],
      beliefs: [belief()],
    }).buildPerspective(request)

    expect(state.knownFacts[0]).toMatchObject({
      kind: 'belief',
      value: 'tier-1',
      truthStatus: 'CONTESTED',
      assessment: 'contradicted',
      id: 'b1',
      sourceEventId: EARLIER.id,
    })
    expect(state.knownFacts[0]).not.toHaveProperty('firstVisibleEventId')
  })

  it('lets the belief win even over a fact the observer also knows', async () => {
    const state = await build({
      trueFacts: [fact('f1', { value: 'tier-4' })],
      knowledge: [{ factId: 'f1', epistemicState: 'KNOWN' }],
      beliefs: [belief()],
    }).buildPerspective(request)

    expect(state.knownFacts[0]).toMatchObject({ truthStatus: 'CONTESTED' })
  })

  it('keeps beliefs with no public fact comparable without granting knowledge of the subject', async () => {
    const state = await build({
      trueFacts: [fact('f1')],
      beliefs: [belief({ predicate: 'is-alive', believedValue: false })],
    }).buildPerspective(request)

    expect(state.knownFacts[0]).toMatchObject({ kind: 'belief', assessment: 'unverified' })
    expect(state.knownCharacters).toEqual(['kurapika'])
    expect(comparePerspectiveFacts(state.knownFacts, [])).toMatchObject([
      { predicate: 'is-alive', leftValue: false, differenceType: 'LEFT_ONLY' },
    ])
  })

  it('corroborates equivalent values and ignores a different subject type', async () => {
    const state = await build({
      trueFacts: [
        fact('f1', { value: { tier: 1, rooms: ['1014'] } }),
        fact('f2', { subjectType: 'BODY', value: 'tier-4' }),
      ],
      beliefs: [belief({ believedValue: { rooms: ['1014'], tier: 1 } })],
    }).buildPerspective(request)

    expect(state.knownFacts[0]).toMatchObject({
      id: 'b1',
      kind: 'belief',
      assessment: 'corroborated',
      sourceEventId: EARLIER.id,
    })
    expect(state.knownFacts[0]?.truthStatus).toBeUndefined()
    const result = comparePerspectiveFacts(state.knownFacts, [
      { subjectType: 'BODY', subjectId: 'tserriednich', predicate: 'location', value: 'tier-4' },
    ])
    expect(result.map(({ differenceType }) => differenceType)).toEqual(['LEFT_ONLY', 'RIGHT_ONLY'])
  })

  it('uses the reader horizon before judging a belief, and never copies a late fact’s identity', async () => {
    const late = { id: 'late-evidence', chapter: { number: 412 }, sequence: 1, ordinal: 20 }
    const engine = build({
      useKnowledgeEngine: true,
      trueFacts: [
        fact('late-fact', {
          value: 'tier-4',
          firstVisibleEvent: late,
          firstVisibleEventId: late.id,
        }),
      ],
      beliefs: [belief()],
    })

    const low = await engine.buildPerspective({
      ...request,
      spoilerLimit: 405,
      revealedThroughChapter: 412,
    })
    const high = await engine.buildPerspective({ ...request, revealedThroughChapter: 412 })
    expect(low.knownFacts[0]).toMatchObject({ assessment: 'unverified' })
    expect(JSON.stringify(low)).not.toMatch(/late-evidence|late-fact|tier-4/)
    expect(high.knownFacts[0]).toMatchObject({ assessment: 'contradicted', id: 'b1' })
    expect(high.knownFacts[0]).not.toHaveProperty('firstVisibleEventId')
    expect(comparePerspectiveFacts(low.knownFacts, high.knownFacts)).toMatchObject([
      { differenceType: 'CONFIDENCE_GAP', leftValue: 'tier-1', rightValue: 'tier-1' },
    ])
  })

  it('always counts the observer among the characters they know', async () => {
    const state = await build().buildPerspective(request)
    expect(state.knownCharacters).toEqual(['kurapika'])
  })
})

describe('PerspectiveEngine direct perception', () => {
  it('sees the bodies sharing its location', async () => {
    const state = await build({
      presences: [
        presence('body-kurapika', 'room-1014'),
        presence('body-oito', 'room-1014'),
        presence('body-hisoka', 'tier-4'),
      ],
    }).buildPerspective(request)

    expect(state.visibleBodies).toEqual(['body-kurapika', 'body-oito'])
    expect(state.knownLocations).toEqual(['room-1014'])
  })

  it('stops seeing a body that has left the room', async () => {
    const state = await build({
      presences: [
        presence('body-kurapika', 'room-1014'),
        presence('body-oito', 'room-1014', EVENT),
      ],
    }).buildPerspective(request)

    expect(state.visibleBodies).toEqual(['body-kurapika'])
  })

  it('sees only itself when it has no recorded position', async () => {
    const state = await build({ presences: [presence('body-oito', 'room-1014')] }).buildPerspective(
      request,
    )

    expect(state.visibleBodies).toEqual(['body-kurapika'])
    expect(state.knownLocations).toEqual([])
  })

  it('sees nothing when the observer has no body at all', async () => {
    const state = await build({ body: null }).buildPerspective(request)

    expect(state.visibleBodies).toEqual([])
    expect(state.observer.currentBodyId).toBe('')
  })
})
