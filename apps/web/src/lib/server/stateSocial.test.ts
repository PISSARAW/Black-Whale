import { describe, expect, it } from 'vitest'
import type { WorldTimeEvent } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { socialEvidence, socialLabels } from './stateSocial'

const events = () => readDataFile<WorldTimeEvent[]>('events/events.json')

describe('social evidence on board', () => {
  it('links all six kinds to real subjects, bilingual labels and unique event pages', async () => {
    const catalogue = await events()
    const characters = await readDataFile<{ id: string }[]>('characters/characters.json')
    const rows = socialEvidence(catalogue)
    expect([...new Set(rows.map((r) => r.kind))].sort()).toEqual([
      'access',
      'alliance',
      'authority',
      'communication',
      'intention',
      'mission',
    ])
    expect([...new Set(rows.map((r) => r.value))].sort()).toEqual(Object.keys(socialLabels).sort())
    for (const row of rows) {
      expect(characters.some((c) => c.id === row.subjectId)).toBe(true)
      expect(catalogue.filter((e) => e.id === row.sourceId)).toMatchObject([
        { id: row.eventId, chapter: row.revealedAtChapter },
      ])
      expect(socialLabels[row.value!]).toEqual([
        expect.stringMatching(/\S/),
        expect.stringMatching(/\S/),
      ])
      expect(row.untilEventId).toBeUndefined()
    }
  })

  it('does not turn a proposal into an alliance before acceptance', async () => {
    const catalogue = await events()
    const before = catalogue.filter((e) => e.chapter < 410)
    expect(socialEvidence(before).some((r) => r.subjectId === 'borksen')).toBe(false)
    const acceptance = catalogue.find((e) => e.id === 'ch-410-borksen-accepts-morena-s-offer')!
    expect(socialEvidence([acceptance])).toMatchObject([
      { subjectId: 'borksen', kind: 'alliance', revealedAtChapter: 410 },
    ])
    expect(socialEvidence([{ ...acceptance, chapter: 407 }])).toEqual([])
  })

  it('keeps distinct assignments separate and attributes the call to the speaker', async () => {
    const rows = socialEvidence(await events())
    const assignments = rows.filter((r) => r.subjectId === 'furykov' && r.kind === 'mission')
    expect(new Set(assignments.map((r) => r.key))).toEqual(new Set(['surveillance', 'teaching']))
    expect(rows.filter((r) => r.value === 'funeral-call')).toMatchObject([
      { subjectId: 'prince-halkenburg', revealedAtChapter: 411 },
    ])
  })
})
