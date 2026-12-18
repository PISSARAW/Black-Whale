import { describe, expect, it } from 'vitest'
import { loadCatalogue } from '../src/catalogue'
import { CHAPTER_415 } from '../src/scenes/chapter-415'
import { CHAPTER_416 } from '../src/scenes/chapter-416'
import { CHAPTER_417 } from '../src/scenes/chapter-417'
import { CHAPTER_418 } from '../src/scenes/chapter-418'
import { CHAPTER_419 } from '../src/scenes/chapter-419'
import { CHAPTER_420 } from '../src/scenes/chapter-420'
import { planTrajectory } from '../src/trajectory'

const catalogue = loadCatalogue()
const declarations = [CHAPTER_418, CHAPTER_419, CHAPTER_420]

describe('the 411–420 publication batch', () => {
  // A merge kept the ship geometry for 419–420 while removing their records.
  it('keeps every released chapter in both the catalogue and the event log', () => {
    for (let number = 411; number <= 420; number += 1) {
      expect(catalogue.chapters.some((chapter) => chapter.number === number)).toBe(true)
      expect(catalogue.events.some((event) => event.chapter === number)).toBe(true)
    }
  })

  it('connects every recent scene to the same event and participants in both catalogues', () => {
    const knownCharacters = new Set(catalogue.characters.map(({ id }) => id))
    const knownLocations = new Set(catalogue.locations.map(({ id }) => id))
    for (const declaration of declarations) {
      const chapter = catalogue.chapters.find(({ number }) => number === declaration.chapter)!
      const events = catalogue.events.filter(({ chapter }) => chapter === declaration.chapter)
      expect(declaration.scenes.map(({ event }) => event)).toEqual(events.map(({ title }) => title))
      expect(chapter.timeline?.map(({ event }) => event)).toEqual(events.map(({ title }) => title))
      for (const [index, scene] of declaration.scenes.entries()) {
        expect(scene.participants.map(([slug]) => slug)).toEqual(
          chapter.timeline![index]!.charactersInvolved,
        )
        for (const [slug] of scene.participants) expect(knownCharacters.has(slug)).toBe(true)
        if (scene.location) expect(knownLocations.has(scene.location)).toBe(true)
      }
    }
  })

  it('moves Tserriednich from the casino to the exterior deck, without extending either earlier sighting', () => {
    const prince = catalogue.characters.find(({ id }) => id === 'prince-tserriednich')!
    const hisoka = catalogue.characters.find(({ id }) => id === 'hisoka')!
    const route = planTrajectory(prince.mapTrajectory!)
    expect(route.slice(-4).map(({ location, from }) => ({ location, from }))).toEqual([
      { location: 'tier-1-royal-residential-sector-room-1004', from: 'ch-363' },
      { location: 'black-whale-unknown', from: 'ch-419.1' },
      { location: 'tier-1-vip-casino', from: 'ch-419.5' },
      { location: 'tier-1-exterior-main-deck', from: 'ch-420.4' },
    ])
    const impostor = catalogue.characters.find((c) => c.id === 'bonolenov-ndongo')!
    const casino = 'tier-1-vip-casino'
    for (const person of [hisoka, impostor]) {
      expect(person.mapTrajectory).toContainEqual(
        expect.objectContaining({
          location: casino,
          fromChapterId: 'ch-405.1',
          untilChapterId: 'ch-405.1',
          presenceKind: 'SIGHTING',
        }),
      )
    }
    expect(impostor.mapTrajectory?.at(-1)?.untilChapterId).toBe('ch-405.1')
    expect(hisoka.mapTrajectory?.some((l) => l.location.startsWith('tier-3'))).toBe(false)
    expect(impostor.mapTrajectory?.some((l) => l.location === 'tier-3-cineplex')).toBe(true)
    expect(hisoka.mapTrajectory?.at(-1)).toMatchObject({
      location: casino,
      fromChapterId: 'ch-420.2',
      untilChapterId: 'ch-420.3',
      presenceKind: 'CONTINUOUS',
    })
  })

  it('keeps the route reported by Chiyamasi separate from his own trajectory', () => {
    const report = CHAPTER_417.scenes.find(({ event }) => event.startsWith("Onior's private"))
    expect(report?.participants).toEqual([['chiyamasi', 'ACTIVE']])
    expect(report?.moves).toBeUndefined()
    expect(report?.location).toBeUndefined()
    for (const id of ['onior-longbao', 'chiyamasi'])
      expect(CHAPTER_417.retiredPresenceIds).toContain(`ch417-presence-${id}-vvip-quarters`)
    const guard = catalogue.characters.find(({ id }) => id === 'chiyamasi')!
    expect(planTrajectory(guard.mapTrajectory!).at(-1)).toMatchObject({
      location: 'tier-1-royal-residential-sector-room-1009',
      until: { chapterId: 'ch-417.3', exclusive: true },
    })
  })

  it('does not turn the predicted executions into real deaths', () => {
    for (const declaration of declarations) {
      expect(declaration.scenes.flatMap(({ bodyStates = [] }) => bodyStates)).toEqual([])
    }
    const prince = catalogue.characters.find(({ id }) => id === 'prince-tserriednich')!
    expect(prince.mangaAppearances?.filter(({ status }) => status === 'death')).toEqual([])
  })

  it('does not reopen the room-1004 stay over the later casino trajectory', () => {
    for (const chapter of [CHAPTER_415, CHAPTER_416]) {
      const princeMoves = chapter.scenes.flatMap(({ moves = [] }) =>
        moves.filter(({ slug }) => slug === 'prince-tserriednich'),
      )
      expect(princeMoves).toEqual([])
      expect(chapter.retiredPresenceIds).toContain(
        `ch${chapter.chapter}-presence-prince-tserriednich-room1004`,
      )
    }
  })
})

it('does not turn a departure or an escort assignment into a confirmed arrival', () => {
  const evacuation = CHAPTER_415.scenes.find((s) => s.event.startsWith('Seiko evacuates'))!
  expect(evacuation.location).toContain('room-1011')
  expect(evacuation.participants.map(([id]) => id)).toEqual(['seiko-hui-guo-rou', 'bachaem'])
  expect(evacuation.moves).toBeUndefined()
  expect(CHAPTER_417.scenes.at(-1)?.moves).toBeUndefined()
  for (const id of ['coventoba', 'balsamilco-might']) {
    const guard = catalogue.characters.find((c) => c.id === id)!
    expect(planTrajectory(guard.mapTrajectory!).at(-1)?.location).toContain('room-1001')
  }
  expect(CHAPTER_418.scenes[2]?.participants.some(([id]) => id === 'danjin')).toBe(false)
})
