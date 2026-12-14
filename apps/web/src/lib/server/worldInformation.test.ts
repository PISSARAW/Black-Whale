import { describe, expect, it } from 'vitest'
import { worldInformation } from './worldInformation'

describe('information in the sourced reading guides', () => {
  it('distinguishes a report from a deduction and keeps the reader-only condition private', async () => {
    expect(await worldInformation('borksen', 406)).toEqual([])
    const rows = await worldInformation('borksen', 409)
    expect(rows.map((row) => [row.chapter, row.state, row.senderId])).toEqual([
      [407, 'reported', 'morena-prudo'],
      [408, 'reported', 'morena-prudo'],
      [409, 'inferred', undefined],
    ])
    expect(rows[1]?.sourceId).toBe('/events/ch-408-morena-reveals-her-goal-and-origins')
    expect(rows[2]?.textFr).toContain('Déduction')
    expect(rows[2]?.text).toContain('Deduction')
    expect(rows[2]?.sourceId).toContain('#chapter-409')
    expect(JSON.stringify(rows)).not.toContain('kiss')
  })

  it('does not disclose the flashback before the reveal', async () => {
    expect(await worldInformation('lynch-fullbokko', 404)).toEqual([])
    expect(await worldInformation('lynch-fullbokko', 405)).toMatchObject([
      { chapter: 392, state: 'observed' },
    ])
  })

  it('keeps speakers, groups and the reader separate', async () => {
    const rows = await worldInformation('', 369)
    expect(rows).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ actorId: 'class-envoys', senderId: 'kurapika' }),
        expect.objectContaining({ actorId: 'loberry', state: 'observed' }),
      ]),
    )
    expect(await worldInformation('kurapika', 369)).toEqual([])
    expect(await worldInformation('reader', 420)).toEqual([])
    expect(await worldInformation('', NaN)).toEqual([])
  })

  it('does not spread a shared fact from one actor to another', async () => {
    const rows = await worldInformation('', 408)
    const actors = rows
      .filter((row) => row.factId === 'heil-ly-hideout-location')
      .map((row) => row.actorId)
    expect(actors).toEqual(['phantom-troupe'])
    expect(rows.every((row) => row.chapter <= 408 && row.sourceIds.includes(row.sourceId))).toBe(
      true,
    )
  })
})
