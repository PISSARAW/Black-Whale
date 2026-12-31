export type TimelineEntry = {
  chapter: number | null
  sequence: number
  kind:
    'body-location' | 'body-state' | 'consciousness-state' | 'consciousness-location' | 'appearance'
  label: string
  detail?: string | null
  location?: string | null
  certainty?: string | null
  untilChapter?: number | null
  isFlashback?: boolean
  occurredAtLabel?: string | null
}

export type ChapterVisit = {
  sequence: number
  location: string
  detail?: string | null
  subject: 'body' | 'consciousness' | 'character'
  certainty?: string | null
}

export type ChapterTrajectory = {
  chapter: number
  visits: ChapterVisit[]
  events: TimelineEntry[]
  isMovement: boolean
}

export interface EventRecord {
  summary?: string | null
  title?: string | null
  sequence: number
  chapter: { number: number }
  isFlashback?: boolean
  occurredAtLabel?: string | null
}

export interface EventBoundary {
  chapter: { number: number }
}

export interface LocationRecord {
  id: string
  slug?: string
  name: string
  parentLocationId?: string | null
}

export interface PresenceRecord {
  fromEvent: EventRecord
  untilEvent?: EventBoundary | null
  location?: LocationRecord | null
  certainty?: string | null
}

export interface StateRecord {
  state: string
  fromEvent: EventRecord
  untilEvent?: EventBoundary | null
}

export interface BodyRecord {
  id?: string
  label?: string | null
  character?: { canonicalName: string } | null
  presences?: PresenceRecord[]
  states?: StateRecord[]
}

export interface OccupancyRecord {
  bodyId?: string
  body?: BodyRecord | null
  fromEvent: EventRecord
  untilEvent?: EventBoundary | null
  certainty?: string | null
}

export interface CharacterTimelineRecord {
  slug?: string | null
  originalBody?: BodyRecord | null
  originalConsciousness?: {
    states?: StateRecord[]
    occupancies?: OccupancyRecord[]
  } | null
}

export interface CatalogAppearance {
  chapter: number
  status: string
  title?: string | null
}

export interface CatalogTimelineCharacter {
  id?: string
  mangaAppearances?: CatalogAppearance[]
}

export interface CatalogEvent {
  event?: string | null
  location?: string | null
  isFlashback?: boolean
  charactersInvolved?: string[]
}

export interface CatalogChapter {
  number: number
  timeline?: CatalogEvent[]
}

export interface ApparentBodyRecord {
  body?: BodyRecord | null
  fromEvent: EventRecord
  untilEvent?: EventBoundary | null
}

export const eventDetail = (event?: { summary?: string | null; title?: string | null } | null) =>
  event?.summary || event?.title || null

export function buildLocationPaths(locations: LocationRecord[]) {
  const byId = new Map(locations.map((location) => [location.id, location]))
  const paths = new Map<string, string>()
  const resolve = (location?: LocationRecord | null): string => {
    if (!location) return 'Position inconnue'
    if (paths.has(location.id)) return paths.get(location.id)!
    const parent = location.parentLocationId ? byId.get(location.parentLocationId) : null
    const path =
      parent && parent.id !== 'black-whale-1'
        ? `${resolve(parent)} › ${location.name}`
        : location.name
    paths.set(location.id, path)
    return path
  }
  for (const location of locations) resolve(location)
  return paths
}

export const presenceLocation = (
  presence: PresenceRecord | null | undefined,
  paths: Map<string, string>,
) => (presence?.location ? paths.get(presence.location.id) || presence.location.name : null)

export const activeAtChapter = (
  record: { fromEvent: EventBoundary; untilEvent?: EventBoundary | null },
  chapter: number,
) => {
  const from = record.fromEvent.chapter.number
  const until = record.untilEvent?.chapter.number ?? Number.POSITIVE_INFINITY
  return from <= chapter && chapter <= until
}
