import {
  isFactVisibleAt,
  resolveVisibleBodyIds,
  type WorldSnapshot,
} from '@black-whale/canon-engine'
import type { OrderedEvent, PerspectiveState } from '@black-whale/domain'
import { assertionReferences } from '$lib/server/assertion-sources'
import { prisma } from '$lib/server/db'
import { timeline } from '$lib/server/timeline'

export const comparisonEventFields = {
  id: true,
  title: true,
  ordinal: true,
  sequence: true,
  chapter: { select: { number: true } },
} as const

const eventOrderFields = {
  ordinal: true,
  sequence: true,
  chapter: { select: { number: true } },
} as const

export interface ComparisonMoment {
  event: OrderedEvent & { id: string }
  revealedThroughChapter: number
}

export async function loadComparisonFacts({ event, revealedThroughChapter }: ComparisonMoment) {
  const revealed = { chapter: { number: { lte: revealedThroughChapter } } }
  const facts = await prisma.fact.findMany({
    where: { fromEvent: revealed, firstVisibleEvent: revealed },
    select: {
      subjectType: true,
      subjectId: true,
      predicate: true,
      value: true,
      firstVisibleEvent: { select: eventOrderFields },
      fromEvent: { select: eventOrderFields },
      untilEvent: { select: eventOrderFields },
    },
  })

  return facts
    .filter((fact) => isFactVisibleAt(fact, event, revealedThroughChapter))
    .map(({ subjectType, subjectId, predicate, value }) => ({
      subjectType,
      subjectId,
      predicate,
      value,
    }))
}

function projectBodies(world: WorldSnapshot, readerCharacters: ReadonlySet<string>) {
  const visibleBodies = resolveVisibleBodyIds(world, readerCharacters)
  return world.bodies.flatMap(({ id, originalCharacterId, label }) => {
    if (!originalCharacterId || readerCharacters.has(originalCharacterId)) {
      return [{ id, originalCharacterId, label }]
    }
    // A visible face can make a body trackable before its owner is revealed.
    return visibleBodies.has(id) ? [{ id, originalCharacterId: undefined, label: '' }] : []
  })
}

export async function loadComparisonWorld(
  { event, revealedThroughChapter }: ComparisonMoment,
  readerCharacters: ReadonlySet<string>,
) {
  const [world, locationRows] = await Promise.all([
    timeline.getWorldState({ eventId: event.id, revealedThroughChapter }),
    prisma.location.findMany({
      where: { firstVisibleEvent: { chapter: { number: { lte: revealedThroughChapter } } } },
      select: { id: true, slug: true, name: true, type: true, parentLocationId: true },
    }),
  ])
  const locationIds = new Set(locationRows.map(({ id }) => id))
  const locations = locationRows.map(({ id, slug, name, type, parentLocationId }) => ({
    id,
    slug,
    name,
    type,
    parentLocationId:
      parentLocationId && locationIds.has(parentLocationId) ? parentLocationId : null,
  }))
  const bodies = projectBodies(world, readerCharacters)
  const bodyIds = new Set(bodies.map(({ id }) => id))

  const worldState = {
    locations,
    bodies,
    characters: world.characters
      .filter(({ id }) => readerCharacters.has(id))
      .map(({ id, canonicalName }) => ({ id, canonicalName })),
    presences: world.presences
      .filter(({ entityId }) => bodyIds.has(entityId))
      .map(({ entityId, locationId, certainty }) => ({
        entityId,
        locationId: locationId && locationIds.has(locationId) ? locationId : null,
        certainty,
      })),
  }
  const consciousnessIds = new Set(
    world.consciousnesses
      .filter(
        ({ originCharacterId }) => !originCharacterId || readerCharacters.has(originCharacterId),
      )
      .map(({ id }) => id),
  )
  return { worldState, consciousnessIds }
}

type ComparisonWorld = Awaited<ReturnType<typeof loadComparisonWorld>>

export function visibleComparisonSubject(
  { worldState, consciousnessIds }: ComparisonWorld,
  characters: ReadonlySet<string>,
  events: ReadonlySet<string>,
) {
  const byType = new Map<string, ReadonlySet<string>>([
    ['CHARACTER', characters],
    ['BODY', new Set(worldState.bodies.map(({ id }) => id))],
    ['CONSCIOUSNESS', consciousnessIds],
    ['LOCATION', new Set(worldState.locations.map(({ id }) => id))],
    ['EVENT', events],
  ])
  return ({ subjectType, subjectId }: { subjectType: string; subjectId: string }) =>
    byType.get(subjectType)?.has(subjectId) ?? true
}

export function projectPerspective(
  perspective: PerspectiveState,
  subjectVisible: (fact: { subjectType: string; subjectId: string }) => boolean,
) {
  return {
    observer: { characterId: perspective.observer.characterId },
    knownFacts: perspective.knownFacts.filter(subjectVisible).map((assertion) => ({
      id: assertion.id,
      subjectType: assertion.subjectType,
      subjectId: assertion.subjectId,
      predicate: assertion.predicate,
      value: assertion.value,
      kind: assertion.kind,
      assessment: assertion.assessment,
      epistemicState: assertion.kind === 'editorial' ? assertion.epistemicState : undefined,
      ...assertionReferences(assertion),
    })),
  }
}
