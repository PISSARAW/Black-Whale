import { expect, it } from 'vitest'
import { buildWorldTimeline, positionAt } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { synchronizedPositions } from './synchronizedPositions'
import type { PositionCatalogue } from './worldObservations'

const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const characters = await readDataFile<PositionCatalogue['characters']>('characters/characters.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const targetEventId = 'ch-413-benjamin-proclaims-martial-law'
const room = (n: number) => 'tier-1-royal-residential-sector-room-' + n

function snapshot(revealedThroughChapter: number) {
  const base = buildWorldTimeline(events, { targetEventId, revealedThroughChapter })
  const { timeline, index } = synchronizedPositions({ events, characters, chapters }, base)
  return (person: string) => positionAt(timeline, index.get(person) ?? [])
}

it('keeps the interrupted game separate from the later door noise and final answer', () => {
  const at = snapshot(413)
  expect(at('prince-benjamin')).toMatchObject({ status: 'CONFIRMED', locationId: room(1001) })
  for (const id of ['borksen', 'morena-prudo', 'gelato', 'orarge', 'voconte', 'yokotani']) {
    const result = at(id)
    expect(result.status).toBe('POSSIBLE')
    expect(result.sourceIds.sort()).toEqual(['408.0', '413.5'])
  }
})

it('only infers receipt in 1004 and the VVIP area after the reaction shots are readable', () => {
  const early = snapshot(413)
  const at = snapshot(415)
  for (const id of ['salkov', 'prince-tserriednich']) {
    expect(early(id).sourceIds).not.toContain('415.4')
    expect(at(id)).toMatchObject({ status: 'PROBABLE', locationId: room(1004) })
    expect(at(id).sourceIds).toContain('415.4')
  }
  expect(at('prince-camilla')).toMatchObject({
    status: 'PROBABLE',
    locationId: 'tier-1-vvip-living-quarters',
  })
  expect(at('prince-tyson').status).not.toBe('CONFIRMED')
  expect(at('queen-oito').sourceIds).not.toContain('415.10')
})

it('does not pin Zhang Lei to the site of a previous crossing', () => {
  expect(snapshot(415)('prince-zhanglei').sourceIds).not.toContain('417.4')
  expect(snapshot(420)('prince-zhanglei')).toMatchObject({ status: 'UNKNOWN', locationId: null })
})
