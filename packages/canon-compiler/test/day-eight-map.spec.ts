import { expect, it } from 'vitest'
import { loadCatalogue } from '../src/catalogue'
import { planMapTrajectory } from '../src/trajectory'

const { characters } = loadCatalogue()
const person = (id: string) => characters.find((c) => c.id === id)!
const route = (id: string) => planMapTrajectory(person(id).mapTrajectory!)
const banquet = (id: string) => route(id).find((leg) => leg.from === 'ch-382.3')

it('places the performer and hosts at the banquet through the launch', () => {
  for (const id of ['melody', 'gantai', 'tamazo']) {
    expect(banquet(id)).toMatchObject({
      location: 'tier-1-banquet-hall',
      until: { chapterId: 'ch-383.1', exclusive: true },
    })
  }
  expect(route('melody').some((leg) => leg.from === 'ch-384')).toBe(false)
})

it('closes the hall at boarding even when the chapter 385 shot is still hidden', () => {
  for (const id of ['prince-kacho', 'prince-fugetsu']) {
    expect(banquet(id)).toMatchObject({
      location: 'tier-1-banquet-hall',
      until: { chapterId: 'ch-383.1', exclusive: false },
    })
  }
  for (const id of ['prince-kacho', 'prince-fugetsu', 'keeney']) {
    expect(route(id).find((leg) => leg.from === 'ch-383.1')).toMatchObject({
      location: 'tier-1-lifeboats',
      until: { chapterId: 'ch-383.1', exclusive: true },
    })
  }
  expect(person('keeney').mapPresenceUntilChapterId).toBe('ch-383.1')
  expect(route('prince-kacho').at(-1)?.from).toBe('ch-383.1')
  expect(route('prince-fugetsu').find((leg) => leg.from === 'ch-383.3')?.location).toBe(
    'tier-1-royal-residential-sector-room-1011',
  )
})

it('includes the guards in both accounts of the aftermath of the shot', () => {
  for (const id of ['danjin', 'salkov']) {
    const rows = person(id).mangaAppearances?.filter((a) => [385, 387].includes(a.chapter))
    expect(rows?.map((row) => row.status)).toEqual(['appears', 'appears'])
  }
})
