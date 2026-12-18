import { formatShipTime } from '../positionTimes'
import { movementReviews, applyMovements } from './movementReview'
import { describe, it, expect } from 'vitest'
import {
  buildWorldTimeline,
  positionAt,
  nenTransits,
  type NenCatalogue,
} from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { type PositionCatalogue } from './worldObservations'
import { synchronizedPositions } from './synchronizedPositions'
import { linkedScenes, stages } from './positionStages'
import { reviews } from './positionReview'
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
  const { index, timeline } = synchronizedPositions(
    { events, chapters, characters, transits },
    clock,
  )
  return (person: string, ref: string) => {
    const [chapter, sequence] = ref.split('.').map(Number)
    const id = ref.includes(':')
      ? ref
      : events.find((e) => e.chapter === chapter && e.sequence === sequence)!.id
    const target = timeline.moments.find((m) => m.eventId === id)!
    return positionAt({ ...timeline, target }, index.get(person) ?? [])
  }
}
describe('voyage positions by physical body', () => {
  it('places the unidentified woman only at Unma’s call, without assigning a child', () => {
    const at = snapshot(403)
    const woman = 'unma-room-woman-01'
    expect(at(woman, '403.1').status).not.toBe('CONFIRMED')
    for (const id of [woman, 'unma-hui-guo-rou']) {
      expect(at(id, '403.2')).toMatchObject({
        status: 'CONFIRMED',
        locationId: 'tier-1-queens-living-quarters-room-01',
      })
    }
    for (const id of ['prince-woble', 'oito-nephew-fake-woble']) {
      expect(at(id, '403.2').locationId).not.toBe('tier-1-queens-living-quarters-room-01')
    }
    expect(snapshot(420)(woman, '420.4').status).not.toBe('CONFIRMED')
  })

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
  it('covers the entire dated catalogue with valid people, places and independent time bounds', () => {
    const clock = buildWorldTimeline(events, {
      targetEventId: events[0]!.id,
      revealedThroughChapter: 420,
    })
    const { frames, timeline } = synchronizedPositions({ events, chapters, characters }, clock)
    const covered = new Set<string>()
    for (const f of frames.values()) {
      for (const s of f.scenes) {
        covered.add(s.id)
        if (f.moment.eventId.startsWith('phase:')) continue
        const start = (s.day! - 1) * 24 - 12
        expect(f.moment.time, s.id).toMatchObject({
          earliest: start + s.lo / 3600,
          latest: start + s.hi / 3600,
        })
      }
      for (const step of f.steps) {
        if (step.place) expect(places.has(step.place), step.place).toBe(true)
        for (const id of step.people) expect(people.has(id), id).toBe(true)
      }
    }
    expect(covered.size).toBe(250)
    expect(people.size).toBe(225)
    expect(
      timeline.moments.filter((m) => m.time).every((m) => ![396, 397].includes(m.chapter)),
    ).toBe(true)
  })
  it('keeps all 19 revised simulations separate from reference times and position evidence', () => {
    const clock = buildWorldTimeline(events, {
      targetEventId: events[0]!.id,
      revealedThroughChapter: 420,
    })
    const { sceneTimes, frames } = synchronizedPositions({ events, chapters, characters }, clock)
    const refs =
      '371.1 371.2 375.0 377.0 377.1 377.2 378.0 382.0 382.1 382.2 382.3 382.4 382.6 386.1 386.7 389.3 389.4 402.0 412.2'.split(
        ' ',
      )
    const affected = new Set<string>()
    let observations = 0
    for (const ref of refs) {
      const { reference, simulation } = sceneTimes.get(ref)!
      const frame = [...frames.values()].find((f) => f.scenes.some((s) => s.id === ref))!
      expect(simulation, ref).toBeTruthy()
      expect(frame.moment.time!.earliest).toBe((reference.day - 1) * 24 - 12 + reference.lo / 3600)
      const visits =
        ref === '402.0'
          ? [frame, frames.get('phase:402.0-0')!, frames.get('phase:402.0-1')!]
          : [frame]
      for (const step of visits.flatMap((visit) => visit.steps))
        for (const id of step.people) {
          observations++
          affected.add(id)
        }
      if (ref.startsWith('377.')) {
        expect(reference.day).toBe(3)
        expect(formatShipTime(simulation!)).toMatch(/^J4 09:/)
      } else expect(simulation!.day).toBe(reference.day)
    }
    // The 1007 stop during the letter tour adds four distinct witnesses.
    for (const id of ['prince-luzurus', 'kanjidol', 'basho', 'scairt'])
      expect(affected.has(id)).toBe(true)
    expect(observations).toBe(89)
    expect(affected.size).toBe(68)
    expect(formatShipTime(sceneTimes.get('378.0')!.simulation!)).toBe('J4 09:21:20 – 09:50:51')
    expect(formatShipTime(sceneTimes.get('412.2')!.simulation!)).toBe('J12 10:00:00 – 10:04:09')
  })
  it('keeps a deduction distinct from a sighting and a hypothesis', () => {
    const at = snapshot(420)
    expect(at('prince-camilla', 'scene:373.0')).toMatchObject({
      status: 'PROBABLE',
      method: 'explicit',
      locationId: 'tier-1-royal-residential-sector-room-1002',
    })
    expect(at('melody', 'scene:381.1').status).toBe('LAST_KNOWN')
    expect(at('kaiser', 'scene:381.1').status).toBe('PROBABLE')
    expect(at('melody', 'phase:381.1-0').locationId).toContain('1010')
    expect(at('melody', 'phase:381.0-0').locationId).toContain('1010')
    expect(at('prince-fugetsu', 'phase:381.0-0').status).not.toBe('CONFIRMED')
    expect(at('prince-tserriednich', 'phase:420.3-0').locationId).toBe('tier-1')
  })
  it('replays the 119 original hypotheses and distinguishes the available sources', () => {
    const base = buildWorldTimeline(events, {
      targetEventId: events[0]!.id,
      revealedThroughChapter: 420,
    })
    const transits = nenTransits({ chapters, abilities }, 420)
    const { index, timeline, frames } = synchronizedPositions(
      { events, chapters, characters, transits },
      base,
    )
    const totals: Record<string, number> = {}
    expect(reviews.size).toBe(119)
    for (const key of reviews.keys()) {
      const [ref, person] = key.split('/') as [string, string]
      const target = [...frames.values()].find(
        (f) => !f.moment.eventId.startsWith('phase:') && f.scenes[0]?.id === ref,
      )!.moment
      const result = positionAt({ ...timeline, target }, index.get(person) ?? [])
      const k = (target.chapter <= 400 ? 'books-' : 'catalogue-') + result.status
      totals[k] = (totals[k] ?? 0) + 1
      if (person === 'sakata') expect(result.locationId).toContain('1014')
      if (ref === '389.1') expect(result.sourceIds).toContain('388.3')
    }
    expect(totals).toEqual({
      'books-CONFIRMED': 5,
      'books-PROBABLE': 9,
      'books-POSSIBLE': 39,
      'books-LAST_KNOWN': 3,
      'catalogue-CONFIRMED': 1,
      'catalogue-PROBABLE': 29,
      'catalogue-POSSIBLE': 33,
    })
  })
  it('checks the 89 remaining hypotheses separately from new proclamation targets', () => {
    const base = buildWorldTimeline(events, {
      targetEventId: events[0]!.id,
      revealedThroughChapter: 420,
    })
    const { index, timeline, frames } = synchronizedPositions(
      { events, chapters, characters },
      base,
    )
    const byRef = new Map(
      [...frames.values()]
        .filter((f) => !f.moment.eventId.startsWith('phase:'))
        .map((f) => [f.scenes[0]?.id ?? '', f]),
    )
    const promoted = []
    expect(movementReviews.size).toBe(89)
    for (const key of movementReviews.keys()) {
      expect(reviews.has(key)).toBe(true)
      const [ref, id] = key.split('/') as [string, string]
      const target = byRef.get(ref)!.moment
      const result = positionAt({ ...timeline, target }, index.get(id) ?? [])
      if (result.status === 'PROBABLE') promoted.push(key)
      else expect(result.status, key).toBe('POSSIBLE')
    }
    const players = ['borksen', 'gelato', 'morena-prudo', 'orarge', 'voconte', 'yokotani']
    expect(promoted.sort()).toEqual([
      ...players.map((id) => '409.0/' + id),
      ...players.map((id) => '410.0/' + id),
      '414.2/bharate',
      '414.2/prince-luzurus',
      '414.2/rice',
      '415.0/balsamilco-might',
      '415.1/balsamilco-might',
    ])
    const order = timeline.moments.map((m) => m.eventId)
    for (const ref of ['415.2', '415.7', '417.2'])
      expect(order.indexOf(byRef.get(ref)!.moment.eventId)).toBeGreaterThan(
        order.indexOf(byRef.get('413.5')!.moment.eventId),
      )
  })
  it('requires both guards, matching times and an uninterrupted stay', () => {
    const base = buildWorldTimeline(events, {
      targetEventId: events[0]!.id,
      revealedThroughChapter: 420,
    })
    const { index, timeline, frames } = synchronizedPositions(
      { events, chapters, characters },
      base,
    )
    const byRef = new Map(
      [...frames.values()]
        .filter((f) => !f.moment.eventId.startsWith('phase:'))
        .map((f) => [f.scenes[0]?.id ?? '', f]),
    )
    const original = new Map(
      [...index].map(([id, rows]) => [id, rows.filter((r) => !r.supportedBy)]),
    )
    const status = (id: string, ref: string) =>
      positionAt({ ...timeline, target: byRef.get(ref)!.moment }, original.get(id)!).status
    const saved = original.get('yushohi')!
    original.delete('yushohi')
    applyMovements({ index: original, byRef, timeline })
    expect(status('rice', '414.2')).toBe('POSSIBLE')
    expect(status('balsamilco-might', '415.0')).toBe('POSSIBLE')
    original.set('yushohi', saved)
    const report = byRef.get('414.1')!.moment.time!
    report.earliest -= 1 / 60
    original.get('balsamilco-might')!.push({
      eventId: byRef.get('413.4')!.moment.eventId,
      sourceId: 'departure',
      revealedAtChapter: 413,
      kind: 'break',
      locationId: null,
    })
    applyMovements({ index: original, byRef, timeline })
    expect(status('rice', '414.2')).toBe('POSSIBLE')
    expect(status('balsamilco-might', '415.0')).toBe('POSSIBLE')
  })
  it('does not disclose the discovery of Balsamilco before chapter 417', () => {
    expect(snapshot(416)('balsamilco-might', 'scene:415.1').status).toBe('POSSIBLE')
    expect(snapshot(417)('balsamilco-might', 'scene:415.1')).toMatchObject({
      status: 'PROBABLE',
      sourceIds: expect.arrayContaining(['414.2', '417.2']),
    })
  })
  it('withholds the outcome of the fight until the second observation is available', () => {
    expect(snapshot(414)('ridge', '414.2').status).toBe('CONFIRMED')
    expect(snapshot(414)('ridge', '414.3').status).toBe('POSSIBLE')
    expect(snapshot(415)('ridge', '414.3').status).toBe('PROBABLE')
  })
  it('keeps the corridor apart from the two suites in 373', () => {
    const at = snapshot(373)
    expect(
      ['phase:373.0-0', 'phase:373.2-0', '373.2'].map(
        (ref) => at('prince-camilla', ref).locationId,
      ),
    ).toEqual([
      'tier-1-royal-residential-sector-room-1002',
      'tier-1-royal-residential-sector',
      'tier-1-royal-residential-sector-room-1001',
    ])
    expect(at('musse', '373.2').locationId).toBeNull()
  })
  it('dates the alarm, not the arrival, and keeps Kacho off the ship during the escape', () => {
    const at = snapshot(420)
    expect(at('prince-fugetsu', '374.2').locationId).toContain('1011')
    expect(at('prince-fugetsu', 'scene:374.3').locationId).toContain('1010')
    expect(at('prince-kacho', '383.3').locationId).toBeNull()
    expect(at('prince-fugetsu', '383.3').locationId).toBe('black-whale-1')
  })
  it('protects the floor of the hideout until triangulation', () => {
    const early = snapshot(399),
      later = snapshot(400)
    for (const ref of ['scene:398.2', '399.1']) {
      expect(early('hinrigh-biganduffno', ref).locationId).toBeNull()
      expect(later('hinrigh-biganduffno', ref).locationId).toBe('tier-2-heilly-secret-hideout')
    }
    expect(later('hinrigh-biganduffno', 'phase:399.1-0').locationId).toContain('3101')
  })
  it('keeps the two ends of the call and the original body separate', () => {
    const at = snapshot(420)
    expect(at('prince-benjamin', '411.1').locationId).toContain('1001')
    expect(at('balsamilco-might', '411.1').locationId).toContain('justice')
    expect(at('prince-halkenburg', '411.1').locationId).not.toBe('tier-2-ministry-of-justice')
  })
  it('separates the casino patrols, the encounter, the dodge and the exit', () => {
    const at = snapshot(420)
    const casino = { status: 'CONFIRMED', locationId: 'tier-1-vip-casino' }
    for (const ref of ['419.5', '420.1', '420.2', '420.3']) {
      expect(at('prince-tserriednich', ref), ref).toMatchObject(casino)
      expect(at('bonolenov-ndongo', ref), ref).not.toMatchObject(casino)
      if (ref === '420.2' || ref === '420.3') expect(at('hisoka', ref), ref).toMatchObject(casino)
      else expect(at('hisoka', ref), ref).not.toMatchObject(casino)
    }
    expect(at('hisoka', '420.4')).toMatchObject({ status: 'PROBABLE', locationId: 'tier-1' })
    expect(at('bonolenov-ndongo', '420.4')).toMatchObject({
      status: 'POSSIBLE',
      locationId: 'tier-1',
    })
    expect(at('hisoka', 'phase:420.3-0')).not.toMatchObject(casino)
    expect(at('prince-tserriednich', '420.4').locationId).toBe('tier-1-exterior-main-deck')
  })
})
