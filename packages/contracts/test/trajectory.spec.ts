import { describe, expect, it } from 'vitest'
import { trajectoryLegSchema } from '../src/trajectory'

const leg = { location: 'room-a', fromChapterId: 'ch-365.2' }

describe('trajectory presence kinds', () => {
  it.each([
    { presenceKind: 'SIGHTING', untilChapterId: 'ch-366' },
    { presenceKind: 'CONTINUOUS' },
    { presenceKind: 'CONTINUOUS', untilChapterId: 'ch-unknown' },
    { presenceKind: 'GUESS' },
  ])('rejects invalid evidence %j', (declaration) => {
    expect(trajectoryLegSchema.safeParse({ ...leg, ...declaration }).success).toBe(false)
  })

  it.each([
    {},
    { presenceKind: 'SIGHTING' },
    { presenceKind: 'CONTINUOUS', untilChapterId: 'ch-366' },
  ])('preserves editorial metadata %j', (declaration) => {
    const row = { ...leg, ...declaration, annotation: 'reviewed' }
    expect(trajectoryLegSchema.parse(row)).toEqual(row)
  })
})
