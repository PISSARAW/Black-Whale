import { describe, expect, it, vi } from 'vitest'
import type { Locale } from '$lib/i18n/config'
import { readDataFile } from './data-files'
import { publicText } from '$lib/i18n/publicText'
import { load as loadTimeline } from '../../routes/timeline/+page.server'
import { load as loadEvent } from '../../routes/events/[slug]/+page.server'

const { findChapters, findEvent } = vi.hoisted(() => ({
  findChapters: vi.fn(),
  findEvent: vi.fn(),
}))
vi.mock('$lib/server/db', () => ({
  prisma: {
    chapter: { findMany: findChapters },
    location: { findMany: async () => [] },
    narrativeEvent: { findUnique: findEvent },
  },
}))

const DEPARTURE = 'ch-359-ship-departs'
const CORRECTION = 'ch-374-thirty-seven-and-a-half-hours-out-of-port'
const ANNOUNCEMENT = 'ch-340-kakin-announces-the-dark-continent-expedition'

type ArchiveRecord = {
  title: string
  localizedContent?: Record<string, string>
}

const notice =
  await readDataFile<Array<{ id: string; title: string; timeline: Array<{ event: string }> }>>(
    'chapters/chapters.json',
  )
const events = await readDataFile<
  Array<{
    id: string
    title: string
    summary: string
    chapter: number
    chapterTitle: string
    modifiedAt: string
  }>
>('events/events.json')

function request(locale: Locale, path: string, slug?: string) {
  return {
    cookies: { get: () => undefined },
    url: new URL(`${locale === 'fr' ? '/fr' : ''}${path}`, 'https://exploreblackwhale.com'),
    params: { slug },
  } as never
}

describe('editorial sources and their bilingual projections', () => {
  it('keeps the announcement and the only departure at their published chapters', () => {
    const announcement = events.find(({ id }) => id === ANNOUNCEMENT)
    const chapter = notice.find(({ id }) => id === 'ch-340')
    expect(chapter?.title).toBe('Special Mission')
    expect(chapter?.timeline.map(({ event }) => event)).toEqual([announcement?.title])
    expect(
      events
        .filter(({ title }) => title === 'Ship Departs')
        .map(({ id, chapter }) => [id, chapter]),
    ).toEqual([[DEPARTURE, 359]])
    expect(notice.find(({ id }) => id === 'ch-359')?.timeline[0]?.event).toContain(
      'leaves the port of Kakin',
    )
  })

  it('hides superseded database scenes and keeps a recognised title without a source ID', async () => {
    const source = events.find(({ id }) => id === CORRECTION)!
    findChapters.mockResolvedValue([
      {
        number: 374,
        events: [
          { ...source, sourceId: null },
          { id: 'legacy', title: 'Début du chapitre 374', sourceId: null },
        ],
      },
    ])
    const timeline = await loadTimeline(request('en', '/timeline'))
    expect(timeline).toMatchObject({ chapters: [{ events: [{ publicId: CORRECTION }] }] })
  })

  it.each(['en', 'fr'] as const)(
    'shows the same correction in %s after warming both loaders',
    async (locale) => {
      const source = events.find(({ id }) => id === CORRECTION)!
      const row = { ...source, sourceId: source.id, id: 'database-event', participations: [] }
      findEvent.mockResolvedValue(row)
      findChapters.mockResolvedValue([{ number: source.chapter, events: [row] }])
      const openEvent = () => loadEvent(request(locale, `/events/${CORRECTION}`, CORRECTION))
      const openTimeline = () => loadTimeline(request(locale, '/timeline'))
      await Promise.all([openEvent(), openTimeline()])
      const detail = (await openEvent()) as ArchiveRecord & {
        event: typeof source
        chronology: { databaseId: string }
      }
      const timeline = (await openTimeline()) as ArchiveRecord & {
        chapters: { events: [{ publicId: string; summary: string; modifiedAt: string }] }[]
      }
      const compiled = timeline.chapters[0].events[0]

      expect(detail.event.id).toBe(compiled.publicId)
      expect(detail.chronology.databaseId).toBe(row.id)
      expect(detail.event.modifiedAt).toBe(compiled.modifiedAt)
      const translated = publicText(detail.event.summary, locale, detail.localizedContent)
      expect(publicText(compiled.summary, locale, timeline.localizedContent)).toBe(translated)
      expect(translated).toContain(locale === 'fr' ? 'chapitre 359' : 'chapter 359')
    },
  )
})
