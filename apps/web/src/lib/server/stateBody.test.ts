import { describe, expect, it } from 'vitest'
import { buildWorldTimeline, statesAt, type WorldTimeEvent } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { readableEvent } from './eventReveals'
import { bodyEvidence, bodyLabels } from './stateBody'

const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
const evidence = bodyEvidence(events)

function at(targetEventId: string, revealedThroughChapter: number) {
  return statesAt(buildWorldTimeline(events, { targetEventId, revealedThroughChapter }), evidence)
}

describe('sourced body observations aboard the Black Whale', () => {
  it('resolves every reviewed subject, reference and bilingual label', async () => {
    const people = await readDataFile<{ id: string }[]>('characters/characters.json')
    expect(evidence).toHaveLength(32)
    expect([...new Set(evidence.map((e) => e.kind))].sort()).toEqual([
      'consciousness',
      'health',
      'identity',
      'life',
      'nen',
      'possession',
    ])
    for (const row of evidence) {
      expect(people.some((p) => p.id === row.subjectId)).toBe(true)
      expect(row.eventId).toBe(row.sourceId)
      expect(readableEvent(row.sourceId, row.revealedAtChapter)).toBe(true)
      if (row.value) expect(bodyLabels[row.value]?.filter(Boolean)).toHaveLength(2)
    }
  })

  it('rejects a matching slug with missing or unrelated citations', () => {
    const woody = events.find((e) => e.id === 'ch-359-woody-is-found-dead')!
    const copy = { ...woody, sources: [{ chapterId: 'ch-360' }] }
    expect(bodyEvidence([copy])).toEqual([])
    const missing = { ...woody, sources: undefined }
    expect(bodyEvidence([missing])).toEqual([])
  })

  it('hides retrospective sources until their reveal chapters', () => {
    for (const [id, reveal] of [
      ['ch-368-momoze-is-assassinated', 372],
      ['ch-392-lynch-exposes-the-false-hisoka', 405],
      ['ch-393-bonolenov-kills-lynch', 405],
    ] as const) {
      expect(at(id, reveal - 1).some((row) => row.sourceIds.includes(id))).toBe(false)
      expect(at(id, reveal).some((row) => row.sourceIds.includes(id))).toBe(true)
    }
  })

  it('keeps post-mortem Nen separate from the life of its owner', () => {
    const rows = at('ch-383-kacho-dies-and-without-you-awakens', 383).filter(
      (row) => row.subjectId === 'prince-kacho',
    )
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ kind: 'life', value: 'dead', status: 'CONFIRMED' }),
        expect.objectContaining({ kind: 'nen', value: 'without-you', status: 'CONFIRMED' }),
      ]),
    )
    expect(
      evidence.some((row) => row.subjectId === 'prince-halkenburg' && row.value === 'dead'),
    ).toBe(false)
    expect(
      evidence.some((row) => row.subjectId === 'prince-tserriednich' && row.value === 'dead'),
    ).toBe(false)
  })

  it('records waking without inventing exact hours of unconsciousness', () => {
    const awake = at('ch-369-kurapika-wakes-from-a-nine-hour-black-out', 369)
    expect(
      awake.find((row) => row.subjectId === 'kurapika' && row.kind === 'consciousness'),
    ).toMatchObject({ value: 'awake', status: 'CONFIRMED' })
  })
})
