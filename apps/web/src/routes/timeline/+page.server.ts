import { archiveReferences } from './archiveReferences.server'
import { visibleLanes } from './lanes.server'
import { loadIllustrator } from './timelineArt.server'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { localizedLoad } from '$lib/server/localized-load'
import { prisma } from '$lib/server/db'
import { readDataFile } from '$lib/server/data-files'
import { parsePathname } from '$lib/i18n/config'
import { parseStoryline } from '$lib/reading/storylines'
import { readingWindow, visibleReadingTimeline } from '$lib/server/reading'
import { readSpoilerLimit } from '$lib/server/spoiler'
import type { PageServerLoad } from './$types'

interface AbilityUseRow {
  id: string
  chapter: number
  eventTitle?: string
  abilityId: string
  userId: string
  status: 'ACTIVATED' | 'MAINTAINED' | 'REVEALED' | 'FAILED' | 'PREVENTED' | 'EXPLAINED'
  occursOnBlackWhale: boolean
  note: string
}

interface AbilityRow {
  id: string
  name: string
}

interface CuratedEventRow {
  chapter: number
  summary: string
  id: string
  title: string
  modifiedAt: string
}

async function loadTimelineStory(url: URL, cap: number | undefined) {
  const id = parseStoryline(url.searchParams.get('story'))
  if (!id) return null

  const { chapter } = await readingWindow(id, url.searchParams.get('chapter'), cap)
  const { title, eventIds } = await visibleReadingTimeline(
    id,
    chapter,
    parsePathname(url.pathname).locale,
  )
  return { context: { id, chapter, title } as const, eventIds }
}

export const load: PageServerLoad = localizedLoad(
  async ({ cookies, url }: Parameters<PageServerLoad>[0]) => {
    const cap = readSpoilerLimit(cookies)
    const story = await loadTimelineStory(url, cap)
    const maxChapter = story?.context.chapter ?? cap
    const eventFilter = {
      occursOnBlackWhale: true,
      ...(story ? { sourceId: { in: story.eventIds } } : {}),
    }

    // Fetch all chapters with their events, filtered by spoiler limit
    const [chapters, uses, abilities, curatedEvents, illustrate, places] = await Promise.all([
      prisma.chapter.findMany({
        where: {
          ...(maxChapter !== undefined ? { number: { lte: maxChapter } } : {}),
          events: { some: eventFilter },
        },
        orderBy: { number: 'asc' },
        include: {
          events: {
            where: eventFilter,
            orderBy: { sequence: 'asc' },
          },
        },
      }),
      readDataFile<AbilityUseRow[]>('abilities/uses.json'),
      readDataFile<AbilityRow[]>('abilities/abilities.json'),
      readDataFile<CuratedEventRow[]>('events/events.json'),
      loadIllustrator(),
      prisma.location.findMany({
        where:
          maxChapter === undefined
            ? {}
            : { firstVisibleEvent: { chapter: { number: { lte: maxChapter } } } },
        select: { id: true, slug: true, name: true },
      }),
    ])

    const byId = new Map(places.map((place) => [place.id, place]))
    const bySlug = new Map(places.map((place) => [place.slug, place]))
    function eventPlace(id?: string | null, slug?: string) {
      const place = byId.get(id ?? '') ?? bySlug.get(slug ?? '')
      return place ? { slug: place.slug, name: place.name } : null
    }
    function describeScene(source: CuratedEventRow | undefined, id: string | null) {
      const details = illustrate(source)
      if (!details) return { art: null, stops: undefined, place: eventPlace(id) }
      const { groups, ...art } = details
      const stops = groups?.map((group) => ({
        ids: group.ids,
        action: group.action,
        room: group.room,
        space: group.space,
        place: eventPlace(null, group.location),
      }))
      return { art, stops, place: groups ? null : eventPlace(id, art.location) }
    }
    const abilityNames = new Map(abilities.map((ability) => [ability.id, ability.name]))
    const curatedById = new Map(curatedEvents.map((event) => [event.id, event]))
    const curatedByTitle = new Map(curatedEvents.map((event) => [event.title, event]))
    const visibleUses = uses
      .filter((use) => use.occursOnBlackWhale)
      .filter((use) => maxChapter === undefined || use.chapter <= maxChapter)
      .map((use) => ({ ...use, abilityName: abilityNames.get(use.abilityId) ?? use.abilityId }))

    const enrichedChapters = chapters.map((chapter) => ({
      ...chapter,
      abilityUses: story
        ? []
        : visibleUses.filter((use) => use.chapter === chapter.number && !use.eventTitle),
      events: chapter.events
        .filter((event) => {
          // Older databases also contain chapter placeholders and superseded scene titles.
          const sourceId = event.sourceId ?? curatedByTitle.get(event.title)?.id
          return sourceId && curatedById.has(sourceId) && readableEvent(sourceId, maxChapter)
        })
        .map((event) => {
          const source = event.sourceId
            ? curatedById.get(event.sourceId)
            : curatedByTitle.get(event.title)
          return {
            ...event,
            ...describeScene(source, event.locationId),
            publicId: event.sourceId ?? source?.id ?? null,
            modifiedAt: source?.modifiedAt ?? '2026-11-13',
            abilityUses: visibleUses.filter(
              (use) => use.chapter === chapter.number && use.eventTitle === event.title,
            ),
          }
        }),
    }))

    const visibleIds = new Set<string>(
      enrichedChapters.flatMap((c) => c.events.flatMap((e) => (e.publicId ? [e.publicId] : []))),
    )
    const last = enrichedChapters.at(-1)?.number ?? 0
    return {
      parallel: await visibleLanes(last, parsePathname(url.pathname).locale, visibleIds),
      chapters: enrichedChapters,
      references: archiveReferences(curatedEvents, enrichedChapters, {
        limit: maxChapter,
        storyline: !!story,
      }),
      spoilerLimit: cap,
      storyline: story?.context ?? null,
      modifiedAt: enrichedChapters
        .flatMap((chapter) => chapter.events)
        .reduce(
          (latest, event) => (event.modifiedAt > latest ? event.modifiedAt : latest),
          '1970-01-01',
        ),
    }
  },
)
