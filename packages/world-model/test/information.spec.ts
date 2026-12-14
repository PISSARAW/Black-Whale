import { describe, expect, it } from 'vitest'
import {
  informationAt,
  possibleExposure,
  transmissionRecords,
  type InformationRecord,
} from '../src/information.js'

const fact: InformationRecord = {
  id: 'hideout',
  factId: 'heil-ly-hideout-location',
  actorId: 'phantom-troupe',
  state: 'inferred',
  chapter: 400,
  sourceId: 'transmitter',
}
const context = { chapter: 410, revealedThroughChapter: 410 }

describe('information available at a chapter', () => {
  it('keeps actors, groups and the reader separate even for a shared fact', () => {
    const rows = [
      { ...fact, id: 'other', actorId: 'borksen', chapter: 409, sourceId: 'discussion' },
      { ...fact, id: 'reveal', actorId: null, state: 'reader' as const },
      fact,
    ]
    const result = informationAt(rows, context)
    expect(result.map((entry) => [entry.actorId, entry.sinceChapter])).toEqual([
      [null, 400],
      ['phantom-troupe', 400],
      ['borksen', 409],
    ])
    expect(() => informationAt([{ ...fact, state: 'reader' }], context)).toThrow('reader')
  })

  it('keeps possible witnesses and listeners distinct from observed evidence', () => {
    const listener = possibleExposure(fact, 'guard', 'overheard')
    const witness = possibleExposure(fact, 'observer', 'witness')
    const observed = { ...fact, id: 'direct', actorId: 'observer', state: 'observed' as const }
    expect(informationAt([listener, observed, witness], context)).toMatchObject([
      { actorId: 'guard', state: 'possible', channel: 'overheard' },
      { actorId: 'observer', state: 'observed', sourceIds: ['transmitter'] },
    ])
  })

  it('records each transmission without granting knowledge to the sender or recipients', () => {
    const transfer = {
      id: 'call',
      senderId: 'sender',
      receiverIds: ['a', 'a'],
      factIds: ['report'],
      transmissionType: 'PHONE' as const,
      reliability: 'DECEPTIVE' as const,
    }
    const first = transmissionRecords(transfer, { chapter: 399, sourceId: 'phone' })
    const next = transmissionRecords(
      { ...transfer, id: 'call2', senderId: 'a', receiverIds: ['b'] },
      { chapter: 401, sourceId: 'relay' },
    )
    expect(informationAt([...next, ...first], context)).toMatchObject([
      {
        actorId: 'a',
        senderId: 'sender',
        state: 'reported',
        channel: 'PHONE',
        reliability: 'DECEPTIVE',
      },
      { actorId: 'b', senderId: 'a', state: 'reported', sinceChapter: 401 },
    ])
  })

  it('hides corrections until disclosure and applies rejection only at acquisition', () => {
    const rows: InformationRecord[] = [
      { ...fact, state: 'believed' },
      { ...fact, id: 'correction', sourceId: 'truth', state: 'mistaken', revealedAtChapter: 411 },
      { ...fact, id: 'denial', sourceId: 'denial', state: 'rejected', chapter: 412 },
    ]
    expect(informationAt(rows, context)).toMatchObject([
      { state: 'believed', recordIds: ['hideout'] },
    ])
    expect(informationAt(rows, { ...context, revealedThroughChapter: 412 })).toMatchObject([
      { state: 'mistaken', sourceIds: ['truth'] },
    ])
    expect(informationAt(rows, { chapter: 412, revealedThroughChapter: 412 })).toMatchObject([
      { state: 'rejected', sinceChapter: 412 },
    ])
  })

  it('deduplicates evidence and preserves the first chapter of a continuous state', () => {
    const repeat = { ...fact, id: 'second', chapter: 403 }
    expect(informationAt([repeat, fact, repeat], context)).toMatchObject([
      {
        sinceChapter: 400,
        chapter: 403,
        recordIds: ['hideout', 'second'],
        sourceIds: ['transmitter'],
      },
    ])
  })

  it('filters before validation and fails closed on invalid reading bounds', () => {
    const hidden = { ...fact, actorId: null, revealedAtChapter: 411 }
    expect(informationAt([hidden], context)).toEqual([])
    expect(informationAt([fact], { ...context, chapter: 411 })).toEqual([])
    expect(informationAt([fact], { ...context, revealedThroughChapter: NaN })).toEqual([])
  })
})
