import { shortLesson } from './classClock.fixture'
import { expect, it } from 'vitest'
import { answer } from './answers'
import { parseQuestion } from './question'

async function ask(text: string, cap?: number) {
  return (await answer(parseQuestion(text, cap), 'fr'))?.citations
}

it('compares witnesses at the same scene without inventing interaction', async () => {
  const rows = await ask('Kurapika et Loberry ont-ils pu se croiser au chapitre 369 ?')
  expect(rows).toContainEqual(
    expect.objectContaining({
      chapter: 369,
      href: '/events/ch-369-silent-majority-possesses-loberry',
      text: expect.stringContaining('Coprésence attestée. Échange non établi.'),
    }),
  )
  expect(rows?.every((r) => r.chapter === 369)).toBe(true)
  expect(await ask('Kurapika et Loberry ont-ils pu se croiser au chapitre 369 ?', 368)).toEqual([])
  expect(await ask('Rencontre entre Kurapika et Inconnu au chapitre 369')).toEqual([])
})
it('tests room claims only at attested scenes', async () => {
  const ok = await ask('Alibi de Kurapika en chambre 1014 au chapitre 369')
  expect(ok?.[0]?.text).toContain('compatible à cet instant')
  const other = await ask('Théorie Kurapika en chambre 1009 au chapitre 369')
  expect(other?.[0]?.text).toContain('contredite à cet instant')
  expect(await ask('Alibi de Kurapika en chambre 9999 au chapitre 369')).toEqual([])
})
it('keeps estimates separate from confirmed sightings', async ({ onTestFinished }) => {
  const clock = shortLesson()
  onTestFinished(() => {
    clock.mockRestore()
  })
  const rows = await ask('Position reconstruite de Furykov au chapitre 369')
  expect(rows?.[0]?.text).toContain('chambre 1014 (confirmée)')
  const en = await answer(parseQuestion('Theory: Furykov met Loberry in chapter 369'), 'en')
  expect(en?.citations.some((c) => c.text.includes('Possible co-presence'))).toBe(true)
})
it('reports route stops within the requested interval only', async () => {
  const rows = await ask('Trajectoire de Kurapika entre 360 et 365')
  expect(rows?.map((r) => r.chapter)).toEqual([365, 360])
})
it('does not turn a partial ship plan into proof of exclusion', async () => {
  const rows = await ask('Accès entre les chambres 1009 et 1014 au chapitre 380')
  expect(rows?.[0]?.text).toContain('indéterminée')
  expect(await ask('Accès entre les chambres 1009 et 1014 au chapitre 380', 362)).toEqual([])
})
it('cites both surrounding observations for interpolation', async ({ onTestFinished }) => {
  const clock = shortLesson()
  onTestFinished(() => {
    clock.mockRestore()
  })
  const rows = await ask('Position reconstruite de Furykov au chapitre 369')
  expect(rows).toContainEqual(
    expect.objectContaining({
      text: expect.stringContaining('(probable)'),
      sources: [
        '/events/ch-369-the-princes-send-their-guards-to-the-first-nen-class',
        '/events/ch-369-kurapika-lays-down-the-rules-of-the-nen-class',
      ],
    }),
  )
})
it('can reach the apartment from the corridor on its cited plan', async () => {
  const rows = await ask(
    'Accès du couloir devant la chambre 1009 à la chambre 1009 au chapitre 363',
  )
  expect(rows?.[0]?.text).toContain('Passage sur le plan')
  expect(
    await ask('Accès du couloir devant la chambre 1009 à la chambre 1009 au chapitre 362'),
  ).toEqual([])
})
it('keeps a later disclosure out of an earlier knowledge query', async () => {
  expect(await ask('Que sait Lynch ?', 404)).toEqual([])
  expect((await ask('Que sait Lynch ?', 405))?.[0]?.chapter).toBe(392)
})
it('names only documented speakers and distinguishes reports from deductions', async () => {
  const rows = await ask('Que sait Borksen ?', 409)
  expect(rows?.[0]?.text).toContain('Rapporté par Morena')
  expect(rows?.[2]?.text).not.toContain('Rapporté par')
})

it('uses the recorded classroom sightings without inferring an interaction', async () => {
  const rows = await ask('Position reconstruite de Furykov au chapitre 369')
  expect(rows?.map((row) => row.href)).toEqual([
    '/events/ch-369-kurapika-asks-who-already-knows-nen',
    '/events/ch-369-kurapika-lays-down-the-rules-of-the-nen-class',
    '/events/ch-369-the-princes-send-their-guards-to-the-first-nen-class',
  ])
  for (const row of rows!) expect(row.text).toContain('chambre 1014 (confirmée)')
  const result = await answer(parseQuestion('Theory: Furykov met Loberry in chapter 369'), 'en')
  expect(result?.citations).toHaveLength(2)
  for (const row of result!.citations)
    expect(row.text).toContain('room 1014 — Confirmed co-presence. Interaction unconfirmed.')
})
