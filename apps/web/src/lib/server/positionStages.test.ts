import { describe, it, expect } from 'vitest'
import {
  buildWorldTimeline,
  positionAt,
  nenTransits,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { visibleObservations, type PositionCatalogue } from './worldObservations'
import { linkedScenes, stages, withStages } from './positionStages'
import links from './positionScenes.json'

const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const characters = await readDataFile<PositionCatalogue['characters']>('characters/characters.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const abilities = await readDataFile<NenCatalogue['abilities']>('abilities/abilities.json')
const places = new Set(
  (await readDataFile<{ id: string }[]>('locations/locations.json')).map((p) => p.id),
)
const people = new Set(characters.map((p) => p.id))
function snapshot(limit: number) {
  const clock = buildWorldTimeline(events, {
    targetEventId: events[0]!.id,
    revealedThroughChapter: limit,
  })
  const transits = nenTransits({ chapters, abilities }, limit)
  const index = visibleObservations({ events, chapters, characters, transits }, clock)
  const timeline = withStages(clock, index)
  return (person: string, ref: string) => {
    const [chapter, sequence, stage] = ref.split('.').map(Number)
    const id = events.find((e) => e.chapter === chapter && e.sequence === sequence)!.id
    const target = timeline.moments.find(
      (m) => m.eventId === (stage === undefined ? id : id + '#' + stage),
    )!
    return positionAt({ ...timeline, target }, index.get(person) ?? [])
  }
}
describe('voyage positions by physical body', () => {
  it('resolves every reviewed scene, person and place against the current catalogue', () => {
    for (const [id, entries] of Object.entries(links)) {
      const event = events.find((e) => e.id === id)!
      const scenes = chapters.find((c) => c.number === event.chapter)!.timeline!
      const linked = linkedScenes(event, scenes)
      expect(linked, id).toHaveLength(entries.length)
      for (const scene of linked) {
        expect(places.has(scene.locationId!), id).toBe(true)
        expect(scene.charactersInvolved?.length, id).toBeGreaterThan(0)
        for (const person of scene.charactersInvolved!)
          expect(people.has(person), person).toBe(true)
      }
    }
    for (const [id, steps] of Object.entries(stages)) {
      expect(
        events.some((e) => e.id === id),
        id,
      ).toBe(true)
      for (const step of steps) {
        if (step.place) expect(places.has(step.place), step.place).toBe(true)
        for (const person of step.people) expect(people.has(person), person).toBe(true)
      }
    }
  })
  it('keeps the corridor apart from the two suites in 373', () => {
    const at = snapshot(373)
    expect(
      ['373.1.0', '373.1', '373.2'].map((ref) => at('prince-camilla', ref).locationId),
    ).toEqual([
      'tier-1-royal-residential-sector-room-1002',
      'tier-1-royal-residential-sector',
      'tier-1-royal-residential-sector-room-1001',
    ])
    expect(at('musse', '373.2').locationId).not.toContain('room-1001')
  })
  it('dates the alarm, not the arrival, and never brings Kacho’s body back', () => {
    const at = snapshot(420)
    expect(at('prince-fugetsu', '374.2').locationId).toContain('1011')
    expect(at('prince-fugetsu', '374.2.0').locationId).toContain('1010')
    expect(at('prince-kacho', '383.3.0').locationId).toBeNull()
    expect(at('prince-fugetsu', '383.3.0').locationId).toBe('black-whale-1')
  })
  it('protects the floor of the hideout until triangulation', () => {
    const early = snapshot(399),
      later = snapshot(400)
    for (const ref of ['398.1.0', '399.1']) {
      expect(early('hinrigh-biganduffno', ref).locationId).toBeNull()
      expect(later('hinrigh-biganduffno', ref).locationId).toBe('tier-2-heilly-secret-hideout')
    }
    expect(later('hinrigh-biganduffno', '399.1.0').locationId).toContain('3101')
  })
  it('keeps the two ends of the call and the original body separate', () => {
    const at = snapshot(420)
    expect(at('prince-benjamin', '411.1').locationId).toContain('1001')
    expect(at('balsamilco-might', '411.1').locationId).toContain('justice')
    expect(at('prince-halkenburg', '411.1').locationId).not.toBe('tier-2-ministry-of-justice')
    expect(at('hisoka', '420.1').status).not.toBe('CONFIRMED')
    expect(at('prince-tserriednich', '420.4').locationId).toBe('tier-1-exterior-main-deck')
  })
})
