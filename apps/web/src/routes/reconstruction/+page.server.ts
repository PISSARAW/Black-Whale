import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { readSpoilerLimit } from '$lib/server/spoiler'
import { publicCharacterWhere } from '$lib/server/character-visibility'
import { resolveReconstructionSources } from '$lib/reconstruction/sourceView'
import {
  attachCatalogEventCitations,
  sourceIdsByEvent,
  type CatalogEventCitation,
} from '$lib/reconstruction/eventSources'
import {
  capPresenceEnds,
  locationSpoilerWhere,
  presenceSpoilerWhere,
  sourceSpoilerWhere,
  visibleSourceIds,
  worldEventSpoilerWhere,
} from '$lib/reconstruction/serverProjection'
import { catalogSceneLocation, type CatalogChapterScenes } from '$lib/reconstruction/sceneLocation'
import { readDataFile } from '$lib/server/data-files'
import type { PageServerLoad } from './$types'
import { log, describeError } from '@black-whale/archive/server/log'

export const load: PageServerLoad = localizedLoad(
  async ({ cookies }: Parameters<PageServerLoad>[0]) => {
    const maxChapter = readSpoilerLimit(cookies)

    // Chapter anchors created for references have no narrative ordinal or cast.
    const scene = { occursOnBlackWhale: true, ordinal: { not: null } }
    try {
      const characterWhere = await publicCharacterWhere(maxChapter)
      const chapters = await prisma.chapter.findMany({
        where: {
          ...(maxChapter !== undefined ? { number: { lte: maxChapter } } : {}),
          events: { some: scene },
        },
        orderBy: { number: 'asc' },
        include: {
          events: {
            where: scene,
            orderBy: { sequence: 'asc' },
          },
        },
      })

      const [catalogChapters, catalogEvents] = await Promise.all([
        readDataFile<CatalogChapterScenes[]>('chapters/chapters.json'),
        readDataFile<CatalogEventCitation[]>('events/events.json'),
      ])
      const events = chapters.flatMap((chapter) => chapter.events)
      const eventIds = events.map((event) => event.id)
      const [worldEvents, presences, locations, participations, participantCharacters] =
        await Promise.all([
          prisma.worldEventRecord.findMany({
            where: worldEventSpoilerWhere(maxChapter),
            orderBy: { ordinal: 'asc' },
          }),
          prisma.presence.findMany({
            where: presenceSpoilerWhere(maxChapter, characterWhere),
            select: {
              id: true,
              entityId: true,
              locationId: true,
              precision: true,
              certainty: true,
              sources: {
                where: sourceSpoilerWhere(maxChapter),
                select: { id: true, chapterNumber: true, page: true, description: true },
              },
              body: {
                select: {
                  label: true,
                  character: { select: { id: true, canonicalName: true } },
                },
              },
              fromEvent: {
                select: {
                  id: true,
                  ordinal: true,
                  sequence: true,
                  chapter: { select: { number: true } },
                },
              },
              untilEvent: {
                select: {
                  id: true,
                  ordinal: true,
                  sequence: true,
                  chapter: { select: { number: true } },
                },
              },
            },
          }),
          prisma.location.findMany({
            where: locationSpoilerWhere(maxChapter),
            select: {
              id: true,
              slug: true,
              name: true,
              type: true,
              parentLocationId: true,
              mapElementId: true,
            },
          }),
          prisma.eventParticipation.findMany({
            where: {
              eventId: { in: eventIds },
              participantType: { in: ['CHARACTER', 'BODY'] },
            },
            select: {
              eventId: true,
              participantId: true,
              participantType: true,
              participationType: true,
            },
          }),
          prisma.character.findMany({
            where: characterWhere,
            select: {
              id: true,
              canonicalName: true,
              originalBody: { select: { id: true } },
            },
          }),
        ])

      const visibleLocationIds = new Set(locations.map(({ id }) => id))
      const visiblePresenceRows = capPresenceEnds(presences, maxChapter).map((presence) =>
        presence.locationId && !visibleLocationIds.has(presence.locationId)
          ? { ...presence, locationId: null }
          : presence,
      )
      const referencedSourceIds = [
        ...worldEvents.flatMap((event) => event.sourceIds),
        ...visiblePresenceRows.flatMap((presence) => presence.sources.map((source) => source.id)),
      ]
      const sourceRecords = referencedSourceIds.length
        ? await prisma.source.findMany({
            where: { id: { in: [...new Set(referencedSourceIds)] } },
            select: { id: true, chapterNumber: true, page: true, description: true },
          })
        : []
      const sourceIsVisible = visibleSourceIds(sourceRecords, maxChapter)
      const visibleWorldEvents = worldEvents.map((event) => ({
        ...event,
        sourceIds: event.sourceIds.filter(sourceIsVisible),
      }))
      const eventSourceIds = sourceIdsByEvent(chapters, visibleWorldEvents, visiblePresenceRows)
      const citationRecords = attachCatalogEventCitations({
        catalog: catalogEvents,
        events,
        sourceIds: eventSourceIds,
        records: sourceRecords,
        maxChapter,
      })
      const sources = resolveReconstructionSources(
        [...referencedSourceIds.filter(sourceIsVisible), ...Object.values(eventSourceIds).flat()],
        citationRecords,
      )

      const locationSlugs = Object.fromEntries(
        locations.map((location) => [location.id, location.slug]),
      )
      const locationIds = new Map(locations.map((location) => [location.slug, location.id]))
      const locatedChapters = chapters.map((chapter) => ({
        ...chapter,
        events: chapter.events.map((event) => {
          if (event.locationId && visibleLocationIds.has(event.locationId)) return event
          const slug = catalogSceneLocation({
            chapterNumber: chapter.number,
            eventTitle: event.title,
            chapters: catalogChapters,
          })
          return { ...event, locationId: slug ? (locationIds.get(slug) ?? null) : null }
        }),
      }))

      const byCharacterId = new Map(
        participantCharacters.map((character) => [character.id, character]),
      )
      const byBodyId = new Map(
        participantCharacters
          .filter((character) => character.originalBody)
          .map((character) => [character.originalBody!.id, character]),
      )
      const sceneCharacters = participations.flatMap((participation) => {
        const character =
          participation.participantType === 'BODY'
            ? byBodyId.get(participation.participantId)
            : byCharacterId.get(participation.participantId)
        return character?.originalBody
          ? [
              {
                eventId: participation.eventId,
                characterId: character.id,
                bodyId: character.originalBody.id,
                canonicalName: character.canonicalName,
                participationType: participation.participationType,
              },
            ]
          : []
      })

      // A movement beginning with the event is direct evidence that the person
      // is in the scene even when its older participation row has not yet been
      // backfilled. Merge those records without duplicating explicit cast data.
      const sceneCharacterKeys = new Set(
        sceneCharacters.map((character) => `${character.eventId}:${character.characterId}`),
      )
      for (const presence of visiblePresenceRows) {
        const character = presence.body?.character
        if (!character) continue
        const key = `${presence.fromEvent.id}:${character.id}`
        if (sceneCharacterKeys.has(key)) continue
        sceneCharacterKeys.add(key)
        sceneCharacters.push({
          eventId: presence.fromEvent.id,
          characterId: character.id,
          bodyId: presence.entityId,
          canonicalName: character.canonicalName,
          participationType: 'ACTIVE',
        })
      }

      return {
        chapters: locatedChapters,
        worldEvents: visibleWorldEvents,
        presences: visiblePresenceRows,
        sceneCharacters,
        locationSlugs,
        locations,
        sources,
        sourceIdsByEvent: eventSourceIds,
        spoilerLimit: maxChapter,
      }
    } catch (err: unknown) {
      // The details stay in the log: Prisma and engine messages name tables,
      // columns and internals no visitor should read.
      log.error('Failed to load reconstruction:', describeError(err))
      return {
        error: 'reconstruction-unavailable',
        chapters: [],
        worldEvents: [],
        presences: [],
        sceneCharacters: [],
        locationSlugs: {},
        locations: [],
        sources: [],
        sourceIdsByEvent: {} as Record<string, string[]>,
        spoilerLimit: maxChapter,
      }
    }
  },
)
