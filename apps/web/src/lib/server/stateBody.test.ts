import { describe, expect, it } from 'vitest'
import { buildWorldTimeline, statesAt, type WorldTimeEvent } from '@black-whale/world-model'
import { readDataFile } from './data-files'
import { readableEvent } from '@black-whale/archive/server/eventReveals'
import { bodyEvidence, bodyLabels } from './stateBody'

const events = await readDataFile<WorldTimeEvent[]>('events/events.json')
const evidence = bodyEvidence(events)

function at(targetEventId: string, revealedThroughChapter: number) {
  return statesAt(buildWorldTimeline(events, { targetEventId, revealedThroughChapter }), evidence)
}

describe('sourced body observations aboard the Black Whale', () => {
  it('resolves every reviewed subject, reference and bilingual label', async () => {
    const people = await readDataFile<{ id: string }[]>('characters/characters.json')
    expect(evidence).toHaveLength(87)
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

it('tracks the injured body, the two deaths in 302 and the reported awakening', () => {
  for (const [subjectId, value] of [
    ['terebellum', 'injured'],
    ['fukataki', 'dead'],
    ['moswana', 'dead'],
    ['balsamilco-might', 'awake'],
  ]) {
    expect(evidence).toContainEqual(expect.objectContaining({ subjectId, value }))
  }
  expect(
    evidence.some(
      (e) =>
        ['perigord', 'yokotani', 'prince-tserriednich'].includes(e.subjectId) &&
        e.value === 'injured',
    ),
  ).toBe(false)
})

it('keeps the death of an occupied body distinct from the fate of either mind', () => {
  for (const subjectId of ['prince-halkenburg', 'shikaku']) {
    expect(evidence).toContainEqual(
      expect.objectContaining({ subjectId, kind: 'health', key: 'body', value: 'body-death' }),
    )
    expect(evidence.some((e) => e.subjectId === subjectId && e.value === 'dead')).toBe(false)
  }
  for (const subjectId of ['kurton', 'tuffdy', 'prince-salesale'])
    expect(evidence).toContainEqual(
      expect.objectContaining({ subjectId, kind: 'life', value: 'dead' }),
    )
})

it('stops identifying a host at the identity check without moving the original body', () => {
  const host = (id: string, ch: number) =>
    at(id, ch).find((r) => r.subjectId === 'prince-halkenburg' && r.key === 'host')
  expect(host('ch-411-halkenburg-calls-benjamin-from-balsamilco-s-body', 411)).toMatchObject({
    status: 'CONFIRMED',
    value: 'balsamilco-body',
  })
  expect(host('ch-417-balsamilco-and-coventoba-are-held-under-surveillance', 417)).toMatchObject({
    status: 'UNKNOWN',
    value: null,
  })
})
it('records the constrained action separately from a host transfer', () => {
  for (const [id, chapter, subjectId, key, value] of [
    ['ch-360-sayird-is-manipulated', 360, 'sayird', 'agency', 'controlled-action'],
    [
      'ch-386-shikaku-s-occupied-body-dies-outside-room-1007',
      386,
      'sumidori',
      'host',
      'shikaku-body',
    ],
    ['ch-410-borksen-accepts-morena-s-offer', 410, 'borksen', 'choice', 'restricted-answer'],
  ] as const)
    expect(at(id, chapter)).toContainEqual(
      expect.objectContaining({ subjectId, key, value, status: 'CONFIRMED' }),
    )
})

it('records Owl only at the casino change, without extending the disguise to the deck', () => {
  const casino = 'ch-405-the-real-hisoka-appears-at-the-tier-1-casino'
  const exit = 'ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck'
  const owl = (id: string, limit: number) =>
    at(id, limit).find((r) => r.subjectId === 'bonolenov-ndongo' && r.key === 'appearance')
  expect(owl(casino, 405)).toMatchObject({ value: 'mask-owl', status: 'CONFIRMED' })
  expect(owl(exit, 420)?.status).not.toBe('CONFIRMED')
})

it('records both sides of the contact without granting a borrowed ability or dating its release', () => {
  const id = 'ch-414-yushohi-and-chiyamasi-prepare-to-breach-room-1009'
  expect(
    evidence.filter((e) => e.eventId === id).map((e) => [e.subjectId, e.key, e.value]),
  ).toEqual([
    ['chiyamasi', 'muteking', 'muteking-charge'],
    ['yushohi', 'muteking', 'muteking-contact'],
  ])
})

it('ends each observed effect on its own host and only after the relevant chapter', () => {
  for (const [subject, id, key, value] of [
    ['sayird', 'ch-361-kurapika-steals-sayird-s-ability', 'agency', 'agency-restored'],
    ['loberry', 'ch-369-silent-majority-possesses-loberry', 'silent-majority', 'doll-visible'],
    ['loberry', 'ch-370-silent-majority-kills-barrigen', 'silent-majority', 'doll-gone'],
    [
      'koroabde',
      'ch-381-predator-devours-sale-sale-s-guardian-spirit-beast',
      'smoke-clone',
      'smoke-cleared',
    ],
  ] as const) {
    const chapter = Number(id.split('-')[1])
    const match = (n: number) =>
      at(id, n).filter((row) => row.subjectId === subject && row.key === key)
    expect(match(chapter)).toMatchObject([{ value }])
    expect(() => match(chapter - 1)).toThrow('Target unavailable')
  }
})
