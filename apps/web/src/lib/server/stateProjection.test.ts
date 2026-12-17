import { expect, it } from 'vitest'
import { stateSnapshot } from './stateProjection'
import { answer } from './answers'
import { parseQuestion } from './question'
import { load } from '../../routes/investigation/[caseId]/+page.server'
import { readerReconstruction } from './worldPositions'
import type { SpoilerFilteredWorld } from './spoilerWorld'
import type { TimelineEvent } from './mapPayload'

async function ask(text: string, limit?: number) {
  return answer(parseQuestion(text, limit), 'fr')
}
it('dates the evidence for a durable state and stops carrying the superseded injury', async () => {
  const rows = await stateSnapshot({ chapter: 369, slugs: ['sandra'] })
  expect(rows.filter((r) => r.kind === 'health')).toEqual([])
  expect(rows).toContainEqual(
    expect.objectContaining({
      kind: 'life',
      status: 'PERSISTING',
      sources: [{ chapter: 364, href: '/events/ch-364-vincent-attacks-room-1014' }],
    }),
  )
  expect((await ask('Sandra est-elle morte au chapitre 369 ?'))?.citations[0]?.text).toContain(
    'Décès constaté',
  )
})
it('honours the reveal separately from the date of death', async () => {
  expect((await ask('Momoze est-elle morte au chapitre 371 ?'))?.citations).toEqual([])
  expect((await ask('Momoze est-elle morte au chapitre 372 ?'))?.citations[0]?.chapter).toBe(368)
  expect(await ask('État de Momoze au chapitre 372', 371)).toMatchObject({
    blocked: true,
    citations: [],
  })
})
it('reconstructs the exact class scene without importing later events', async () => {
  const slugs = ['kurapika', 'furykov', 'loberry']
  const early = await stateSnapshot({
    chapter: 369,
    eventId: 'ch-369-kurapika-wakes-from-a-nine-hour-black-out',
    slugs,
  })
  expect(early.map((r) => r.kind)).not.toContain('mission')
  expect(early.map((r) => r.kind)).not.toContain('knowledge')
  expect(early).toContainEqual(
    expect.objectContaining({
      kind: 'consciousness',
      textFr: 'Reprise de conscience',
      status: 'CONFIRMED',
    }),
  )
  const later = await stateSnapshot({
    chapter: 369,
    eventId: 'ch-369-silent-majority-possesses-loberry',
    slugs,
  })
  expect(later).toContainEqual(
    expect.objectContaining({ kind: 'position', slug: 'furykov', status: 'HISTORICAL' }),
  )
  expect(later).toContainEqual(
    expect.objectContaining({ kind: 'mission', slug: 'furykov', status: 'PERSISTING' }),
  )
  expect(later).toContainEqual(expect.objectContaining({ kind: 'access', status: 'HISTORICAL' }))
})
it('keeps information acquired and a card held separate from a later alliance', async () => {
  const at = await stateSnapshot({ chapter: 409, slugs: ['borksen'] })
  expect(at.map((r) => r.kind)).toEqual(expect.arrayContaining(['knowledge', 'possession']))
  expect(at.map((r) => r.kind)).not.toContain('alliance')
  const en = await answer(parseQuestion('Status of Borksen in chapter 410'), 'en')
  expect(en?.citations.some((c) => c.text.includes('Joins the Heil-Ly'))).toBe(true)
  expect(
    en?.citations.some((c) => c.text.includes('Last observed') && c.text.includes('Response card')),
  ).toBe(true)
})
it('returns identical reader evidence for the map and the investigation report', async () => {
  const caseData = await load({
    params: { caseId: 'eleven-seconds' },
    cookies: { get: () => '420' },
  } as unknown as Parameters<typeof load>[0])
  if (!caseData) throw new Error('Missing report')
  const world = {
    characters: [{ slug: 'kurapika', canonicalName: 'Kurapika' }],
    bodies: [],
    appearances: [],
  } as unknown as SpoilerFilteredWorld
  const selected = {
    chapter: { number: 370 },
    sourceId: 'ch-370-silent-majority-kills-barrigen',
  } as TimelineEvent
  const map = await readerReconstruction(world, { selected, locations: [], maxChapter: 370 })
  expect(map.characterStates.length).toBeGreaterThan(0)
  expect(map.characterStates.every((s) => s.slug === 'kurapika')).toBe(true)
  expect(caseData.characterStates).toEqual(expect.arrayContaining(map.characterStates))
  expect(caseData.characterStates.flatMap((r) => r.sources).every((s) => s.chapter <= 370)).toBe(
    true,
  )
})
it('rejects unavailable events and unknown characters', async () => {
  expect(
    await stateSnapshot({
      chapter: 369,
      slugs: ['kurapika'],
      eventId: 'ch-370-silent-majority-kills-barrigen',
    }),
  ).toEqual([])
  expect((await ask('État de Unknown au chapitre 369'))?.citations).toEqual([])
})
it('constrains even a one-chapter explicit interval to evidence within it', async () => {
  expect((await ask('État de Sandra entre 369 et 369'))?.citations).toEqual([])
})
it('enforces the case spoiler gate before loading its appendix', async () => {
  await expect(
    load({
      params: { caseId: 'eleven-seconds' },
      cookies: { get: () => '369' },
    } as unknown as Parameters<typeof load>[0]),
  ).rejects.toMatchObject({ status: 404 })
})
