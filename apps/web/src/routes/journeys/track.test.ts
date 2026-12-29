import { describe, expect, it } from 'vitest'
import { readDataFile } from '$lib/server/data-files'
import { arrivalFromMap } from '$lib/tour/mapReturn'
import { theShip } from '$lib/tour/blueprint'
import { readingList } from './reader.server'
import { readFilters } from './journeyReader'
import { tracks, closest, linkTo } from './track'
import { camera, marker } from './chart'

const list = readingList('fr')
const first = list[0]!
const start = { item: first, step: 0, stage: first.stages[0]! }

describe('guided journeys', () => {
  it('uses the same room and event for the guide, the viewport and the full walk', async () => {
    const cast = await readDataFile<{ id: string; firstAppearanceChapterId: string }[]>(
      'characters/characters.json',
    )
    for (const journey of list) {
      for (const stage of journey.stages) {
        const space = theShip().spaces.get(stage.lens.space)!
        const url = new URL(stage.walk, 'https://example.org')
        expect(arrivalFromMap(url, space, theShip()), stage.title).toMatchObject({
          at: stage.lens.at,
          heading: stage.lens.heading,
        })
        expect(url.searchParams.get('eventId')).toBe(stage.timeline.split('#event-')[1])
        expect(stage.chart.room.shape).toEqual(space.footprint)
        expect(stage.chart.model.some((m) => m.space === space.id)).toBe(true)
        for (const overview of [false, true]) {
          const { layer, at } = marker(stage, overview)
          const frame = camera(layer, at, overview)
          expect(Math.abs((frame.x - at[0]) * frame.scale)).toBeLessThan(260)
          expect(Math.abs((frame.y - at[1]) * frame.scale)).toBeLessThan(150)
        }
        for (const person of stage.people) {
          const who = cast.find((c) => c.id === person.id)
          expect(Number(who?.firstAppearanceChapterId.slice(3)), person.id).toBeLessThanOrEqual(
            journey.chapter,
          )
        }
      }
    }
  })
  it('selects the next appearance and follows Kurapika across chapters', () => {
    const selection = tracks(list, start).choices.find((p) => p.id === 'kurapika')!
    const entry = closest(selection.stops, start)
    expect(entry.step).toBe(1)
    const { path, position } = tracks(list, entry, 'kurapika')
    expect(position).toBe(0)
    expect(path.map((s) => s.item.chapter)).toEqual([
      359, 359, 369, 369, 369, 370, 370, 370, 401, 401, 401,
    ])
    const filters = { q: '', format: 'all', follow: 'kurapika', view: '3d' } as const
    const url = new URL(linkTo(path[2]!, filters), 'https://example.org')
    expect(url.pathname).toBe('/journeys/nen-lessons')
    expect(readFilters(url.searchParams)).toEqual(filters)
    expect(linkTo(start, filters)).not.toContain('follow=')
    expect(tracks([first], entry, 'kurapika').path).toHaveLength(2)
  })
  it('never sends future points of view and skips scenes after a character leaves', () => {
    const capped = readingList('fr', 394)
    const trap = capped.find((j) => j.slug === 'room-3101')!
    for (const stage of trap.stages) expect(stage.lens.space).toContain('room-3101')
    const concert = capped.find((j) => j.slug === 'melody')!
    const route = tracks(
      capped,
      { item: concert, step: 0, stage: concert.stages[0]! },
      'prince-kacho',
    )
    expect(route.path.map((s) => s.step)).toEqual([0, 1])
    expect(route.path[1]!.stage.lens.space).toContain('pod-cabin')
    expect(readFilters(new URLSearchParams('view=invalid')).view).toBeUndefined()
    expect(tracks(list, start, 'unknown').active).toBeUndefined()
  })
})
