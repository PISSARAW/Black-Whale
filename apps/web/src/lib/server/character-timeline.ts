/**
 * Building a character's chronicle out of the temporal tables.
 *
 * A character is not one continuous thread: their body and their
 * consciousness can be in two different places, and the manga catalogue
 * records appearances the database has no rows for. These functions weave
 * those sources into one ordered timeline and then fold it per chapter.
 *
 * They are pure over plain rows — the route fetches, this decides — so the
 * weaving rules can be tested without a database.
 */

import {
  activeAtChapter,
  eventDetail,
  presenceLocation,
  type CharacterTimelineRecord,
  type CatalogEvent,
  type BodyRecord,
  type PresenceRecord,
  type OccupancyRecord,
  type ApparentBodyRecord,
  type StateRecord,
  type TimelineEntry,
  type ChapterVisit,
  type ChapterTrajectory,
  type CatalogTimelineCharacter,
  type CatalogChapter,
} from './character-timeline-model'
export {
  activeAtChapter,
  eventDetail,
  presenceLocation,
  buildLocationPaths,
  type TimelineEntry,
  type ChapterVisit,
  type ChapterTrajectory,
  type LocationRecord,
  type CatalogTimelineCharacter,
  type CatalogChapter,
} from './character-timeline-model'

export function bodyTimeline(
  body: BodyRecord | null | undefined,
  locationPaths: Map<string, string>,
  includeLocation = true,
): TimelineEntry[] {
  if (!body) return []
  return [
    ...(includeLocation
      ? (body.presences || []).map((presence) => ({
          chapter: presence.fromEvent.chapter.number,
          sequence: presence.fromEvent.sequence,
          kind: 'body-location' as const,
          label: presenceLocation(presence, locationPaths) || 'Position inconnue',
          detail: eventDetail(presence.fromEvent),
          location: presenceLocation(presence, locationPaths),
          certainty: presence.certainty,
          untilChapter: presence.untilEvent?.chapter.number || null,
          isFlashback: presence.fromEvent.isFlashback,
          occurredAtLabel: presence.fromEvent.occurredAtLabel,
        }))
      : []),
    ...(body.states || []).map((state) => ({
      chapter: state.fromEvent.chapter.number,
      sequence: state.fromEvent.sequence,
      kind: 'body-state' as const,
      label: state.state,
      detail: eventDetail(state.fromEvent),
      untilChapter: state.untilEvent?.chapter.number || null,
      isFlashback: state.fromEvent.isFlashback,
      occurredAtLabel: state.fromEvent.occurredAtLabel,
    })),
  ]
}

function occupancyDestination(occupancy: OccupancyRecord) {
  return occupancy.body?.character?.canonicalName
    ? `Corps de ${occupancy.body.character.canonicalName}`
    : occupancy.body?.label || 'Corps inconnu'
}

function occupancyLocation(
  occupancy: OccupancyRecord,
  locationPaths: Map<string, string>,
): TimelineEntry {
  const presence = occupancy.body?.presences?.findLast?.(
    (item) =>
      item.fromEvent.chapter.number < occupancy.fromEvent.chapter.number ||
      (item.fromEvent.chapter.number === occupancy.fromEvent.chapter.number &&
        item.fromEvent.sequence <= occupancy.fromEvent.sequence),
  )
  return {
    chapter: occupancy.fromEvent.chapter.number,
    sequence: occupancy.fromEvent.sequence,
    kind: 'consciousness-location',
    label: occupancyDestination(occupancy),
    detail: eventDetail(occupancy.fromEvent),
    location: presenceLocation(presence, locationPaths),
    certainty: occupancy.certainty,
    untilChapter: occupancy.untilEvent?.chapter.number || null,
    isFlashback: occupancy.fromEvent.isFlashback,
    occurredAtLabel: occupancy.fromEvent.occurredAtLabel,
  }
}

function appendAppearances(timeline: TimelineEntry[], jsonCharacter: CatalogTimelineCharacter) {
  // The catalogue covers exceptional states not yet represented by the temporal database.
  const exceptionalStatuses = new Set([
    'debut',
    'appears',
    'pictured',
    'death',
    'corpse',
    'soul',
    'clone',
    'impersonated',
    'disguised',
    'absent',
  ])
  for (const appearance of jsonCharacter.mangaAppearances || []) {
    if (!exceptionalStatuses.has(appearance.status)) continue
    const duplicate = timeline.some(
      (entry) =>
        entry.chapter === appearance.chapter &&
        ((appearance.status === 'death' && entry.kind === 'body-state') ||
          (appearance.status === 'soul' && entry.kind === 'consciousness-state')),
    )
    if (!duplicate)
      timeline.push({
        chapter: appearance.chapter,
        sequence: 999,
        kind: 'appearance',
        label: appearance.status,
        detail: appearance.title,
      })
  }
}

function chronological(a: TimelineEntry, b: TimelineEntry) {
  return (
    (a.chapter ?? Number.MAX_SAFE_INTEGER) - (b.chapter ?? Number.MAX_SAFE_INTEGER) ||
    a.sequence - b.sequence
  )
}

function appendConsciousnessStates(timeline: TimelineEntry[], states: StateRecord[]) {
  for (const state of states) {
    timeline.push({
      chapter: state.fromEvent.chapter.number,
      sequence: state.fromEvent.sequence,
      kind: 'consciousness-state',
      label: state.state,
      detail: eventDetail(state.fromEvent),
      untilChapter: state.untilEvent?.chapter.number || null,
      isFlashback: state.fromEvent.isFlashback,
      occurredAtLabel: state.fromEvent.occurredAtLabel,
    })
  }
}

export function buildTimeline(
  character: CharacterTimelineRecord | null,
  jsonCharacter: CatalogTimelineCharacter,
  locationPaths: Map<string, string>,
): TimelineEntry[] {
  const timeline = bodyTimeline(character?.originalBody, locationPaths)
  const consciousness = character?.originalConsciousness

  appendConsciousnessStates(timeline, consciousness?.states || [])
  for (const occupancy of consciousness?.occupancies || [])
    timeline.push(occupancyLocation(occupancy, locationPaths))
  appendAppearances(timeline, jsonCharacter)
  return timeline.sort(chronological)
}

function apparentLocation(
  presence: PresenceRecord,
  bodyLabel: string,
  locationPaths: Map<string, string>,
): TimelineEntry {
  return {
    chapter: presence.fromEvent.chapter.number,
    sequence: presence.fromEvent.sequence,
    kind: 'body-location',
    label: presenceLocation(presence, locationPaths) || 'Position inconnue',
    detail: `${bodyLabel} · ${eventDetail(presence.fromEvent) || 'présence active'}`,
    location: presenceLocation(presence, locationPaths),
    certainty: presence.certainty,
    untilChapter: presence.untilEvent?.chapter.number || null,
    isFlashback: presence.fromEvent.isFlashback,
    occurredAtLabel: presence.fromEvent.occurredAtLabel,
  }
}

export function appendApparentBodyTimeline(
  timeline: TimelineEntry[],
  appearances: ApparentBodyRecord[],
  locationPaths: Map<string, string>,
) {
  for (const appearance of appearances) {
    const bodyLabel = appearance.body?.label || 'Entité Nen'
    timeline.push({
      chapter: appearance.fromEvent.chapter.number,
      sequence: appearance.fromEvent.sequence,
      kind: 'appearance',
      label: `${bodyLabel} prend cette apparence`,
      detail: eventDetail(appearance.fromEvent),
      untilChapter: appearance.untilEvent?.chapter.number || null,
      isFlashback: appearance.fromEvent.isFlashback,
      occurredAtLabel: appearance.fromEvent.occurredAtLabel,
    })
    for (const presence of appearance.body?.presences || []) {
      timeline.push(apparentLocation(presence, bodyLabel, locationPaths))
    }
  }
  return timeline.sort(chronological)
}

/**
 * Everything the trajectory is read from: the character under both the names it
 * is known by — the database row and the catalogue entry — the entries already
 * gathered for it, the catalogue to search for the ones that were missed, and
 * the table that turns a location id into a path.
 */
export interface TrajectorySources {
  timeline: TimelineEntry[]
  character: CharacterTimelineRecord | null
  jsonCharacter: CatalogTimelineCharacter
  chapters: CatalogChapter[]
  locationPaths: Map<string, string>
}

const addVisit = (visits: ChapterVisit[], visit: ChapterVisit) => {
  const normalized = visit.location.trim().toLocaleLowerCase()
  const duplicate = visits.find(
    (candidate) =>
      candidate.location.trim().toLocaleLowerCase() === normalized &&
      candidate.subject === visit.subject,
  )
  if (!duplicate) visits.push(visit)
}

function latestAtChapter<T extends PresenceRecord | OccupancyRecord>(
  records: T[] | undefined,
  chapter: number,
) {
  return records
    ?.filter((record) => activeAtChapter(record, chapter))
    .sort(
      (a, b) =>
        b.fromEvent.chapter.number - a.fromEvent.chapter.number ||
        b.fromEvent.sequence - a.fromEvent.sequence,
    )[0]
}

function occupiedBody(occupancy: OccupancyRecord) {
  const name = occupancy.body?.character?.canonicalName
  return name ? `corps de ${name}` : occupancy.body?.label
}

type VisitContext = Pick<TrajectorySources, 'character' | 'locationPaths'>

function addBodyPosition(
  visits: ChapterVisit[],
  chapter: number,
  { character, locationPaths }: VisitContext,
) {
  const bodyPresence = latestAtChapter(character?.originalBody?.presences, chapter)
  const bodyLocation = presenceLocation(bodyPresence, locationPaths)
  if (bodyLocation)
    addVisit(visits, {
      sequence: 0,
      location: bodyLocation,
      detail: 'Position du corps valable pour ce chapitre.',
      subject: 'body',
      certainty: bodyPresence?.certainty,
    })
}

function addOccupiedPosition(
  visits: ChapterVisit[],
  chapter: number,
  { character, locationPaths }: VisitContext,
) {
  const activeOccupancy = latestAtChapter(character?.originalConsciousness?.occupancies, chapter)
  if (!activeOccupancy || activeOccupancy.bodyId === character?.originalBody?.id) return
  const hostPresence = latestAtChapter(activeOccupancy.body?.presences, chapter)
  const hostLocation = presenceLocation(hostPresence, locationPaths)
  const hostName = occupiedBody(activeOccupancy)
  if (hostLocation && hostName)
    addVisit(visits, {
      sequence: 0,
      location: `${hostLocation} · ${hostName}`,
      detail: 'Position de la conscience valable pour ce chapitre.',
      subject: 'consciousness',
      certainty: activeOccupancy.certainty,
    })
}

function addEventVisits(visits: ChapterVisit[], events: TimelineEntry[]) {
  for (const entry of events) {
    if (entry.isFlashback) continue
    if (entry.kind === 'body-location')
      addVisit(visits, {
        sequence: entry.sequence,
        location: entry.location || entry.label,
        detail: entry.detail,
        subject: 'body',
        certainty: entry.certainty,
      })
    if (entry.kind === 'consciousness-location')
      addVisit(visits, {
        sequence: entry.sequence,
        location: entry.location ? `${entry.location} · ${entry.label}` : entry.label,
        detail: entry.detail,
        subject: 'consciousness',
        certainty: entry.certainty,
      })
  }
}

export function buildChapterTrajectory({
  timeline,
  character,
  jsonCharacter,
  chapters,
  locationPaths,
}: TrajectorySources): ChapterTrajectory[] {
  // A flashback revealed in a chapter is not a present-time position in that
  // chapter. It stays in the event index but must not move the character there.
  const chapterNumbers = new Set(
    timeline.flatMap((entry) =>
      entry.chapter === null || entry.isFlashback ? [] : [entry.chapter],
    ),
  )
  const identifiers = new Set([jsonCharacter.id, character?.slug].filter(Boolean))
  const catalogueEvents = new Map<number, CatalogEvent[]>()

  for (const chapter of chapters) {
    const matchingEvents = (chapter.timeline || []).filter(
      (event) =>
        !event.isFlashback &&
        (event.charactersInvolved || []).some((id: string) => identifiers.has(id)),
    )
    if (matchingEvents.length) {
      catalogueEvents.set(chapter.number, matchingEvents)
      chapterNumbers.add(chapter.number)
    }
  }

  return [...chapterNumbers]
    .sort((a, b) => a - b)
    .map((chapter): ChapterTrajectory => {
      const events = timeline.filter((entry) => entry.chapter === chapter)
      const visits: ChapterVisit[] = []

      for (const [index, event] of (catalogueEvents.get(chapter) || []).entries()) {
        if (!event.location) continue
        addVisit(visits, {
          sequence: index + 1,
          location: event.location,
          detail: event.event,
          subject: 'character',
          certainty: 'CONFIRMED',
        })
      }

      addEventVisits(visits, events)
      // A temporal presence covering the whole chapter is a valid position even if no move starts there.
      if (!visits.length) {
        const context = { character, locationPaths }
        addBodyPosition(visits, chapter, context)
        addOccupiedPosition(visits, chapter, context)
      }

      if (!visits.length)
        visits.push({
          sequence: 0,
          location: 'Position inconnue',
          detail: 'Aucune source ne permet de situer précisément le personnage dans ce chapitre.',
          subject: 'character',
          certainty: 'UNKNOWN',
        })

      visits.sort((a, b) => a.sequence - b.sequence)
      const isMovement = visits.some(
        (visit, index) =>
          index > 0 &&
          visit.subject === visits[index - 1].subject &&
          visit.location !== visits[index - 1].location,
      )
      return { chapter, visits, events, isMovement }
    })
}
