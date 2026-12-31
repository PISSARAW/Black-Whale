import type {
  Body,
  Consciousness,
  Location,
  AbilityActivation,
  Presence,
  Fact,
  Character,
  BodyOccupancy,
  AppearanceState,
} from '@black-whale/domain'
import { buildCanonicalCursors, type WorldState } from '../world/index.js'

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export interface TimelinePoint {
  chapterId?: string
  eventId?: string
  sequence?: number
  /** Maximum source chapter whose revelations may affect the reconstructed past. */
  revealedThroughChapter?: number
}

export interface WorldSnapshot {
  atEventId: string
  characters: Character[]
  bodies: Body[]
  consciousnesses: Consciousness[]
  locations: Location[]
  activeAbilities: AbilityActivation[]
  bodyStates: Record<string, string>
  presences: Presence[]
  occupancies: BodyOccupancy[]
  appearances: AppearanceState[]
  knownFacts: Fact[]
}

// ──────────────────────────────────────────────
// Interface
// ──────────────────────────────────────────────

export interface ITimelineEngine {
  /**
   * Reconstruct the full world state at a given point in time.
   *
   * Answered from the snapshot store when it has been asked before. The store
   * is sound because the canon tables are written by the compiler at deploy and
   * never by a request — see `snapshotStore.ts`.
   */
  getWorldState(point: TimelinePoint): Promise<WorldSnapshot>

  /** Return all events in chronological order up to a given point. */
  getEventsBefore(point: TimelinePoint): Promise<CanonicalEventRow[]>

  /** Return the snapshot held for the given point, if one is. */
  getNearestSnapshot(point: TimelinePoint): Promise<WorldSnapshot | null>

  /** Adapt legacy interval tables into the deterministic world-kernel state. */
  getKernelState(point: TimelinePoint): Promise<WorldState>
}

// ──────────────────────────────────────────────
// Stub implementation
// ──────────────────────────────────────────────

import { projectKernel } from './kernel.js'
import type { PrismaClient } from '@black-whale/database'

import {
  compareEventOrder,
  isActiveAt,
  isRevealed,
  type OrderedEvent as Orderable,
  type TemporalRecord,
} from '@black-whale/domain'

import { latestPresencePerEntity, type EntityPresenceRow } from './presence.js'
import { createSnapshotStore, snapshotKey, type SnapshotStore } from './snapshotStore.js'

// Re-exported so callers that already reach for the timeline engine do not need
// to know these live in the domain package.
export { compareEventOrder, isRevealed }

/** A narrative event row as loaded here: orderable, and carrying its keys. */
export type CanonicalEventRow = Orderable & { id: string; chapterId: string }

/**
 * Keep timeline reads independent from optional narrative metadata columns.
 * Event ordering only needs these fields, and selecting the complete Prisma
 * row makes reconstruction fail while an additive schema migration is still
 * being rolled out.
 */
const canonicalEventSelect = {
  id: true,
  chapterId: true,
  sequence: true,
  ordinal: true,
  chapter: { select: { number: true } },
} as const

/** A temporal row scoped to one body, as the reducers below read it. */
type BodyStateRow = TemporalRecord & { bodyId: string; state: string }

export class TimelineEngine implements ITimelineEngine {
  /**
   * The store is a constructor argument and defaults to a private one, so an
   * engine caches nothing anyone else can see.
   *
   * The tempting shortcut was a module-level store shared by every instance,
   * since the loaders build a fresh engine per request and a per-instance cache
   * would never be read twice. The suite said no: eight tests standing on the
   * same event started answering each other's fixtures. A hidden singleton that
   * makes two unrelated callers share a mutable object is a trap whether or not
   * a test catches it — so the sharing is declared by whoever wants it, once,
   * in `apps/web/src/lib/server/timeline.ts`.
   */
  constructor(
    private readonly prisma: PrismaClient,
    private readonly snapshots: SnapshotStore<WorldSnapshot> = createSnapshotStore<WorldSnapshot>(),
  ) {}

  async getWorldState(point: TimelinePoint): Promise<WorldSnapshot> {
    const targetEvent = await this.resolveEvent(point)
    if (!targetEvent) {
      throw new Error('Unable to resolve timeline point')
    }
    const revealedThroughChapter = point.revealedThroughChapter ?? targetEvent.chapter.number

    const key = snapshotKey(targetEvent.id, revealedThroughChapter)
    const held = this.snapshots.get(key)
    if (held) return held

    // Récupérer les événements actifs (statuts et présences)
    // Push the chapter bound into SQL. It is the first conjunct of both
    // predicates below, so the rows it removes could never have survived the
    // in-memory pass — which still runs, because the ordinal comparison has no
    // SQL equivalent. Without it every one of these tables was read whole on
    // every request.
    const revealedBound = { chapter: { number: { lte: revealedThroughChapter } } }
    const visibleWhere = { firstVisibleEvent: revealedBound }
    const temporalWhere = { fromEvent: revealedBound }
    const temporalInclude = {
      fromEvent: { select: canonicalEventSelect },
      untilEvent: { select: canonicalEventSelect },
    }

    // The reveal check is repeated here on purpose: the SQL bound is an
    // optimisation, not the guarantee. Dropping it would make correctness
    // depend on the query, and a caller reading these rows another way would
    // silently leak.
    const startedBefore = (record: { firstVisibleEvent: unknown }) =>
      isRevealed(record.firstVisibleEvent as CanonicalEventRow, revealedThroughChapter) &&
      compareEventOrder(record.firstVisibleEvent as CanonicalEventRow, targetEvent) <= 0
    const active = (record: unknown) =>
      isActiveAt(record as TemporalRecord, targetEvent, revealedThroughChapter)

    const [
      allCharacters,
      allBodies,
      allConsciousnesses,
      presences,
      states,
      occupancies,
      appearances,
    ] = await Promise.all([
      this.prisma.character.findMany({
        where: visibleWhere,
        include: { firstVisibleEvent: { select: canonicalEventSelect } },
      }),
      this.prisma.body.findMany({
        where: visibleWhere,
        include: { firstVisibleEvent: { select: canonicalEventSelect } },
      }),
      this.prisma.consciousness.findMany({
        where: visibleWhere,
        include: { firstVisibleEvent: { select: canonicalEventSelect } },
      }),
      this.prisma.presence.findMany({
        where: { entityType: 'BODY', ...temporalWhere },
        include: temporalInclude,
      }),
      this.prisma.bodyState.findMany({ where: temporalWhere, include: temporalInclude }),
      this.prisma.bodyOccupancy.findMany({ where: temporalWhere, include: temporalInclude }),
      this.prisma.appearanceState.findMany({ where: temporalWhere, include: temporalInclude }),
    ])

    const characters = allCharacters.filter(startedBefore)
    const bodies = allBodies.filter(startedBefore)
    const consciousnesses = allConsciousnesses.filter(startedBefore)
    // One place per body: the cutaway leaves rows that hold at points later
    // chapters have already moved past, and the snapshot has to answer with a
    // single position or its readers draw the same body twice.
    const activePresences = latestPresencePerEntity(
      presences.filter(active) as unknown as EntityPresenceRow[],
    )
    const activeStates = states.filter(active)
    const activeOccupancies = occupancies.filter(active)
    const activeAppearances = appearances.filter(active)

    // Prisma rows carry their joins and their own column names, so they are not
    // domain objects. `as unknown as` keeps the mismatch explicit while still
    // handing callers a checked type — `as any` used to erase it for everyone
    // downstream.
    const snapshot: WorldSnapshot = {
      atEventId: targetEvent.id,
      characters: characters as unknown as WorldSnapshot['characters'],
      bodies: bodies as unknown as WorldSnapshot['bodies'],
      consciousnesses: consciousnesses as unknown as WorldSnapshot['consciousnesses'],
      locations: [],
      activeAbilities: [],
      bodyStates: (activeStates as unknown as BodyStateRow[]).reduce<Record<string, string>>(
        (acc, state) => {
          // The state is attached to the body, not to the character.
          acc[state.bodyId] = state.state
          return acc
        },
        {},
      ),
      presences: activePresences as unknown as WorldSnapshot['presences'],
      occupancies: activeOccupancies as unknown as WorldSnapshot['occupancies'],
      appearances: activeAppearances as unknown as WorldSnapshot['appearances'],
      knownFacts: [],
    }
    this.snapshots.set(key, snapshot)
    return snapshot
  }

  async getEventsBefore(point: TimelinePoint): Promise<CanonicalEventRow[]> {
    const targetEvent = await this.resolveEvent(point)
    if (!targetEvent) return []
    const revealedThroughChapter = point.revealedThroughChapter ?? targetEvent.chapter.number

    const events = await this.prisma.narrativeEvent.findMany({
      where: { chapter: { number: { lte: revealedThroughChapter } } },
      select: canonicalEventSelect,
    })

    return events
      .filter(
        (event) =>
          isRevealed(event as CanonicalEventRow, revealedThroughChapter) &&
          compareEventOrder(event as CanonicalEventRow, targetEvent) <= 0,
      )
      .sort((left, right) =>
        compareEventOrder(left as CanonicalEventRow, right as CanonicalEventRow),
      )
  }

  /**
   * The snapshot held for this point, or null.
   *
   * "Nearest" in the interface meant nearest-at-or-before, to be replayed
   * forward to the target. That is not what this returns, and building it would
   * be a mistake rather than an omission: `getWorldState` answers by reading
   * the interval tables directly, so a replay would have to re-derive the same
   * intervals as a stream of deltas — a second implementation of one truth, to
   * be kept in step with the first for as long as both exist. It would buy back
   * tens of milliseconds on a query that is already tens of milliseconds, and
   * the reader ends up on one of a handful of points anyway, which is what the
   * store already exploits.
   *
   * So this reports what is held, exactly, and nothing pretends otherwise.
   */
  async getNearestSnapshot(point: TimelinePoint): Promise<WorldSnapshot | null> {
    const targetEvent = await this.resolveEvent(point)
    if (!targetEvent) return null
    const revealedThroughChapter = point.revealedThroughChapter ?? targetEvent.chapter.number
    return this.snapshots.get(snapshotKey(targetEvent.id, revealedThroughChapter))
  }

  async getKernelState(point: TimelinePoint): Promise<WorldState> {
    const targetEvent = await this.resolveEvent(point)
    if (!targetEvent) throw new Error('Unable to resolve timeline point')

    const kernelRevealedThrough = point.revealedThroughChapter ?? targetEvent.chapter.number

    const [snapshot, orderedEvents, locations, occupancies, consciousnessStates] =
      await Promise.all([
        this.getWorldState({ ...point, eventId: targetEvent.id }),
        this.prisma.narrativeEvent.findMany({
          where: { chapter: { number: { lte: kernelRevealedThrough } } },
          select: canonicalEventSelect,
        }),
        this.prisma.location.findMany({
          where: { firstVisibleEvent: { chapter: { number: { lte: kernelRevealedThrough } } } },
          include: { firstVisibleEvent: { select: canonicalEventSelect } },
        }),
        this.prisma.bodyOccupancy.findMany({
          where: { fromEvent: { chapter: { number: { lte: kernelRevealedThrough } } } },
          include: {
            fromEvent: { select: canonicalEventSelect },
            untilEvent: { select: canonicalEventSelect },
          },
        }),
        this.prisma.consciousnessState.findMany({
          where: { fromEvent: { chapter: { number: { lte: kernelRevealedThrough } } } },
          include: {
            fromEvent: { select: canonicalEventSelect },
            untilEvent: { select: canonicalEventSelect },
          },
        }),
      ])

    return projectKernel(
      snapshot,
      {
        orderedEvents,
        locations,
        occupancies,
        consciousnessStates,
      },
      { targetEvent, revealedThroughChapter: kernelRevealedThrough },
    )
  }

  private async resolveEvent(point: TimelinePoint): Promise<CanonicalEventRow | null> {
    if (point.eventId) {
      return this.prisma.narrativeEvent.findUnique({
        where: { id: point.eventId },
        select: canonicalEventSelect,
      })
    }

    if (point.chapterId) {
      return this.prisma.narrativeEvent.findFirst({
        where: { chapterId: point.chapterId },
        orderBy: { sequence: 'desc' },
        select: canonicalEventSelect,
      })
    }

    // Backward-compatible fallback for legacy callers. A sequence alone is
    // ambiguous, so select the latest chapter containing that local sequence.
    if (point.sequence !== undefined) {
      return this.prisma.narrativeEvent.findFirst({
        where: { sequence: point.sequence },
        orderBy: { chapter: { number: 'desc' } },
        select: canonicalEventSelect,
      })
    }

    return null
  }
}

/**
 * List the canonical Black Whale events in reading order, each annotated with
 * its chronological cursor. `spoilerLimit` caps the chapters a reader may see.
 */
export async function listCanonicalEvents(prisma: PrismaClient, spoilerLimit?: number) {
  const events = await prisma.narrativeEvent.findMany({
    where: {
      occursOnBlackWhale: true,
      ...(Number.isFinite(spoilerLimit) ? { chapter: { number: { lte: spoilerLimit } } } : {}),
    },
    include: { chapter: true },
    orderBy: [{ chapter: { number: 'asc' } }, { sequence: 'asc' }],
  })

  const cursorByEvent = new Map(
    buildCanonicalCursors(events).map((cursor) => [cursor.eventId, cursor]),
  )
  return events.map((event) => ({ ...event, cursor: cursorByEvent.get(event.id) }))
}

// ──────────────────────────────────────────────
// Pure derivations
// ──────────────────────────────────────────────
//
// Reconstructing a snapshot needs the database; reading one does not. These
// modules hold the logic that used to sit inline in SvelteKit `load`s, where
// it could only be exercised by booting a route with a seeded database.

export * from './selection.js'
export * from './snapshot.js'
export * from './affiliations.js'

export { createSnapshotStore, snapshotKey, type SnapshotStore } from './snapshotStore.js'
