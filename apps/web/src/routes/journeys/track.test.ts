import { pointInPolygon } from '$lib/tour/geometry'
import { describe, expect, it } from 'vitest'
import { readDataFile } from '$lib/server/data-files'
import { arrivalFromMap } from '$lib/tour/mapReturn'
import { theShip } from '$lib/tour/blueprint'
import { readingList } from './reader.server'
import { readFilters, scenePhoto } from './journeyReader'
import { restore } from './bookmark'
import { trail } from './mapPeople'
import { tracks, closest, linkTo, roster } from './track'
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
            stage.chapter,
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
    expect(path.map((s) => s.stage.chapter)).toEqual([
      359, 359, 369, 369, 369, 369, 370, 370, 370, 370, 371, 376, 376, 388, 401, 401, 401,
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

describe('guided scene staging', () => {
  it('distinguishes the class, the boundary and the two public answers', () => {
    const [seated, rules, answer] = list.find((j) => j.slug === 'nen-lessons')!.stages
    expect(seated.cast.people).toHaveLength(17)
    expect(seated.cast.line).toBe(false)
    expect(rules.cast.line).toBe(true)
    expect(rules.cast.people.some((p) => p.raised)).toBe(false)
    expect(
      answer.cast.people
        .filter((p) => p.raised)
        .map((p) => p.characterId)
        .sort(),
    ).toEqual(['belerainte', 'furykov'])
    expect(answer.people.map((p) => p.id).sort()).toEqual(
      answer.cast.people.map((p) => p.characterId).sort(),
    )
    const following = list.find((j) => j.slug === 'silent-majority')!.stages[0]
    expect(following.lens.at).not.toEqual(answer.lens.at)
    expect(following.cast.people.find((p) => p.characterId === 'silent-majority')?.witness).toBe(
      'loberry',
    )
    expect(following.note.personal.loberry).not.toEqual(following.note.personal.kurapika)
  })

  it('does not place people at a withheld destination or in a simultaneous scene elsewhere', () => {
    const early = readingList('fr', 394)
    const hidden = early.find((j) => j.slug === 'room-3101')!.stages.slice(1)
    expect(hidden.every((s) => s.masked && !s.cast.people.length)).toBe(true)
    const melody = early.find((j) => j.slug === 'melody')!
    expect(melody.stages[0].cast.people.map((p) => p.characterId)).toEqual(['melody'])
    expect(melody.stages[1].cast.people.map((p) => p.characterId)).toEqual([
      'prince-fugetsu',
      'prince-kacho',
    ])
  })

  it('keeps actors inside the floor plan and provides a readable step in both languages', () => {
    for (const journey of [...list, ...readingList('en')])
      for (const stage of journey.stages) {
        expect(stage.note.base.trim().length).toBeGreaterThan(10)
        for (const actor of stage.cast.people) {
          expect(
            pointInPolygon(actor.at, stage.chart.room.shape),
            stage.title + ' ' + actor.characterId,
          ).toBe(true)
        }
      }
  })
})

describe('journey continuity', () => {
  it('uses the witness-specific still in the scene and resume preview', () => {
    const first = list.find((item) => item.slug === 'silent-majority')!.stages[0]
    expect(scenePhoto(first, 'loberry')).toBe(first.photo)
    expect(scenePhoto(first, 'kurapika')).toBe('/photos/journeys/silent-majority-1-class.webp')
  })
  it('only resumes an available step and a present character', () => {
    const saved = JSON.stringify({
      slug: 'silent-majority',
      step: 7,
      chapter: 388,
      follow: 'yuri',
      view: 'map',
    })
    expect(restore(list, saved)?.href).toBe('/journeys/silent-majority?step=8&view=map&follow=yuri')
    expect(restore(readingList('fr', 387), saved)).toBeUndefined()
    expect(restore(list, saved.replace('yuri', 'barrigen'))?.href).not.toContain('follow')
    expect(restore(list, saved.replace('388', '390'))).toBeUndefined()
  })
  it('never sends later classes in a chapter-limited story', () => {
    for (const limit of [370, 371, 375, 376, 387, 388]) {
      const scenes = readingList('fr', limit).find((j) => j.slug === 'silent-majority')!.stages
      expect(scenes.map((s) => s.chapter)).toEqual(
        [370, 370, 370, 370, 371, 376, 376, 388].filter((n) => n <= limit),
      )
      if (limit < 388) expect(JSON.stringify(scenes)).not.toContain('Erigeron')
    }
  })
  it('gives each character a named perspective in both languages', () => {
    for (const entries of [list, readingList('en')]) {
      for (const person of roster(entries))
        expect(
          person.stops.some((s) => s.stage.note.personal[person.id]),
          person.id,
        ).toBe(true)
      expect(new Set(entries.map((j) => j.stages.length)).size).toBeGreaterThan(2)
    }
  })
  it('does not draw a route through unrelated rooms, withheld locations or off-stage appearances', () => {
    const pieces = list.find((j) => j.slug === 'silent-majority')!.stages
    expect(trail(pieces, 'kurapika', false).length).toBeGreaterThan(1)
    expect(trail([...pieces, first.stages[1]!], 'kurapika', false)).toHaveLength(0)
    expect(trail([...pieces, { ...pieces[0]!, masked: true }], 'kurapika', false)).toHaveLength(0)
  })
})
