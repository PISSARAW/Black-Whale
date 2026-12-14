import { readableFilms, filmPath } from '$lib/cinema/catalog'
import type { Locale } from '$lib/i18n/config'
import {
  MORENA_STORY,
  firstReadingChapter,
  parallelLanes,
  recapPath,
  storylines,
  timelinePath,
  type ReadingSelection,
  type Storyline,
} from '$lib/reading/storylines'
import { MORENA_MODE_CHAPTER, TOUR_MODE_PATHS } from '$lib/tour/modePaths'
import { readDataFile } from './data-files'
import { parseSpoilerChapter } from './spoiler'

type Copy = Record<Locale, string>
type KnowledgeState = 'reported' | 'inferred' | 'observed' | 'reader'

interface ReadingChapter {
  event: string
  title: Copy
  recap: Copy
  knowledge?: ReadingKnowledge[]
  relation?: { from: string; to: string; label: Copy; thread?: string }
  intersection?: string
  parallelStory?: Storyline
}

interface ReadingKnowledge {
  actor: string | null
  state: KnowledgeState
  fact: Copy
  factId?: string
  source?: { scene: string; label: Copy }
}

interface ChapterScenes {
  number: number
  timeline?: { event: string }[]
}

interface CanonEvent {
  id: string
  chapter: number
  sequence: number
  sources: { chapterId: string }[]
}

interface ReadingStory {
  title: Copy
  actors: Record<string, string | Copy>
  chapters: ReadingChapter[]
}

export async function readingWindow(
  story: ReadingSelection,
  requested: string | null,
  cap: number | undefined,
) {
  const catalog = await readDataFile<{ number: number }[]>('chapters/chapters.json')
  const latest = Math.max(...catalog.map(({ number }) => number))
  const max = Math.min(cap ?? latest, latest)
  const fallback = cap === undefined ? firstReadingChapter(story) - 1 : max
  return { max, chapter: Math.min(parseSpoilerChapter(requested) ?? fallback, max) }
}

export function readingChapterOptions(story: ReadingSelection, max: number) {
  const first = firstReadingChapter(story)
  const options = Array.from({ length: Math.max(0, max - first + 1) }, (_, index) => first + index)
  return { first, options }
}

function readStory(story: Storyline) {
  return readDataFile<ReadingStory>(`reading/${story}.json`)
}

async function readingSources(storyId: Storyline) {
  const [story, canon, chapterCatalog] = await Promise.all([
    readStory(storyId),
    readDataFile<CanonEvent[]>('events/events.json'),
    readDataFile<ChapterScenes[]>('chapters/chapters.json'),
  ])
  const events = new Map(canon.map((event) => [event.id, event]))
  return { story, events, chapterCatalog }
}

function sourcedEvent(events: Map<string, CanonEvent>, id: string) {
  const event = events.get(id)
  if (!event?.sources.some(({ chapterId }) => chapterId === `ch-${event.chapter}`)) {
    throw new Error(`Missing canonical source for ${id}`)
  }
  return event
}

function visibleSteps(sources: Awaited<ReturnType<typeof readingSources>>, chapter: number) {
  const { story, events } = sources
  return story.chapters
    .map((step) => ({ step, event: sourcedEvent(events, step.event) }))
    .filter(({ event }) => event.chapter <= chapter)
    .sort((a, b) => a.event.chapter - b.event.chapter || a.event.sequence - b.event.sequence)
}

export async function visibleReadingTimeline(storyId: Storyline, chapter: number, locale: Locale) {
  const sources = await readingSources(storyId)
  const eventIds = visibleSteps(sources, chapter)
    .flatMap(({ step, event }) => (step.intersection ? [event.id, step.intersection] : [event.id]))
    .filter((id) => sourcedEvent(sources.events, id).chapter <= chapter)

  return {
    title: eventIds.length ? sources.story.title[locale] : null,
    eventIds: [...new Set(eventIds)],
  }
}

function actorName(actor: string, context: ChapterContext) {
  const name = context.story.actors[actor]
  if (!name) throw new Error(`Missing reading actor ${actor}`)
  return typeof name === 'string' ? name : name[context.locale]
}

interface ChapterContext {
  story: ReadingStory
  events: Map<string, CanonEvent>
  chapterCatalog: ChapterScenes[]
  locale: Locale
  timelineHref: string
  limit: number
}

function localizeRelation(relation: ReadingChapter['relation'], context: ChapterContext) {
  if (!relation) return null
  return {
    from: actorName(relation.from, context),
    to: actorName(relation.to, context),
    label: relation.label[context.locale],
    thread: relation.thread ?? 'main',
  }
}

function knowledgeSource(
  item: ReadingKnowledge,
  event: CanonEvent,
  options: {
    context: ChapterContext
    step: ReadingChapter
  },
) {
  const { context, step } = options
  const { locale, chapterCatalog, timelineHref } = context
  if (!item.source) {
    return { kind: 'event' as const, label: step.title[locale], href: `/events/${event.id}` }
  }

  const chapter = chapterCatalog.find(({ number }) => number === event.chapter)
  if (!chapter?.timeline?.some(({ event: title }) => title === item.source?.scene)) {
    throw new Error(`Missing chapter scene for ${event.id}: ${item.source.scene}`)
  }
  return {
    kind: 'chapter' as const,
    label: item.source.label[locale],
    href: `${timelineHref}#chapter-${event.chapter}`,
  }
}

function knowledgeEdges(step: ReadingChapter, event: CanonEvent, context: ChapterContext) {
  return (step.knowledge ?? []).map((item, index) => {
    if ((item.state === 'reader') !== (item.actor === null)) {
      throw new Error(`Invalid reader-only knowledge attribution for ${event.id}`)
    }
    const source = knowledgeSource(item, event, { context, step })
    return {
      id: `${event.id}-${index + 1}`,
      factId: item.factId ?? null,
      chapter: event.chapter,
      actor: item.actor ? { id: item.actor, name: actorName(item.actor, context) } : null,
      state: item.state,
      fact: item.fact[context.locale],
      source,
    }
  })
}

function localizedChapter(step: ReadingChapter, event: CanonEvent, context: ChapterContext) {
  const { events, locale, limit } = context
  const href = `/events/${event.id}`
  const intersection = step.intersection && sourcedEvent(events, step.intersection)

  return {
    number: event.chapter,
    href,
    title: step.title[locale],
    recap: step.recap[locale],
    knowledge: knowledgeEdges(step, event, context).map(({ actor, state, fact, source }) => ({
      actor: actor?.name ?? null,
      state,
      fact,
      href: source.href,
    })),
    relation: localizeRelation(step.relation, context),
    intersection:
      intersection && intersection.chapter <= limit
        ? {
            eventHref: `/events/${intersection.id}`,
            storyHref: step.parallelStory ? recapPath(step.parallelStory, limit) : null,
          }
        : null,
  }
}

function readingExperiences(storyId: Storyline, chapter: number) {
  if (storyId !== MORENA_STORY) return { filmHref: null, gameHref: null, mapHref: null }

  const film = readableFilms(chapter).find(({ slug }) => slug === 'morenas-game')
  return {
    filmHref: film ? filmPath(film) : null,
    gameHref: chapter >= MORENA_MODE_CHAPTER ? TOUR_MODE_PATHS.morena : null,
    mapHref: chapter >= 409 ? '/ship?tier=tier-2&location=t2-vip&positions=0' : null,
  }
}

export async function loadReading(storyId: Storyline, chapter: number, locale: Locale) {
  if (chapter < storylines[storyId].first) return null

  const sources = await readingSources(storyId)
  const timelineHref = timelinePath(storyId, chapter)
  const context = { ...sources, locale, limit: chapter, timelineHref }
  const chapters = visibleSteps(sources, chapter).map(({ step, event }) =>
    localizedChapter(step, event, context),
  )

  return {
    title: sources.story.title[locale],
    chapters,
    timelineHref,
    ...readingExperiences(storyId, chapter),
    nextChapter: chapter + 1,
  }
}

export async function visibleReadingKnowledge(storyId: Storyline, chapter: number, locale: Locale) {
  const sources = await readingSources(storyId)
  const context = {
    ...sources,
    locale,
    limit: chapter,
    timelineHref: timelinePath(storyId, chapter),
  }
  return visibleSteps(sources, chapter).flatMap(({ step, event }) =>
    knowledgeEdges(step, event, context).map(
      (edge) =>
        ({
          ...edge,
          eventId: event.id,
          id: `${storyId}-${edge.id}`,
          story: storyId,
          storyLabel: storylines[storyId][locale],
        }) as const,
    ),
  )
}

export async function readingBacklink(eventId: string, chapter: number) {
  const storyIds = Object.keys(storylines) as Storyline[]
  const candidates = storyIds.filter((id) => storylines[id].first <= chapter)
  const stories = await Promise.all(candidates.map(readStory))
  const primary = stories.findIndex((story) =>
    story.chapters.some(({ event }) => event === eventId),
  )
  const index =
    primary >= 0
      ? primary
      : stories.findIndex((story) =>
          story.chapters.some(({ intersection }) => intersection === eventId),
        )

  return index < 0 ? null : recapPath(candidates[index], chapter)
}

interface ParallelEvent {
  id: string
  chapter: number
  title: string
  href: string
}

interface ParallelCrossing {
  key: string
  chapter: number
  from: ParallelEvent
  to: ParallelEvent
}

interface ParallelRow {
  chapter: number
  lanes: Record<Storyline, ParallelEvent[]>
  crossings: ParallelCrossing[]
}

interface ParallelStep {
  event: ParallelEvent
  relatedId: string | undefined
  relatedStory: Storyline | undefined
}

async function parallelSteps(
  storyId: Storyline,
  chapter: number,
  locale: Locale,
): Promise<ParallelStep[]> {
  const sources = await readingSources(storyId)
  return visibleSteps(sources, chapter).map(({ step, event }) => ({
    event: {
      id: event.id,
      chapter: event.chapter,
      title: step.title[locale],
      href: `/events/${event.id}`,
    },
    relatedId: step.parallelStory ? step.intersection : undefined,
    relatedStory: step.parallelStory,
  }))
}

function parallelRow(rows: Map<number, ParallelRow>, chapter: number) {
  const existing = rows.get(chapter)
  if (existing) return existing

  const row: ParallelRow = {
    chapter,
    lanes: { 'nen-classes': [], 'mafia-war': [], [MORENA_STORY]: [] },
    crossings: [],
  }
  rows.set(chapter, row)
  return row
}

type ParallelSources = Map<Storyline, Map<string, ParallelStep>>

function addParallelCrossings(rows: Map<number, ParallelRow>, sources: ParallelSources) {
  const seen = new Set<string>()
  for (const [story, steps] of sources) {
    for (const { event, relatedId, relatedStory } of steps.values()) {
      if (!relatedStory || !relatedId || relatedStory === story) continue
      const related = sources.get(relatedStory)?.get(relatedId)?.event
      if (!related) continue

      const key = [event.id, related.id].sort().join(':')
      if (seen.has(key)) continue
      seen.add(key)
      // Both ends must be available to the reader. A link spanning two chapters
      // is displayed in the row where its later occurrence is revealed.
      const chapter = Math.max(event.chapter, related.chapter)
      parallelRow(rows, chapter).crossings.push({ key, chapter, from: event, to: related })
    }
  }
}

export async function loadParallelTimeline(chapter: number, locale: Locale) {
  const entries = await Promise.all(
    parallelLanes.map(async (id) => [id, await parallelSteps(id, chapter, locale)] as const),
  )
  const rows = new Map<number, ParallelRow>()
  const sources: ParallelSources = new Map()

  for (const [story, steps] of entries) {
    sources.set(story, new Map(steps.map((step) => [step.event.id, step])))
    for (const { event } of steps) parallelRow(rows, event.chapter).lanes[story].push(event)
  }
  addParallelCrossings(rows, sources)

  return [...rows.values()].sort((a, b) => a.chapter - b.chapter)
}
