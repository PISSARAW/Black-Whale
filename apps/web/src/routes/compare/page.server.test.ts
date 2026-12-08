import { beforeEach, describe, expect, it, vi } from 'vitest'
import { load } from './+page.server'
import type { PageServerLoad } from './$types'

const mocks = vi.hoisted(() => ({
  characters: vi.fn(),
  events: vi.fn(),
  sources: vi.fn(),
  locations: vi.fn(),
  facts: vi.fn(),
  world: vi.fn(),
  perspective: vi.fn(),
  characterWhere: vi.fn(async (cap?: number) =>
    cap === undefined ? {} : { firstVisibleEvent: { chapter: { number: { lte: cap } } } },
  ),
}))

vi.mock('$lib/config/features', () => ({ PUBLIC_FEATURES: { compare: true } }))
vi.mock('$lib/server/character-visibility', () => ({ publicCharacterWhere: mocks.characterWhere }))
vi.mock('$lib/server/db', () => ({
  prisma: {
    character: { findMany: mocks.characters },
    narrativeEvent: { findMany: mocks.events },
    location: { findMany: mocks.locations },
    fact: { findMany: mocks.facts },
    source: { findMany: mocks.sources },
  },
}))
vi.mock('$lib/server/timeline', () => ({ timeline: { getWorldState: mocks.world } }))
vi.mock('$lib/server/perspectives', () => ({
  perspectiveEngine: { buildPerspective: mocks.perspective },
}))

const target = { id: 'target', title: 'Scene', ordinal: 20, sequence: 1, chapter: { number: 415 } }
const start = {
  id: 'start',
  ordinal: 10,
  sequence: 1,
  chapter: { number: 413 },
  sourceId: 'published-scene',
  title: 'Reported encounter',
}
const reveal = { id: 'reveal', ordinal: 35, sequence: 1, chapter: { number: 417 } }
const historicalEnd = { id: 'historical-end', ordinal: 15, sequence: 1, chapter: { number: 420 } }
const lateEnd = {
  id: 'hidden-end-id',
  ordinal: 30,
  sequence: 1,
  chapter: { number: 421 },
  title: 'Hidden end title',
}
const room = {
  id: 'room',
  slug: 'room',
  name: 'Room',
  type: 'ROOM',
  parentLocationId: 'secret-room',
}
const secretRoom = { id: 'secret-room', slug: 'hidden-slug', name: 'Hidden room', type: 'ROOM' }
const left = { id: 'left', canonicalName: 'Left' }
const right = { id: 'right', canonicalName: 'Right' }
const hidden = { id: 'secret-character', canonicalName: 'Hidden character' }

function fact(predicate: string, relations: Record<string, unknown> = {}) {
  return {
    subjectType: 'CHARACTER',
    subjectId: left.id,
    predicate,
    value: predicate,
    firstVisibleEvent: start,
    fromEvent: start,
    untilEvent: lateEnd,
    validUntilEventId: lateEnd.id,
    ...relations,
  }
}

async function comparison(chapter?: string, query = 'eventId=target&canonical=1', locale = 'en') {
  return load({
    cookies: { get: (name: string) => (name === 'userSpoilerLimit' ? chapter : undefined) },
    url: new URL(`https://example.test${locale === 'fr' ? '/fr' : ''}/compare?${query}`),
  } as Parameters<PageServerLoad>[0])
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.characters.mockImplementation(({ where }) => {
    const cap = where.firstVisibleEvent?.chapter.number.lte
    if (cap === 0) return []
    return cap !== undefined && cap < 417 ? [left, right] : [left, right, hidden]
  })
  mocks.events.mockImplementation(({ where }) => {
    const cap = where.chapter?.number.lte
    if (where.id) {
      return [start, lateEnd].filter(
        (event) => where.id.in.includes(event.id) && event.chapter.number <= cap,
      )
    }
    if (cap === 0) return []
    return cap !== undefined && cap < 417
      ? [target]
      : [target, { ...reveal, title: 'Allowed later event' }]
  })
  mocks.sources.mockImplementation(({ where }) =>
    [
      { id: 'known-panel', chapterNumber: 413, page: 8, description: 'Edition A' },
      { id: 'second-witness', chapterNumber: 413, page: 9, description: 'Edition B' },
      { id: 'hidden-panel', chapterNumber: 421, page: 12 },
    ].filter(
      (source) =>
        where.id.in.includes(source.id) && source.chapterNumber <= where.chapterNumber.lte,
    ),
  )
  mocks.locations.mockImplementation(({ where }) =>
    where.firstVisibleEvent.chapter.number.lte < 417 ? [room] : [room, secretRoom],
  )
  // Exercise the runtime predicates even if a DB stub returns a superset.
  mocks.facts.mockResolvedValue([
    fact('visible'),
    fact('late-reveal', { firstVisibleEvent: reveal }),
    fact('already-ended', { untilEvent: historicalEnd }),
    fact('future-start', { fromEvent: reveal }),
    fact('hidden-subject', { subjectId: hidden.id }),
  ])
  mocks.world.mockResolvedValue({
    characters: [left, right, hidden],
    bodies: [
      { id: 'body', originalCharacterId: left.id, label: 'Body' },
      { id: 'secret-body', originalCharacterId: hidden.id, label: 'Hidden body' },
    ],
    presences: [
      {
        entityId: 'body',
        locationId: secretRoom.id,
        certainty: 'CONFIRMED',
        untilEventId: lateEnd.id,
        untilEvent: lateEnd,
      },
      { entityId: 'secret-body', locationId: room.id, certainty: 'CONFIRMED' },
    ],
    appearances: [],
    consciousnesses: [],
  })
  mocks.perspective.mockImplementation(({ observerCharacterId }) => ({
    observer: { characterId: observerCharacterId, currentBodyId: 'secret-body' },
    knownFacts:
      observerCharacterId === left.id
        ? [
            {
              ...fact('left knowledge'),
              id: 'editorial-fact',
              kind: 'editorial',
              epistemicState: 'KNOWN',
              acquisitionEventId: start.id,
              sourceIds: ['known-panel', 'second-witness', 'hidden-panel'],
              validUntilEventId: lateEnd.id,
              truthStatus: 'CONFIRMED',
            },
            {
              ...fact('observer-belief'),
              id: 'observer-belief-id',
              kind: 'belief',
              assessment: 'unverified',
              sourceEventId: start.id,
              fromEventId: lateEnd.id,
            },
            { ...fact('hidden-subjective', { subjectId: hidden.id }), truthStatus: 'CONFIRMED' },
          ]
        : [],
    beliefs: [],
  }))
})

describe('/compare spoiler projection', () => {
  it('distinguishes a ceiling of zero and validates query selections before reading any state', async () => {
    const data = await comparison('0', 'eventId=reveal&left=secret-character&canonical=1')

    expect(data).toMatchObject({
      spoilerLimit: 0,
      selectedEventId: '',
      selectedLeft: '',
      characters: [],
      events: [],
      worldState: null,
      canonicalTruth: { facts: [], positions: {} },
    })
    expect(mocks.characterWhere).toHaveBeenCalledWith(0)
    expect(mocks.events).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { occursOnBlackWhale: true, chapter: { number: { lte: 0 } } },
      }),
    )
    expect(mocks.world).not.toHaveBeenCalled()
    expect(mocks.perspective).not.toHaveBeenCalled()
  })

  it('shares a low projection horizon and keeps hidden subjects and references off the wire', async () => {
    const data = await comparison('415')

    expect(data.canonicalTruth.facts.map(({ predicate }) => predicate)).toEqual([
      'visible',
      'already-ended',
    ])
    expect(data.canonicalTruth.positions).toEqual({
      left: { locationId: null, certainty: 'CONFIRMED' },
    })
    expect(data.comparison.map(({ leftValue }) => leftValue)).toEqual([
      'left knowledge',
      'observer-belief',
    ])
    expect(data.worldState?.locations[0]?.parentLocationId).toBeNull()
    expect(mocks.facts).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          fromEvent: { chapter: { number: { lte: 415 } } },
          firstVisibleEvent: { chapter: { number: { lte: 415 } } },
        },
      }),
    )
    expect(mocks.world).toHaveBeenCalledWith({ eventId: target.id, revealedThroughChapter: 415 })
    expect(mocks.perspective).toHaveBeenCalledWith({
      eventId: target.id,
      observerCharacterId: left.id,
      spoilerLimit: 415,
      revealedThroughChapter: 415,
    })
    expect(JSON.stringify(data)).not.toMatch(
      /hidden-end-id|Hidden end title|secret-character|secret-body|secret-room|hidden-subjective|late-reveal|hidden-panel/,
    )
  })

  it.each(['en', 'fr'])(
    'resolves distinct editorial witnesses and capped events in %s',
    async (locale) => {
      const data = await comparison('415', undefined, locale)

      expect(data.leftPerspective?.knownFacts).toMatchObject([
        {
          id: 'editorial-fact',
          kind: 'editorial',
          evidence: {
            acquisition: { id: start.id, chapter: 413, href: '/events/published-scene' },
            sources: [
              { id: 'known-panel', chapter: 413, page: 8, description: 'Edition A' },
              { id: 'second-witness', chapter: 413, page: 9, description: 'Edition B' },
            ],
          },
        },
        {
          id: 'observer-belief-id',
          kind: 'belief',
          assessment: 'unverified',
          evidence: {
            acquisition: null,
            event: { id: start.id, chapter: 413 },
            sources: [],
          },
        },
      ])
      const serialised = JSON.stringify(data.leftPerspective)
      expect(serialised).not.toMatch(
        /hidden-end-id|hidden-panel|acquisitionEventId|evidenceEventId|sourceIds/,
      )
    },
  )

  it('includes later evidence about the selected moment, then honors a later-revealed closing bound', async () => {
    const high = await comparison('417')
    const afterEnd = await comparison('420')

    expect(high.canonicalTruth.facts.map(({ predicate }) => predicate)).toContain('late-reveal')
    expect(high.canonicalTruth.facts.map(({ predicate }) => predicate)).toContain('already-ended')
    expect(afterEnd.canonicalTruth.facts.map(({ predicate }) => predicate)).not.toContain(
      'already-ended',
    )
    expect(afterEnd.canonicalTruth.facts.map(({ predicate }) => predicate)).not.toContain(
      'future-start',
    )
    expect(afterEnd.canonicalTruth.positions.left?.locationId).toBe(secretRoom.id)
    expect(JSON.stringify(afterEnd)).not.toMatch(/hidden-end-id|Hidden end title/)
  })

  it('keeps the uncapped picker and defaults the reconstruction to the selected chapter', async () => {
    const data = await comparison()

    expect(data.spoilerLimit).toBeNull()
    expect(data.characters.map(({ id }) => id)).toContain(hidden.id)
    expect(data.events.map(({ id }) => id)).toContain(reveal.id)
    expect(data.canonicalTruth.facts.map(({ predicate }) => predicate)).not.toContain('late-reveal')
    expect(mocks.world).toHaveBeenCalledWith({ eventId: target.id, revealedThroughChapter: 415 })
  })

  it('never sends a hidden event or observer to the perspective engine', async () => {
    const data = await comparison('415', 'eventId=reveal&left=secret-character&canonical=1')

    expect(data).toMatchObject({ selectedEventId: '', selectedLeft: '', worldState: null })
    expect(mocks.world).not.toHaveBeenCalled()
    expect(mocks.perspective).not.toHaveBeenCalled()
  })
})
