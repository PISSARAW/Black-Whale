import { describe, expect, it } from 'vitest'
import { auditTrajectories } from '../src/trajectory-audit'
import { loadCatalogue } from '../src/catalogue'

const first = { location: 'room-a', fromChapterId: 'ch-360.2' }
const next = { location: 'room-b', fromChapterId: 'ch-370' }

describe('trajectory evidence', () => {
  it('does not turn a legacy handoff, explicit end or open leg into attested continuity', () => {
    const report = auditTrajectories([
      { id: 'a', mapTrajectory: [first, next] },
      { id: 'b', mapTrajectory: [{ ...first, untilChapterId: 'ch-368', certainty: 'PROBABLE' }] },
      { id: 'c' },
    ])
    expect(report.summary).toEqual({
      characters: 3,
      withRoute: 2,
      legs: 3,
      implicitCertainty: 2,
      open: 1,
      handoff: 1,
      explicit: 1,
      sightings: 0,
      continuous: 0,
      needsReview: 3,
    })
    expect(report.withoutRoute).toEqual(['c'])
    expect(report.legs[0]).toMatchObject({
      presenceKind: 'UNSPECIFIED',
      certainty: 'CONFIRMED',
      implicitCertainty: true,
      until: { chapterId: 'ch-370', exclusive: false },
    })
  })

  it('closes a sighting immediately after its event even when a later leg exists', () => {
    const report = auditTrajectories([
      {
        id: 'a',
        mapTrajectory: [
          { ...first, presenceKind: 'SIGHTING' },
          { ...next, presenceKind: 'CONTINUOUS', untilChapterId: 'ch-371' },
        ],
      },
    ])
    expect(report.summary).toMatchObject({ sightings: 1, continuous: 1, needsReview: 0 })
    expect(report.legs.map((leg) => leg.until)).toEqual([
      { chapterId: 'ch-360.2', exclusive: true },
      { chapterId: 'ch-371', exclusive: true },
    ])
  })

  it('accounts for every declared leg without changing the catalogue', () => {
    const { characters } = loadCatalogue()
    const { summary, legs } = auditTrajectories(characters)
    expect(summary.legs).toBe(characters.flatMap((c) => c.mapTrajectory ?? []).length)
    expect(summary.open + summary.handoff + summary.explicit + summary.sightings).toBe(legs.length)
    expect(summary.continuous + summary.needsReview + summary.sightings).toBe(legs.length)
  })
})
