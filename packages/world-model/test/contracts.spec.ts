import { describe, expect, it } from 'vitest'
import {
  assertionAppliesAt,
  assertionFromClaim,
  defineReconstructionClaim,
} from '../src/contracts.js'

const claim = defineReconstructionClaim({
  id: 'position',
  subject: { id: 'body-1', type: 'BODY' },
  predicate: 'location',
  eventId: 'start',
  interval: {
    from: { eventId: 'start', ordinal: 10 },
    until: { eventId: 'end', ordinal: 20 },
  },
  value: { locationId: 'room-1014' },
  precision: 'EXACT_ROOM',
  certainty: 'CONFIRMED',
  sourceIds: ['panel', 'panel'],
  method: 'explicit',
})
const start = { targetEventId: 'start', revealedThroughChapter: 390 }
const middle = { ...start, targetEventId: 'middle' }
const metadata = { revealedAtChapter: 390 }

describe('legacy reconstruction bridge', () => {
  it.each(['SIGHTING', 'UNSPECIFIED'] as const)(
    'limits %s to the evidence event',
    (presenceKind) => {
      const row = assertionFromClaim(claim, { ...metadata, presenceKind })
      expect(row.sourceIds).toEqual(['panel'])
      expect(assertionAppliesAt(row, start, null)).toBe(true)
      expect(assertionAppliesAt(row, middle, 15)).toBe(false)
    },
  )

  it('only extends an explicitly continuous stay with known half-open bounds', () => {
    const continuous = { ...metadata, presenceKind: 'CONTINUOUS' } as const
    const row = assertionFromClaim(claim, continuous)
    expect(assertionAppliesAt(row, start, 10)).toBe(true)
    expect(assertionAppliesAt(row, middle, 15)).toBe(true)
    expect(assertionAppliesAt(row, { ...start, targetEventId: 'end' }, 20)).toBe(false)
    expect(assertionAppliesAt(row, middle, null)).toBe(false)
    const open = assertionFromClaim(
      { ...claim, interval: { ...claim.interval, until: null } },
      continuous,
    )
    expect(assertionAppliesAt(open, middle, 15)).toBe(false)
  })

  it('does not promote editorial or historical evidence', () => {
    const probable = assertionFromClaim(
      { ...claim, certainty: 'PROBABLE', method: 'editorial-inference' },
      metadata,
    )
    expect(probable).toMatchObject({ certainty: 'PROBABLE', method: 'EDITORIAL' })
    const last = assertionFromClaim({ ...claim, certainty: 'LAST_KNOWN' }, metadata)
    expect(last).toMatchObject({ certainty: 'UNKNOWN', method: 'LAST_KNOWN' })
    expect(assertionAppliesAt(last, start, 10)).toBe(false)
  })

  it('respects disclosure independently of event order', () => {
    const row = assertionFromClaim(claim, { revealedAtChapter: 391 })
    expect(row.presenceKind).toBe('UNSPECIFIED')
    expect(assertionAppliesAt(row, start, 10)).toBe(false)
    expect(() => assertionFromClaim(claim, { revealedAtChapter: NaN })).toThrow(RangeError)
  })
})
