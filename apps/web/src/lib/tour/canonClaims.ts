import type { Claim } from './canonAudit'

/** Independently maintained assertions transcribed from the documented room notes.
 * Repeated observations concern the same bed, not every furnishing in the suite. */
function bed(number: string, pages: [number, string][]): Claim[] {
  const spaceId = 'tier-1-royal-residential-sector-room-' + number + '-bedroom'
  return pages.map(([chapter, page]) => ({
    spaceId,
    itemId: spaceId + '-bed-01',
    chapter,
    reference: 'p. ' + page,
    epoch: 'voyage',
    state: 'present',
  }))
}
export const canonClaims: Claim[] = [
  ...bed('1008', [
    [366, '6'],
    [381, '15'],
    [382, '17'],
  ]),
  ...bed('1011', [
    [366, '3'],
    [374, '9–11'],
  ]),
  ...bed('1012', [
    [366, '2'],
    [368, '3 et 9'],
  ]),
  {
    spaceId: 'tier-1-banquet-hall',
    itemId: 'tier-1-banquet-hall-throne-dais',
    chapter: 359,
    reference: 'banquet',
    epoch: 'departure',
    state: 'present',
  },
]
