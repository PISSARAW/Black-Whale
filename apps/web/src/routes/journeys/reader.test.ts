import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { readDataFile } from '$lib/server/data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { readShipUrlState } from '../ship/shipUrlState'
import { readingList } from './reader.server'
import { journeyUrl, matching, readFilters, resources, selectedStage } from './journeyReader'

describe('journey reader', () => {
  it.each(['en', 'fr'] as const)(
    'links each %s step to an available view and event',
    async (locale) => {
      const events =
        await readDataFile<{ id: string; chapter: number; occursOnBlackWhale?: boolean }[]>(
          'events/events.json',
        )
      const list = readingList(locale)
      expect(list).toHaveLength(13)
      for (const item of list) {
        expect(item.stages.length).toBeGreaterThanOrEqual(3)
        expect(new Set(item.stages.map((s) => s.photo)).size).toBe(item.stages.length)
        expect(item.question, item.slug).toBeTruthy()
        expect(item.answer, item.slug).toBeTruthy()
        for (const stage of item.stages) {
          expect(
            existsSync(new URL('../../../static' + stage.photo, import.meta.url)),
            stage.photo,
          ).toBe(true)
          const id = stage.timeline.slice('/timeline#event-'.length)
          const event = events.find((e) => e.id === id)
          expect(event?.chapter, id).toBe(stage.chapter)
          expect(event?.occursOnBlackWhale, id).not.toBe(false)
          expect(readableEvent(id, stage.chapter)).toBe(true)
        }
      }
    },
  )

  it('keeps Ship and the Timeline on the same event, with a real location on the right tier', async () => {
    const data = await readDataFile<{ id: string; parentLocationId: string | null }[]>(
      'locations/locations.json',
    )
    const locations = data.map((place) => ({ ...place, slug: place.id }))
    for (const stage of readingList('fr').flatMap((item) => item.stages)) {
      const url = new URL(stage.map, 'https://example.org')
      expect(url.searchParams.get('eventId')).toBe(stage.timeline.slice('/timeline#event-'.length))
      const { tier, location } = readShipUrlState(url, locations)
      expect(tier, stage.map).toBe(url.searchParams.get('tier'))
      expect(location, stage.map).toBe(url.searchParams.get('location'))
    }
  })

  it('keeps the trap destination out of map links and filenames until the signal is traced', () => {
    const trap = (limit: number) =>
      readingList('fr', limit).find((j) => j.slug === 'room-3101')!.stages
    const early = trap(394)
    expect(JSON.stringify(early)).not.toMatch(/tier-2|t2-vip|Pont 2/)
    for (const stage of early)
      expect(existsSync(new URL('../../../static' + stage.photo, import.meta.url))).toBe(true)
    expect(trap(398)[1]?.map).toContain('tier=tier-2&location=t2-vip')
  })

  it('only includes stories and resources within the reader’s chapter limit', () => {
    expect(readingList('fr', 358)).toEqual([])
    const early = readingList('en', 359)
    expect(early.map((j) => j.slug)).toEqual(['suite-1014'])
    expect(JSON.stringify(early)).not.toMatch(/morena|ch-410|borksen/i)
    expect(
      resources(early[0]!, false)
        .flatMap((g) => g.links)
        .map((l) => l.path),
    ).not.toContain('/cinema/silent-majority')
    expect(readingList('fr', 409).some((j) => j.slug === 'morena')).toBe(false)
  })

  it('combines accent-insensitive scene, location and chapter searches with real destinations', () => {
    const list = readingList('fr')
    const result = matching(list, { q: 'REPONSEs 410', format: 'game' })
    expect(result.map((j) => j.slug)).toEqual(['morena'])
    expect(matching(list, { q: '1014 Kurapika', format: 'all' })[0]?.slug).toBe('suite-1014')
    expect(matching(list, { q: '359', format: 'game' })).toHaveLength(0)
    expect(matching(list, { q: '', format: 'view' }).map((j) => j.slug)).toEqual(
      list.filter((j) => j.paths.view).map((j) => j.slug),
    )
  })

  it('round-trips the search and selected step, and tolerates hidden formats and invalid steps', () => {
    const filters = { q: 'Retour & triche', format: 'game' } as const
    const story = readingList('fr').find((j) => j.slug === 'morena')!
    const url = new URL(journeyUrl(story.href, filters, 1), 'https://example.org')
    expect(readFilters(url.searchParams)).toEqual(filters)
    expect(readFilters(url.searchParams, ['all']).format).toBe('all')
    expect(selectedStage(story, url.searchParams.get('step'))).toBe(1)
    for (const value of [null, '4', '2.5', 'x', '0', '-1'])
      expect(selectedStage(story, value)).toBe(0)
    expect(journeyUrl('/journeys', { q: '', format: 'all' })).toBe('/journeys')
  })
})
