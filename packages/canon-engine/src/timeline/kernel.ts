import {
  isActiveAt,
  isRevealed,
  compareEventOrder,
  type OrderedEvent as Orderable,
  type TemporalRecord,
} from '@black-whale/domain'
import {
  buildCanonicalCursors,
  createEmptyWorld,
  type StoryCursor,
  type WorldEntity,
  type WorldEntityKind,
  type WorldState,
} from '../world/index.js'
import type { CanonicalEventRow, WorldSnapshot } from './index.js'

type OccupancyRow = TemporalRecord & { bodyId: string; consciousnessId?: string | null }
type ConsciousnessStateRow = TemporalRecord & { consciousnessId: string; state: string }
type VisibleRow = { id: string; name: string; firstVisibleEvent: Orderable }

interface KernelRows {
  orderedEvents: CanonicalEventRow[]
  locations: VisibleRow[]
  occupancies: OccupancyRow[]
  consciousnessStates: ConsciousnessStateRow[]
}

interface Horizon {
  targetEvent: CanonicalEventRow
  revealedThroughChapter: number
}

function legacyState(biologicalState: string | undefined) {
  return biologicalState === 'UNCONSCIOUS'
    ? 'UNCONSCIOUS'
    : biologicalState === 'DEAD' || biologicalState === 'DESTROYED'
      ? 'DESTROYED'
      : 'ACTIVE'
}

function registerCast(
  snapshot: WorldSnapshot,
  activeConsciousnessState: ReadonlyMap<string, string>,
  register: (entity: WorldEntity) => void,
) {
  for (const character of snapshot.characters) {
    const consciousness = snapshot.consciousnesses.find(
      (candidate) => candidate.originCharacterId === character.id,
    )
    const originalBody = snapshot.bodies.find(
      (candidate) => candidate.originalCharacterId === character.id,
    )
    const biologicalState = originalBody ? snapshot.bodyStates[originalBody.id] : undefined

    const legacyMentalState = legacyState(biologicalState)
    register({
      id: character.id,
      label: character.canonicalName,
      kind: 'CHARACTER',
      originalCharacterId: character.id,
      metadata: {
        mentalState: consciousness
          ? (activeConsciousnessState.get(consciousness.id) ?? legacyMentalState)
          : legacyMentalState,
      },
    })
  }
  for (const body of snapshot.bodies) {
    register({
      id: body.id,
      label: body.label,
      kind: 'BODY',
      originalCharacterId: body.originalCharacterId,
    })
  }
  for (const consciousness of snapshot.consciousnesses) {
    register({
      id: consciousness.id,
      label: consciousness.label,
      kind: 'CONSCIOUSNESS',
      originalCharacterId: consciousness.originCharacterId,
      metadata: { mentalState: activeConsciousnessState.get(consciousness.id) ?? 'ACTIVE' },
    })
  }
}

function registerPresences(
  snapshot: WorldSnapshot,
  state: WorldState,
  register: (entity: WorldEntity) => void,
) {
  for (const [bodyId, bodyState] of Object.entries(snapshot.bodyStates))
    state.bodyStates[bodyId] = bodyState
  for (const presence of snapshot.presences) {
    const kind = presence.entityType as WorldEntityKind
    if (!state.entities[presence.entityId]) {
      register({ id: presence.entityId, label: presence.entityId, kind })
    }
    state.presences[presence.entityId] = {
      entity: { id: presence.entityId, kind },
      locationId: presence.locationId,
      precision: presence.precision,
      certainty: presence.certainty,
      observedAtEventId: presence.fromEventId,
    }
  }
}

function activeStates(
  consciousnessStates: ConsciousnessStateRow[],
  { targetEvent, revealedThroughChapter }: Horizon,
) {
  const activeConsciousnessState = new Map<string, string>()
  for (const consciousnessState of consciousnessStates) {
    if (isActiveAt(consciousnessState, targetEvent, revealedThroughChapter))
      activeConsciousnessState.set(consciousnessState.consciousnessId, consciousnessState.state)
  }

  return activeConsciousnessState
}

/** Adapt the ordered rows into a fresh state, independently of the persistence layer. */
export function projectKernel(snapshot: WorldSnapshot, rows: KernelRows, horizon: Horizon) {
  const { targetEvent, revealedThroughChapter } = horizon
  const { orderedEvents, locations, occupancies, consciousnessStates } = rows
  const cursors = buildCanonicalCursors(orderedEvents)
  const cursor =
    cursors.find((candidate) => candidate.eventId === targetEvent.id) ??
    ({
      branchId: 'canon',
      ordinal: 0,
      eventId: targetEvent.id,
      chapterNumber: targetEvent.chapter.number,
      localSequence: targetEvent.sequence,
    } satisfies StoryCursor)
  const state = createEmptyWorld(cursor)

  const register = (entity: WorldEntity) => {
    state.entities[entity.id] = entity
  }
  registerCast(snapshot, activeStates(consciousnessStates, horizon), register)
  for (const location of locations.filter(
    (candidate) =>
      isRevealed(candidate.firstVisibleEvent, revealedThroughChapter) &&
      compareEventOrder(candidate.firstVisibleEvent, targetEvent) <= 0,
  )) {
    register({ id: location.id, label: location.name, kind: 'LOCATION' })
  }

  registerPresences(snapshot, state, register)
  for (const occupancy of occupancies) {
    if (isActiveAt(occupancy, targetEvent, revealedThroughChapter))
      state.consciousnessByBody[occupancy.bodyId] = occupancy.consciousnessId ?? null
  }

  return state
}
