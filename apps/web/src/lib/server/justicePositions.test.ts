import { expect, it } from 'vitest'
import { buildWorldTimeline, positionAt } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { synchronizedPositions } from './synchronizedPositions'
import type { PositionCatalogue } from './worldObservations'

const events = await readDataFile<PositionCatalogue['events']>('events/events.json')
const characters = await readDataFile<PositionCatalogue['characters']>('characters/characters.json')
const chapters = await readDataFile<PositionCatalogue['chapters']>('chapters/chapters.json')
const targetEventId = 'ch-410-benjamin-presses-the-justice-bureau-for-martial-law'

function snapshot(revealedThroughChapter: number) {
  const base = buildWorldTimeline(events, { targetEventId, revealedThroughChapter })
  const { timeline, index } = synchronizedPositions({ events, characters, chapters }, base)
  return (person: string) => positionAt(timeline, index.get(person) ?? [])
}

const bureau = 'tier-2-ministry-of-justice'
const witnesses = ['prince-benjamin', 'mizaistom-nana', 'botobai-gigante', 'kaiser']
it.each([410, 413, 417, 420])(
  'keeps the hearing distinct from the escort and the succession plan through %i',
  (cap) => {
    const at = snapshot(cap)
    for (const id of witnesses) {
      expect(at(id), id).toMatchObject({ status: 'CONFIRMED', locationId: bureau })
      expect(at(id).sourceIds).toContain('410.2')
    }
    for (const id of [
      'salkov',
      'danjin',
      'chiyamasi',
      'coventoba',
      'balsamilco-might',
      'prince-halkenburg',
      'prince-zhanglei',
      'onior-longbao',
      'prince-tserriednich',
      'prince-luzurus',
      'nasubi-hui-guo-rou',
    ]) {
      const row = at(id)
      expect(row.sourceIds, id).not.toContain('410.2')
      expect(row, id).not.toMatchObject({ status: 'CONFIRMED', locationId: bureau })
    }
  },
)
