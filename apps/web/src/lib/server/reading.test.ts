import { describe, expect, it } from 'vitest'
import { MORENA_STORY, parseStoryline, storylines } from '$lib/reading/storylines'
import {
  loadParallelTimeline,
  loadReading,
  readingBacklink,
  readingWindow,
  visibleReadingTimeline,
} from './reading'

describe('Morena reading guide', () => {
  it.each([
    [null, undefined, 406],
    ['malformed', undefined, 406],
    ['999999999999999999999', 408, 408],
    ['410', 0, 0],
    ['410', 406, 406],
    ['410', 407, 407],
    ['409', 410, 409],
    ['420', 420, 420],
  ] as const)('resolves requested chapter %s under limit %s', async (query, cap, chapter) => {
    expect((await readingWindow(MORENA_STORY, query, cap)).chapter).toBe(chapter)
  })

  it('reveals only the sourced chapter steps and grants access to the film and game at 410', async () => {
    expect(await loadReading(MORENA_STORY, 406, 'fr')).toBeNull()
    const first = await loadReading(MORENA_STORY, 407, 'fr')
    const deduction = await loadReading(MORENA_STORY, 409, 'fr')
    const end = await loadReading(MORENA_STORY, 410, 'fr')

    expect(first?.chapters.map(({ number }) => number)).toEqual([407])
    expect(first).toMatchObject({ filmHref: null, gameHref: null, mapHref: null, nextChapter: 408 })
    expect(JSON.stringify(first)).not.toMatch(/Contagion|choisit|room-3101/i)
    expect(deduction?.chapters.at(-1)?.knowledge).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ actor: 'Borksen', state: 'inferred' }),
        expect.objectContaining({ actor: null, state: 'reader' }),
      ]),
    )
    expect(deduction).toMatchObject({ filmHref: null, gameHref: null, nextChapter: 410 })
    expect(deduction?.mapHref).toContain('location=t2-vip')
    expect(end?.chapters.map(({ number }) => number)).toEqual([407, 408, 409, 410])
    expect(end?.chapters.at(-1)?.relation).toMatchObject({ from: 'Borksen', to: 'Heil-Ly' })
    expect(end).toMatchObject({
      filmHref: '/cinema/morenas-game',
      gameHref: '/tour/morena',
      nextChapter: 411,
    })
  })

  it('uses the same canon references for the storyline and its dossier backlinks', async () => {
    expect(await visibleReadingTimeline(MORENA_STORY, 406, 'en')).toEqual({
      title: null,
      eventIds: [],
    })
    const start = await visibleReadingTimeline(MORENA_STORY, 407, 'en')
    const end = await visibleReadingTimeline(MORENA_STORY, 410, 'en')
    expect(start.eventIds).toHaveLength(1)
    expect(end.eventIds).toHaveLength(5)
    expect(end.eventIds.slice(0, 1)).toEqual(start.eventIds)
    const intersection = 'ch-410-three-soldiers-vanish-in-room-3101'
    expect(end.eventIds).toContain(intersection)
    expect(await readingBacklink(intersection, 410)).toBe('/recap?story=mafia-war&chapter=410')
    expect(await readingBacklink('unrelated-event', 410)).toBeNull()
  })
})

describe('additional reading storylines', () => {
  it.each(['nen-classes', 'mafia-war'] as const)(
    'has no story data before the first sourced chapter of %s',
    async (id) => {
      const first = storylines[id].first
      const { chapter } = await readingWindow(id, '420', first - 1)
      expect(await loadReading(id, chapter, 'fr')).toBeNull()
      expect(await visibleReadingTimeline(id, chapter, 'en')).toEqual({ title: null, eventIds: [] })
      const start = await loadReading(id, first, 'fr')
      expect(start?.chapters.map(({ number }) => number)).toEqual([first])
    },
  )

  it('reveals separate class events in reading order within the same chapter', async () => {
    const { chapter } = await readingWindow('nen-classes', '412', 369)
    const recap = await loadReading('nen-classes', chapter, 'fr')
    expect(recap?.chapters.map(({ number }) => number)).toEqual([368, 369, 369])
    expect(recap?.chapters.at(-1)?.knowledge).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ actor: 'Loberry' }),
        expect.objectContaining({ actor: null, state: 'reader' }),
      ]),
    )
    expect(JSON.stringify(recap)).not.toMatch(/Myuhan|longhi|postpones|kills-barrigen/i)
    expect((await loadReading('nen-classes', 412, 'en'))?.chapters.at(-1)?.number).toBe(412)
  })

  it('delays the mafia crossover until the related event can also be shown', async () => {
    const early = await loadReading('mafia-war', 406, 'en')
    const later = await loadReading('mafia-war', 407, 'en')
    const target = 'ch-407-morena-begins-her-negotiation-game-with-borksen'
    expect(early?.chapters.find(({ number }) => number === 405)?.intersection).toBeNull()
    expect(later?.chapters.find(({ number }) => number === 405)?.intersection).toEqual({
      eventHref: `/events/${target}`,
      storyHref: '/recap?chapter=407',
    })
    expect((await visibleReadingTimeline('mafia-war', 406, 'en')).eventIds).not.toContain(target)
    expect((await visibleReadingTimeline('mafia-war', 407, 'en')).eventIds).toContain(target)
    expect(parseStoryline('../nen-classes')).toBeNull()
  })
})

describe('parallel timeline', () => {
  it('aligns the Nen and mafia events by chapter without declaring a causal crossing', async () => {
    const { chapter } = await readingWindow('parallel', '420', 371)
    const rows = await loadParallelTimeline(chapter, 'fr')

    expect(rows.map((row) => row.chapter)).toEqual([368, 369, 370, 371])
    const aligned = rows.at(-1)
    expect(aligned?.lanes['nen-classes']).toEqual([
      expect.objectContaining({ id: 'ch-371-kurapika-sorts-the-class-and-reads-the-beasts' }),
    ])
    expect(aligned?.lanes['mafia-war']).toEqual([
      expect.objectContaining({ id: 'ch-371-the-phantom-troupe-subdues-the-buor-men' }),
    ])
    expect(aligned?.lanes[MORENA_STORY]).toEqual([])
    expect(rows.flatMap(({ crossings }) => crossings)).toEqual([])
  })

  it('holds back both the related event and the crossing until the later chapter', async () => {
    const before = await loadParallelTimeline(406, 'fr')
    const after = await loadParallelTimeline(407, 'fr')
    const related = 'ch-407-morena-begins-her-negotiation-game-with-borksen'

    expect(JSON.stringify(before)).not.toContain(related)
    expect(before.flatMap(({ crossings }) => crossings)).toHaveLength(0)
    expect(after.at(-1)?.crossings).toEqual([
      expect.objectContaining({
        chapter: 407,
        from: expect.objectContaining({ id: 'ch-405-dogman-abducts-borksen' }),
        to: expect.objectContaining({ id: related }),
      }),
    ])
  })

  it('renders the reciprocal chapter 410 crossing once and preserves the three independent lanes', async () => {
    const rows = await loadParallelTimeline(410, 'en')
    const at410 = rows.at(-1)
    expect(at410?.lanes['mafia-war']).toHaveLength(1)
    expect(at410?.lanes[MORENA_STORY]).toHaveLength(1)
    expect(at410?.lanes['nen-classes']).toEqual([])
    expect(at410?.crossings).toHaveLength(1)
    expect(rows.flatMap(({ crossings }) => crossings)).toHaveLength(2)
    expect(await loadParallelTimeline(367, 'en')).toEqual([])
  })
})
