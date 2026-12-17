import { describe, expect, it, vi } from 'vitest'
import { illustrate } from './timelineArt.server'
import { treatment } from './treatment.server'

vi.mock('$app/paths', () => ({ base: '' }))

const source = {
  id: 'ch-359-woody-is-found-dead',
  chapter: 359,
  title: 'Woody dies in room 1014',
  summary: 'Kurapika arrives.',
}
const woody = { id: 'woody', canonicalName: 'Woody', firstAppearanceChapterId: 'ch-358' }
const scene = { event: source.title, charactersInvolved: ['woody', 'woody', 'bill'] }
describe('timeline illustration', () => {
  it('emphasizes an identified event with a room and named cast only', () => {
    const people = new Map([
      ['woody', woody],
      ['bill', { ...woody, id: 'bill', canonicalName: 'Bill' }],
    ])
    const art = illustrate(source, [scene], people)
    expect(art).toMatchObject({ category: 'loss', scale: 'major', cast: [{ name: 'Woody' }] })
    expect(art.room).toContain('woble-bathroom.webp')
  })
  it('withholds identities revealed after the event', () => {
    const people = new Map([['woody', { ...woody, identityRevealedInChapterId: 'ch-360' }]])
    expect(illustrate(source, [scene], people).cast).toEqual([])
  })
  it('never borrows a cast from another scene with the same title', () => {
    expect(
      illustrate(source, [{ ...scene, worldEventId: 'another' }], new Map([['woody', woody]])).cast,
    ).toEqual([])
  })
  it('falls back to a plain card for an unknown event and room', () => {
    const art = illustrate(
      { ...source, id: 'future' },
      [{ ...scene, locationId: 'unknown' }],
      new Map(),
    )
    expect(art).toEqual({
      category: 'story',
      scale: 'regular',
      cast: [],
      participants: [],
      location: 'unknown',
      room: undefined,
    })
  })
  it('uses the public identifier for landmarks', () => {
    expect(treatment('ch-359-ship-departs')).toEqual({ category: 'travel', scale: 'landmark' })
  })
})
