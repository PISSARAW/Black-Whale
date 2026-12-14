import { it, expect } from 'vitest'
import { parseQuestion } from './question'
import { answer } from './answers'
import { coverage } from './coverage'
import { resourceIndex } from './resourceIndex'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

it('cites the latest known position without claiming continuous presence', async () => {
  for (const query of [
    'Où était Kurapika au chapitre 360 ?',
    'Where was Kurapika in chapter 360?',
  ]) {
    const result = await answer(parseQuestion(query), 'fr')
    expect(result?.citations[0]).toMatchObject({
      chapter: 360,
      text: expect.stringContaining('1014'),
      href: expect.stringContaining('/war?view=positions'),
    })
  }
})
it('never promotes a question beyond the cookie or invents an unknown answer', async () => {
  expect(
    await answer(parseQuestion('Que se passe-t-il au chapitre 383 ?', 380), 'fr'),
  ).toMatchObject({ blocked: true, citations: [] })
  expect((await answer(parseQuestion('Where was UnknownPerson?'), 'en'))?.citations).toEqual([])
  expect((await answer(parseQuestion('Que sait Borksen ?', 406), 'fr'))?.citations).toEqual([])
})
it('scopes suggestions as well as cited results to the requested chapter', async () => {
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const results = await search({
    query: 'Où était Kurapika au chapitre 360 ?',
    locale: 'fr',
    cap: 410,
    semantic: false,
  })
  expect(results.results.length).toBeGreaterThan(0)
  expect(results.results.every((r) => r.chapter === null || r.chapter <= 360)).toBe(true)
  expect(results.spoilerLimit).toBe(410)
})
it('distinguishes statements and observations and links back to their sources', async () => {
  const result = await answer(parseQuestion('Que sait Borksen au chapitre 409 ?'), 'fr')
  expect(result?.citations.length).toBeGreaterThan(0)
  for (const row of result?.citations ?? []) {
    expect(row.chapter).toBeLessThanOrEqual(409)
    expect(row.text).toContain('Borksen')
    expect(row.href).toMatch(/^\/(timeline|events)/)
  }
})
it('limits summaries to the requested event window', async () => {
  for (const query of [
    'Que s’est-il passé entre les chapitres 382 et 383 ?',
    'What happened between chapters 382 and 383?',
  ]) {
    const result = await answer(parseQuestion(query), 'en')
    expect(result?.citations.length).toBeGreaterThan(0)
    expect(
      result?.citations.every(
        (c) => [382, 383].includes(c.chapter) && c.href.startsWith('/events/'),
      ),
    ).toBe(true)
  }
})
it('finds sourced relationships and ability records', async () => {
  expect(
    (await answer(parseQuestion('Quels sont les rivaux de Benjamin ?'), 'fr'))?.citations[0]?.text,
  ).toContain('Benjamin')
  expect(
    (await answer(parseQuestion('Quels sont les pouvoirs de Kurapika ?'), 'fr'))?.citations[0]
      ?.href,
  ).toMatch(/^\/abilities\//)
})
it('computes gaps and source counts only inside the visible range', async () => {
  const empty = await coverage(0)
  expect(empty.expected).toBe(0)
  expect(empty.events).toBe(0)
  const limited = await coverage(349)
  expect(limited.expected).toBe(10)
  expect(limited.represented + limited.missing.length).toBe(10)
  expect(limited.missing.every((n) => n < 350)).toBe(true)
  const full = await coverage()
  expect(full.events).toBeGreaterThan(limited.events)
  expect(full.linked).toBeLessThanOrEqual(full.events)
})
it('matches only vetted external URLs without forwarding searches', () => {
  const links = resourceIndex('fr', 'intrigues secrètes')
  expect(links.length).toBeGreaterThan(0)
  expect(links.every((item) => item.url.startsWith('https://') && !item.url.includes('?'))).toBe(
    true,
  )
  expect(resourceIndex('en', 'nonexistentword')).toEqual([])
})
