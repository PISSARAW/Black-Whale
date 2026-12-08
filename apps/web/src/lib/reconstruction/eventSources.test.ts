import { describe, expect, it } from 'vitest'
import { attachCatalogEventCitations, sourceIdsByEvent } from './eventSources'

describe('reconstruction event sources', () => {
  it('indexes world and presence evidence under the narrative event id', () => {
    expect(
      sourceIdsByEvent(
        [{ number: 390, events: [{ id: 'narrative-390-2', sequence: 2 }] }],
        [{ chapterNumber: 390, localSequence: 2, sourceIds: ['panel-a'] }],
        [{ fromEvent: { id: 'narrative-390-2' }, sources: [{ id: 'panel-b' }] }],
      ),
    ).toEqual({ 'narrative-390-2': ['panel-a', 'panel-b'] })
  })

  it('resolves a missing chapter citation by stable catalogue id within the reader cap', () => {
    const sourceId = 'ch-359-woody-is-found-dead'
    const sourceIds = { 'narrative-359-3': [] as string[] }
    const input = {
      catalog: [{ id: sourceId, sources: [{ chapterId: 'ch-359' }, { chapterId: 'ch-412' }] }],
      events: [{ id: 'narrative-359-3', sourceId }],
      sourceIds,
      maxChapter: 359,
    }
    const id = `catalog:${sourceId}:ch-359`
    expect(attachCatalogEventCitations({ ...input, records: [] })).toEqual([
      { id, chapterNumber: 359 },
    ])
    expect(sourceIds['narrative-359-3']).toEqual([id])

    sourceIds['narrative-359-3'] = ['verified-panel']
    const records = [{ id: 'verified-panel', chapterNumber: 359, page: 8 }]
    expect(attachCatalogEventCitations({ ...input, records })).toEqual(records)
    expect(sourceIds['narrative-359-3']).toEqual(['verified-panel'])
  })
})
