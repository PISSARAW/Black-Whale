import { expect, it } from 'vitest'
import { journalEntries, matches } from '../../routes/war/journal/entries'
import { warView } from './warWindow'

async function read(since: number, chapter: number, locale: 'fr' | 'en' = 'fr') {
  const panel = await warView('recap', { chapter, since, locale, actor: '', room: '', query: '' })
  if (panel.view !== 'recap') throw new Error('Expected the journal')
  return journalEntries(panel, locale === 'fr')
}

it('keeps the original source and the selected thread behind each headline', async () => {
  const entries = await read(405, 412)
  expect(entries).toHaveLength(20)
  const stories = entries.filter((entry) => entry.story)
  expect(stories).toHaveLength(9)
  expect(stories[0]).toMatchObject({
    number: 412,
    thread: 'Cours de Nen',
    title: 'Kurapika reporte le deuxième cours de Nen',
    journal: { first: 411, actor: 'kurapika', heading: 'Kurapika reporte le cours de Nen' },
  })
  expect(stories[1].journal.reference).toBe('Woble et le rituel')
  expect(stories.find((e) => e.story === 'morena-borksen')!.journal.heading).toBe(
    'Borksen rejoint les Heil-Ly',
  )
  expect(stories.find((e) => e.story === 'morena-borksen')!.recap).toContain('niveau zéro')
  expect(stories.find((e) => e.story === 'mafia-war')!.journal.brief).toContain(
    'la guerre des mafias',
  )
  expect(matches(entries, 'dechets 406', true).map((entry) => entry.number)).toEqual([406])
})

it('does not merge stories or return future copy outside the reading window', async () => {
  const [single] = await read(412, 412)
  expect(single.journal.first).toBe(412)
  expect(single.journal.summary).toBe(single.recap)
  const earlier = await read(405, 409)
  expect(earlier).toHaveLength(11)
  expect(earlier.filter((entry) => entry.story)).toHaveLength(5)
  expect(JSON.stringify(earlier)).not.toContain('Borksen rejoint les Heil-Ly')
  expect(await read(0, 0)).toEqual([])
})

it('keeps earlier chapters readable and uses the selected language', async () => {
  const older = await read(368, 401, 'en')
  expect(older.length).toBeGreaterThan(0)
  expect(older.every((entry) => entry.journal.summary === entry.recap)).toBe(true)
  const latest = (await read(405, 412, 'en')).find((e) => e.story === 'nen-classes')!
  expect(latest.journal.heading).toBe('Kurapika postpones the Nen class')
  expect(latest.journal.place).toBe('Tier 1 · Room 1014')
})
