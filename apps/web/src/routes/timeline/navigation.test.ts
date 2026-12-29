import { describe, expect, it } from 'vitest'
import { anchors, deckAt, roomAt, sceneDay, voyageDay, type Scene } from './navigation'

describe('voyage navigation', () => {
  it('uses the noon departure and the midnight rollover', () => {
    expect([0, 11.99, 12, 36].map(voyageDay)).toEqual([1, 1, 2, 3])
  })
  it('accepts a known day without inferring one from a date range', () => {
    const labels = ['Day 1', 'Jour 2', 'Day 3 – Day 4', 'Day 0', 'Day 57', null]
    expect(
      labels.map((occurredAtLabel) => sceneDay({ occurredAtHours: null, occurredAtLabel })),
    ).toEqual([1, 2, null, null, null, null])
    expect(sceneDay({ occurredAtHours: 36, occurredAtLabel: 'Day 2' })).toBe(3)
  })
  it('does not pin uncertain or pre-departure scenes to a day', () => {
    expect([null, -1, Number.NaN, Infinity, 56 * 24].map(voyageDay)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ])
  })
  it('retains the first scene in the selected order for each dated day', () => {
    const items = [36, null, 0, 1].map((occurredAtHours, id) => ({
      event: { occurredAtHours, id: String(id) },
    })) as Scene[]
    expect(anchors(items).map(([day, item]) => [day, item.event.id])).toEqual([
      [1, '2'],
      [3, '0'],
    ])
  })
  it('reads only a documented tier and numbered room', () => {
    const id = 'tier-1-royal-residential-sector-room-1014-bathroom'
    expect([deckAt(id), roomAt(id)]).toEqual([1, '1014'])
    expect([deckAt('tier-10'), deckAt(null), roomAt('tier-3')]).toEqual([null, null, undefined])
  })
})
