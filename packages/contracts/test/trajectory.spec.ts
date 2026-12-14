import { describe, expect, it } from 'vitest'
import { trajectoryLegSchema, trajectoryEvidence } from '../src/trajectory'

const leg = { location: 'room-a', fromChapterId: 'ch-365.2' }

describe('trajectory presence kinds', () => {
  it.each([
    { presenceKind: 'SIGHTING', fromChapterId: 'ch-365' },
    { presenceKind: 'SIGHTING', fromChapterId: 'ch-unknown' },
    { presenceKind: 'SIGHTING', fromChapterId: 'ch-365.1000' },
    { presenceKind: 'CONTINUOUS' },
    { presenceKind: 'CONTINUOUS', untilChapterId: 'ch-unknown' },
    { presenceKind: 'GUESS' },
  ])('rejects invalid evidence %j', (declaration) => {
    expect(trajectoryLegSchema.safeParse({ ...leg, ...declaration }).success).toBe(false)
  })

  it.each([
    {},
    { presenceKind: 'SIGHTING' },
    { presenceKind: 'SIGHTING', untilChapterId: 'ch-366' },
    { presenceKind: 'CONTINUOUS', untilChapterId: 'ch-366' },
  ])('preserves editorial metadata %j', (declaration) => {
    const row = { ...leg, ...declaration, annotation: 'reviewed' }
    expect(trajectoryLegSchema.parse(row)).toEqual(row)
  })
})

it('keeps simultaneous sightings bounded at the observed event independently of the map', () => {
  const observations = trajectoryEvidence([
    leg,
    { ...leg, presenceKind: 'SIGHTING', untilChapterId: 'ch-366' },
    { ...leg, presenceKind: 'SIGHTING', location: 'room-b' },
  ])
  expect(observations).toMatchObject([
    { index: 1, location: 'room-a', throughChapterId: 'ch-365.2' },
    { index: 2, location: 'room-b', throughChapterId: 'ch-365.2' },
  ])
  for (const point of observations) expect(point).not.toHaveProperty('untilChapterId')
})
