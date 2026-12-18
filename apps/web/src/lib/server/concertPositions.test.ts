import { expect, it } from 'vitest'
import { buildWorldTimeline, positionAt, statesAt } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { bodyEvidence } from './stateBody'
import { synchronizedPositions } from './synchronizedPositions'
import type { PositionCatalogue } from './worldObservations'

const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const characters = await readDataFile<PositionCatalogue['characters']>('characters/characters.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const solo = 'ch-383-melody-covers-the-twins-escape'
const launch = 'ch-383-kacho-and-fugetsu-attempt-to-escape'
const death = 'ch-383-kacho-dies-and-without-you-awakens'
const returnToShip = 'ch-383-without-you-rejoins-fugetsu-aboard-the-black-whale'
const hall = 'tier-1-banquet-hall'
const boat = 'tier-1-lifeboats'

function concert(limit: number) {
  const base = buildWorldTimeline(events, { targetEventId: solo, revealedThroughChapter: limit })
  const { timeline, index } = synchronizedPositions({ events, characters, chapters }, base)
  const ids = timeline.moments.map((m) => m.eventId)
  function at(id: string) {
    const target = timeline.moments[ids.indexOf(id)]!
    return { ...timeline, target }
  }
  function position(id: string, person: string) {
    return positionAt(at(id), index.get(person) ?? [])
  }
  return { ids, at, position }
}

it.each([383, 387, 420])(
  'keeps the solo separate from the launch and return through %i',
  (limit) => {
    const { position, at } = concert(limit)
    for (const id of ['melody', 'gantai', 'tamazo', 'prince-kacho', 'prince-fugetsu']) {
      expect(position(solo, id)).toMatchObject({ status: 'CONFIRMED', locationId: hall })
    }
    for (const id of ['prince-kacho', 'prince-fugetsu', 'keeney']) {
      expect(position(launch, id)).toMatchObject({ status: 'CONFIRMED', locationId: boat })
    }
    expect(position('scene:383.1', 'keeney').locationId).toBe('tier-1-royal-residential-sector')
    expect(position(launch, 'melody')).toMatchObject({ status: 'CONFIRMED', locationId: hall })
    expect(position(death, 'melody').status).not.toBe('CONFIRMED')
    expect(position(returnToShip, 'prince-kacho').locationId).toBeNull()
    expect(position(returnToShip, 'prince-fugetsu').locationId).toBe('black-whale-1')
    const life = (id: string) =>
      statesAt(at(id), bodyEvidence(events)).find(
        (r) => r.subjectId === 'keeney' && r.kind === 'life',
      )
    expect(life(solo)).toBeUndefined()
    expect(life(launch)?.value).toBe('dead')
  },
)

it('does not import the outcome of the escape into the two views of the shot', () => {
  const { ids, position } = concert(420)
  const vision = 'ch-387-tserriednich-understands-parallel-future'
  const shot = 'ch-385-theta-shoots-tserriednich-during-zetsu'
  expect(ids.indexOf(vision)).toBeLessThan(ids.indexOf(shot))
  expect(ids.indexOf(shot)).toBeLessThan(ids.indexOf(launch))
  for (const id of [vision, shot]) {
    expect(position(id, 'prince-fugetsu').locationId).not.toBe('black-whale-1')
    for (const person of ['theta', 'prince-tserriednich']) {
      expect(position(id, person)).toMatchObject({
        status: 'CONFIRMED',
        locationId: 'tier-1-royal-residential-sector-room-1004',
      })
    }
  }
})
