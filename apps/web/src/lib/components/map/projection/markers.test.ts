import type { Location, PerspectiveState } from '@black-whale/domain'
import { describe, expect, it } from 'vitest'

import { projectFutureMarker, projectPresenceMarker } from './markers'
import type { MapNextChapterState, MapPresence, MapWorldState } from './types'

const tier1: Location = {
  id: 'loc-tier-1',
  slug: 'tier-1',
  name: 'Tier 1',
  type: 'TIER',
  firstVisibleEventId: 'e1',
}
const casino: Location = {
  id: 'loc-casino',
  slug: 'casino',
  name: 'Casino',
  type: 'ROOM',
  parentLocationId: 'loc-tier-1',
  firstVisibleEventId: 'e1',
}
const nowhere: Location = {
  id: 'loc-unknown',
  slug: 'unknown',
  name: 'Unknown',
  type: 'UNKNOWN',
  firstVisibleEventId: 'e1',
}

function presence(entityId: string, locationId: string): MapPresence {
  return {
    id: `p-${entityId}`,
    entityType: 'BODY',
    entityId,
    locationId,
    fromEventId: 'e1',
    precision: 'EXACT_ROOM',
    certainty: 'CONFIRMED',
  }
}

function world(overrides: Partial<MapWorldState> = {}): MapWorldState {
  return {
    characters: [
      {
        id: 'char-kurapika',
        slug: 'kurapika',
        canonicalName: 'Kurapika',
        aliases: [],
        narrativeImportance: 'PRIMARY',
        modelingLevel: 1,
        firstVisibleEventId: 'e1',
        factionTags: ['zodiacs'],
        hatsuNames: ['Chain Jail'],
        hatsuIds: ['chain-jail'],
      },
    ],
    bodies: [
      {
        id: 'body-kurapika',
        originalCharacterId: 'char-kurapika',
        label: 'Kurapika body',
        bodyType: 'ORIGINAL',
        firstVisibleEventId: 'e1',
      },
    ],
    consciousnesses: [],
    presences: [presence('body-kurapika', 'loc-casino')],
    occupancies: [],
    appearances: [],
    locations: [tier1, casino, nowhere],
    ...overrides,
  }
}

const readerContext = {
  perspective: null,
  nextChapterState: null,
  followMode: 'consciousness' as const,
  perspectiveIsReader: true,
  currentEvent: null,
  currentSequence: 0,
}

describe('projectPresenceMarker', () => {
  it('places a presence on its tier with the owner it resolves', () => {
    const state = world()
    const marker = projectPresenceMarker(state.presences[0], { world: state, ...readerContext })

    expect(marker).not.toBeNull()
    expect(marker?.tierId).toBe('tier-1')
    expect(marker?.body).toBe('Kurapika')
    expect(marker?.locationLabel).toBe('Casino')
    expect(marker?.profileSlug).toBe('kurapika')
    expect(marker?.factionTags).toEqual(['zodiacs'])
    expect(marker?.hatsuIds).toEqual(['chain-jail'])
  })

  it('drops a presence whose location is unknown rather than inventing coordinates', () => {
    const state = world({ presences: [presence('body-kurapika', 'loc-unknown')] })

    expect(projectPresenceMarker(state.presences[0], { world: state, ...readerContext })).toBeNull()
  })

  it('drops a presence whose body has no world entry', () => {
    const state = world({ presences: [presence('body-ghost', 'loc-casino')] })

    expect(projectPresenceMarker(state.presences[0], { world: state, ...readerContext })).toBeNull()
  })

  it('hides the identity from an observer who neither knows nor suspects', () => {
    const state = world()
    const perspective = {
      observer: {
        characterId: 'char-other',
        consciousnessId: 'cons-other',
        currentBodyId: 'body-other',
      },
      visibleBodies: ['body-kurapika'],
      knownCharacters: [],
      knownLocations: [],
      knownEvents: [],
      knownFacts: [],
      beliefs: [],
      unknownElements: [],
    } as PerspectiveState

    const marker = projectPresenceMarker(state.presences[0], {
      world: state,
      ...readerContext,
      perspective,
      perspectiveIsReader: false,
    })

    expect(marker?.perceivedIdentity).toBe('Unknown individual')
    expect(marker?.profileSlug).toBeUndefined()
    expect(marker?.knowledgeState).toBe('confirmed')
    // The structural name stays available for the reader-facing axes.
    expect(marker?.body).toBe('Kurapika')
  })

  it('marks an observer holding only a belief as an active suspicion', () => {
    const state = world()
    const perspective = {
      observer: {
        characterId: 'char-other',
        consciousnessId: 'cons-other',
        currentBodyId: 'body-other',
      },
      visibleBodies: ['body-kurapika'],
      knownCharacters: [],
      knownLocations: [],
      knownEvents: [],
      knownFacts: [],
      beliefs: [
        {
          id: 'b1',
          observerCharacterId: 'char-other',
          subjectType: 'CHARACTER',
          subjectId: 'char-kurapika',
          predicate: 'is_aboard',
          believedValue: true,
          fromEventId: 'e1',
          confidence: 0.5,
          sourceEventId: 'e1',
        },
      ],
      unknownElements: [],
    } as PerspectiveState

    const marker = projectPresenceMarker(state.presences[0], {
      world: state,
      ...readerContext,
      perspective,
      perspectiveIsReader: false,
    })

    expect(marker?.perceivedIdentity).toBe('Assumed identity')
    expect(marker?.suspicionLabel).toBe('Active suspicion')
    expect(marker?.knowledgeState).toBe('believed')
    expect(marker?.sourceLabel).toBe('Belief: is_aboard')
  })

  it('reports a contested fact ahead of any other knowledge state', () => {
    const state = world()
    const perspective = {
      observer: {
        characterId: 'char-other',
        consciousnessId: 'cons-other',
        currentBodyId: 'body-other',
      },
      visibleBodies: ['body-kurapika'],
      knownCharacters: ['char-kurapika'],
      knownLocations: [],
      knownEvents: [],
      knownFacts: [
        {
          id: 'f1',
          subjectType: 'CHARACTER',
          subjectId: 'char-kurapika',
          predicate: 'is_alive',
          value: true,
          kind: 'belief',
          assessment: 'contradicted',
          truthStatus: 'CONTESTED',
          sourceEventId: 'e1',
          fromEventId: 'e1',
        },
      ],
      beliefs: [],
      unknownElements: [],
    } as PerspectiveState

    const marker = projectPresenceMarker(state.presences[0], {
      world: state,
      ...readerContext,
      perspective,
      perspectiveIsReader: false,
    })

    expect(marker?.knowledgeState).toBe('contradicted')
  })

  it('flags a body whose consciousness came from someone else', () => {
    const state = world({
      consciousnesses: [
        {
          id: 'cons-chrollo',
          originCharacterId: 'char-chrollo',
          label: 'Chrollo',
          consciousnessType: 'ORIGINAL',
          firstVisibleEventId: 'e1',
        },
      ],
      occupancies: [
        {
          id: 'occ-1',
          bodyId: 'body-kurapika',
          consciousnessId: 'cons-chrollo',
          fromEventId: 'e1',
          occupancyType: 'TRANSFERRED',
          certainty: 'CONFIRMED',
        },
      ],
    })

    const marker = projectPresenceMarker(state.presences[0], { world: state, ...readerContext })

    expect(marker?.transferFlag).toBe(true)
  })
})

describe('projectFutureMarker', () => {
  const next: MapNextChapterState = {
    ...world(),
    chapterNumber: 400,
  }

  it('labels the marker with the chapter it is projected into', () => {
    const marker = projectFutureMarker(next.presences[0], next, { fallbackLocations: [] })

    expect(marker?.perceivedIdentity).toBe('Kurapika · Ch. 400')
    expect(marker?.temporalLabel).toBe('Laplace Devil')
  })

  it('omits a body the next chapter reports as destroyed', () => {
    const dead = { ...next, bodyStates: { 'body-kurapika': 'DEAD' } }

    expect(projectFutureMarker(dead.presences[0], dead, { fallbackLocations: [] })).toBeNull()
  })
})
