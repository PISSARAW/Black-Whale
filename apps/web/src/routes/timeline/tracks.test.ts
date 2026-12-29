import { describe, expect, it } from 'vitest'
import type { Chapter, Scene } from './navigation'
import {
  peopleIn,
  visibleTracks,
  compareTracks,
  matchingChapters,
  orderedScenes,
  periods,
} from './tracks'

function scene(id: string, participants: string[], ordinal: number) {
  return {
    id,
    ordinal,
    occurredAtHours: null,
    occurredAtLabel: 'Day 1',
    art: { participants: participants.map((id) => ({ id, name: id })), cast: [] },
  } as unknown as Scene['event']
}
const chapters = [
  {
    number: 359,
    events: [
      scene('a', ['kurapika'], 1),
      scene('b', ['oito'], 3),
      scene('c', ['kurapika', 'bill'], 4),
    ],
  },
  { number: 360, events: [scene('d', ['kurapika', 'oito', 'bill'], 2), scene('e', [], 5)] },
] as Chapter[]
const people = peopleIn(chapters)
const selected = visibleTracks('kurapika,oito,bill', people)

describe('parallel journeys', () => {
  it('validates a comparison against disclosed participants in the requested order', () => {
    expect(visibleTracks('bill,unknown,kurapika,bill', people).map((p) => p.id)).toEqual([
      'bill',
      'kurapika',
    ])
    expect(visibleTracks('kurapika,unknown', people)).toEqual([])
    expect(visibleTracks(null, people)).toEqual([])
    expect(people.find((p) => p.id === 'kurapika')?.count).toBe(3)
  })
  it('counts shared scenes once and never joins unrelated scenes by date', () => {
    const result = compareTracks(chapters, selected)
    expect([...result.lanes]).toEqual([
      ['a', [0]],
      ['b', [1]],
      ['c', [0, 2]],
      ['d', [0, 1, 2]],
    ])
    expect(result.shared).toBe(2)
    expect(result.counts).toEqual([3, 2, 2])
    const shared = compareTracks(chapters, selected, 'all')
    expect([...shared.lanes.keys()]).toEqual(['c', 'd'])
    expect(shared.counts).toEqual([2, 1, 2])
  })
  it('applies filters before computing columns and respects both reading orders', () => {
    const filtered = matchingChapters(chapters, (id) => id !== 'c')
    const result = compareTracks(filtered, selected)
    expect(result.shared).toBe(1)
    const visible = matchingChapters(filtered, (id) => result.lanes.has(id))
    expect(orderedScenes(visible, 'story').map((s) => s.event.id)).toEqual(['a', 'b', 'd'])
    expect(orderedScenes(visible, 'chronological').map((s) => s.event.id)).toEqual(['a', 'd', 'b'])
  })
  it('preserves uncertainty between days and groups events by their own clock', () => {
    const rows = orderedScenes(chapters, 'story').map((item, i) => ({
      ...item,
      event: {
        ...item.event,
        occurredAtLabel: ['Day 1', 'Day 1 · Sunday', 'Day 1 – Day 2', '≈ Day 2', null][i] ?? null,
      },
    }))
    expect(periods(rows, 'chronological', 'fr').map((p) => [p.title, p.scenes.length])).toEqual([
      ['Jour 1', 2],
      ['Jour 1 – Jour 2', 1],
      ['Jour 2', 1],
      ['Date inconnue', 1],
    ])
    expect(periods(rows, 'story', 'en').map((p) => p.title)).toEqual(['Chapter 359', 'Chapter 360'])
  })
})
