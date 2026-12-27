import { voyagePath } from '$lib/server/voyageNotes'
import { readableEvent } from '$lib/server/eventReveals'
import { error } from '@sveltejs/kit'
import { localizedLoad } from '$lib/server/localized-load'
import { readDataFile } from '$lib/server/data-files'
import { readingBacklink } from '$lib/server/reading'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { resolveTierSlug } from '$lib/components/map/projection/tierAnchors'
import { prisma } from '$lib/server/db'
import type { PageServerLoad } from './$types'

const legacyEventIds = new Map([
  ['ch-406-halkenburg-s-body-dies', 'ch-404-halkenburg-s-body-dies'],
  [
    'ch-405-chrollo-searches-the-funeral-procession',
    'ch-406-chrollo-searches-the-funeral-procession',
  ],
])

interface SourceRef {
  chapterId: string
  note?: string
}

interface CuratedEvent {
  id: string
  chapter: number
  chapterTitle: string
  sequence: number
  title: string
  legacyTitles?: string[]
  summary?: string
  occurredAtLabel?: string
  occursOnBlackWhale?: boolean
  modifiedAt: string
  sources: SourceRef[]
}

interface AbilityUse {
  id: string
  chapter: number
  eventTitle?: string
  abilityId: string
  userId: string
  status: string
  note: string
}

interface NamedRecord {
  id: string
  name?: string
  canonicalName?: string
}

interface ChapterScenes {
  number: number
  timeline?: { event: string; locationId?: string }[]
}

async function sceneLocation(event: CuratedEvent) {
  const chapters = await readDataFile<ChapterScenes[]>('chapters/chapters.json')
  const titles = new Set([event.title, ...(event.legacyTitles ?? [])])
  return chapters
    .find(({ number }) => number === event.chapter)
    ?.timeline?.find((scene) => titles.has(scene.event))?.locationId
}

async function loadDatabaseContext(event: CuratedEvent, spoilerLimit?: number) {
  const databaseEvent = await prisma.narrativeEvent.findUnique({
    where: { sourceId: event.id },
    include: { chapter: true, participations: true },
  })
  const participantIds = [
    ...new Set(databaseEvent?.participations.map((entry) => entry.participantId) ?? []),
  ]
  const locationKey = databaseEvent?.locationId
    ? { id: databaseEvent.locationId }
    : { slug: databaseEvent ? await sceneLocation(event) : undefined }
  const [location, participantCharacters] = await Promise.all([
    locationKey.id || locationKey.slug
      ? prisma.location.findUnique({
          where: {
            ...locationKey,
            ...(spoilerLimit === undefined
              ? {}
              : { firstVisibleEvent: { chapter: { number: { lte: spoilerLimit } } } }),
          },
        })
      : null,
    participantIds.length
      ? prisma.character.findMany({
          where: { id: { in: participantIds }, ...(await publicCharacterWhere(spoilerLimit)) },
          select: { slug: true, canonicalName: true },
        })
      : [],
  ])

  return { databaseEvent, location, participantCharacters }
}

export const load: PageServerLoad = localizedLoad(
  async ({ params, cookies }: Parameters<PageServerLoad>[0]) => {
    const [events, uses, abilities, characters] = await Promise.all([
      readDataFile<CuratedEvent[]>('events/events.json'),
      readDataFile<AbilityUse[]>('abilities/uses.json'),
      readDataFile<NamedRecord[]>('abilities/abilities.json'),
      readDataFile<NamedRecord[]>('characters/characters.json'),
    ])
    const spoilerLimit = readSpoilerLimit(cookies)
    const id = legacyEventIds.get(params.slug) ?? params.slug
    const event = events.find(
      (candidate) => candidate.id === id && candidate.chapter <= (spoilerLimit ?? Infinity),
    )
    if (!event || !readableEvent(event.id, spoilerLimit)) throw error(404, 'Event not found')

    const [{ databaseEvent, location, participantCharacters }, recapHref] = await Promise.all([
      loadDatabaseContext(event, spoilerLimit),
      readingBacklink(event.id, event.chapter),
    ])
    const characterById = new Map(characters.map((character) => [character.id, character]))
    const abilityById = new Map(abilities.map((ability) => [ability.id, ability]))
    const eventUses = uses
      .filter(
        (use) =>
          use.eventTitle === event.title &&
          (spoilerLimit === undefined || use.chapter <= spoilerLimit),
      )
      .map((use) => ({
        ...use,
        abilityName: abilityById.get(use.abilityId)?.name ?? use.abilityId,
        userName: characterById.get(use.userId)?.canonicalName ?? use.userId,
      }))

    return {
      event,
      recapHref,
      chapterHref: voyagePath(event.chapter),
      chronology: databaseEvent
        ? {
            databaseId: databaseEvent.id,
            ordinal: databaseEvent.ordinal,
            occurredAtLabel: databaseEvent.occurredAtLabel,
            occurredAtBasis: databaseEvent.occurredAtBasis,
            occurredAtSource: databaseEvent.occurredAtSource,
          }
        : null,
      mapHref: eventMapHref(databaseEvent, location),
      location: location && { id: location.slug, name: location.name },
      participants: participantCharacters.map((character) => ({
        id: character.slug,
        name: character.canonicalName,
      })),
      uses: eventUses,
    }
  },
)

function eventMapHref(
  event: Awaited<ReturnType<typeof loadDatabaseContext>>['databaseEvent'],
  location: Awaited<ReturnType<typeof loadDatabaseContext>>['location'],
) {
  if (!event?.occursOnBlackWhale) return null
  return mapHref(
    event.id,
    location && {
      ...location,
      parentLocationId: location.parentLocationId ?? undefined,
      mapElementId: location.mapElementId ?? undefined,
    },
  )
}

function mapHref(eventId: string, location: Parameters<typeof resolveTierSlug>[0]) {
  const params = new URLSearchParams({ eventId })
  const tier = resolveTierSlug(location, new Map())
  if (tier && location) {
    params.set('tier', tier)
    if (location.slug !== tier) params.set('location', location.slug)
  }
  return `/ship?${params}`
}
