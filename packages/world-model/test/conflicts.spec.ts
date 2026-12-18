import { describe, expect, it } from 'vitest'
import { resolveObservations } from '../src/conflicts.js'
import type { PositionObservation } from '../src/positions.js'

const a: PositionObservation = {
  eventId: 'e1',
  locationId: 'room-a',
  kind: 'sighting',
  revealedAtChapter: 390,
  sourceId: 'panel-a',
}
const b = { ...a, locationId: 'room-b', sourceId: 'panel-b', revealedAtChapter: 391 }

describe('resolveObservations for one body', () => {
  it('keeps events separate and merges repeated accounts without weighting them', () => {
    const other = { ...b, eventId: 'e2' }
    expect(resolveObservations([other, a, { ...a, sourceId: ' panel-a ' }])).toEqual([
      { ...other, sourceIds: ['panel-b'] },
      { ...a, sourceIds: ['panel-a'] },
    ])
  })

  it('preserves both sides of a conflict and recomputes when a source is removed', () => {
    const raw = [b, a, b]
    expect(resolveObservations(raw)).toEqual([
      {
        ...a,
        locationId: null,
        kind: 'conflict',
        sourceIds: ['panel-a', 'panel-b'],
        revealedAtChapter: 391,
      },
    ])
    expect(resolveObservations(raw)).toEqual(resolveObservations([...raw].reverse()))
    expect(resolveObservations(raw.filter((row) => row.sourceId !== b.sourceId))).toEqual([
      { ...a, sourceIds: ['panel-a'] },
    ])
  })

  it('prefers sightings to hints, without citing a contradicted hint as support', () => {
    const hint = { ...b, kind: 'hint' as const }
    expect(resolveObservations([hint, a])).toEqual([{ ...a, sourceIds: ['panel-a'] }])
    expect(resolveObservations([hint, { ...a, kind: 'hint' }])[0]?.kind).toBe('conflict')
  })

  it('uses archived positions only when no current evidence is available', () => {
    const history = { ...a, kind: 'history' as const }
    expect(resolveObservations([history])[0]?.kind).toBe('history')
    for (const kind of ['hint', 'deduction', 'sighting'] as const)
      expect(resolveObservations([history, { ...b, kind }])[0]).toMatchObject({
        kind,
        locationId: 'room-b',
        sourceIds: ['panel-b'],
      })
  })

  it('retains a break even beside a sighting and preserves an existing conflict', () => {
    const stop = { ...b, kind: 'break' as const, locationId: null }
    expect(resolveObservations([a, stop])).toEqual([{ ...stop, sourceIds: ['panel-b'] }])
    expect(resolveObservations([stop, ...resolveObservations([a, b])])).toEqual(
      resolveObservations([a, b]),
    )
  })
})
