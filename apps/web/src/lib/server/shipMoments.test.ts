import { describe, it, expect } from 'vitest'
import { buildWorldTimeline } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import type { PositionCatalogue } from './worldObservations'
import { synchronizedPositions } from './synchronizedPositions'
import { shipMoments } from './shipMoments'

const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const characters = await readDataFile<PositionCatalogue['characters']>('characters/characters.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const attack = 'ch-373-camilla-attacks-benjamin'
const resurrection = 'ch-373-camilla-resurrects-after-musse-kills-her'
function snapshot(limit: number) {
  return synchronizedPositions(
    { events, chapters, characters },
    buildWorldTimeline(events, { targetEventId: attack, revealedThroughChapter: limit }),
  )
}
describe('ship reconstruction timeline', () => {
  it('exposes every intermediate moment once, in model order within its chapter', () => {
    const sync = snapshot(420)
    const moments = shipMoments(sync, new Set(events.map((e) => e.id)))
    for (const chapter of new Set(sync.timeline.moments.map((m) => m.chapter))) {
      const expected = sync.timeline.moments
        .filter((m) => m.chapter === chapter && /^(phase|scene):/.test(m.eventId))
        .map((m) => m.eventId)
      const actual = moments
        .filter((m) => sync.frames.get(m.anchor)?.moment.chapter === chapter)
        .flatMap((m) => (m.step ? [m.step.id] : []))
      expect(actual, String(chapter)).toEqual(expected)
    }
  })
  it('keeps the corridor between the suites and respects the reader horizon', () => {
    const sync = snapshot(373)
    const visible = shipMoments(sync, new Set([resurrection, attack]))
    expect(visible.map((m) => m.step?.id ?? m.anchor)).toEqual([
      'phase:373.0-0',
      'scene:373.0',
      'phase:373.1-0',
      resurrection,
      'phase:373.1-1',
      'phase:373.2-0',
      'phase:373.2-1',
      attack,
      'phase:373.2-2',
    ])
    expect(
      shipMoments(sync, new Set([resurrection])).some((m) => m.step?.id === 'phase:373.2-0'),
    ).toBe(false)
    expect(shipMoments(sync).some((m) => m.anchor.startsWith('ch-374-'))).toBe(false)
  })
})
