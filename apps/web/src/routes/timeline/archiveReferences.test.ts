import { describe, expect, it } from 'vitest'
import { archiveReferences } from './archiveReferences.server'

const onBoard = { id: 'on', chapter: 383, title: 'On board' }
const away = { id: 'away', chapter: 383, title: 'Away' }
const before = { id: 'before', chapter: 357, title: 'Before departure' }
const hidden = {
  id: 'ch-392-lynch-exposes-the-false-hisoka',
  chapter: 392,
  title: 'Revealed later',
}
const chapters = [{ number: 383, events: [{ publicId: 'on' }] }]

describe('timeline source anchors', () => {
  it('creates only missing anchors, including when a chapter also has ship events', () => {
    const groups = archiveReferences([onBoard, away, before], chapters)
    expect(groups).toMatchObject([
      { chapter: 383, anchor: undefined, entries: [away] },
      { chapter: 357, anchor: 'chapter-357', entries: [before] },
    ])
  })

  it('excludes future chapters and later revelations from the serialized references', () => {
    expect(archiveReferences([before], chapters, { storyline: true })).toEqual([])
    expect(archiveReferences([before, hidden], chapters, { limit: 356 })).toEqual([])
    expect(archiveReferences([hidden], chapters, { limit: 392 })).toEqual([])
    expect(archiveReferences([hidden], chapters, { limit: 405 })).toHaveLength(1)
  })
})
