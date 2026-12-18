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
    const fr = query.startsWith('Où')
    const result = await answer(parseQuestion(query), fr ? 'fr' : 'en')
    expect(result?.citations[0]).toMatchObject({
      chapter: 360,
      text: fr
        ? 'Dernière étape documentée · Kurapika — Chambre 1014'
        : 'Last recorded stop · Kurapika — Room 1014',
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
  expect(results.results.every((r) => r.chapter === 360)).toBe(true)
  expect(results.spoilerLimit).toBe(410)
})
it('distinguishes statements and observations and links back to their sources', async () => {
  const result = await answer(parseQuestion('Que sait Borksen au chapitre 409 ?'), 'fr')
  expect(result?.citations.length).toBeGreaterThan(0)
  for (const row of result?.citations ?? []) {
    expect(row.chapter).toBe(409)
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
  const powers = await answer(parseQuestion('Quels sont les pouvoirs de Kurapika ?'), 'fr')
  expect(powers?.citations.length).toBeGreaterThan(0)
  for (const citation of powers!.citations) {
    expect(citation.text).toMatch(/^Kurapika · /)
    expect(citation.href).toMatch(
      /^\/abilities\/(emperor-time|steal-chain|chain-jail|dowsing-chain|holy-chain|judgment-chain|stealth-dolphin)$/,
    )
  }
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
  expect(limited.linked).toBe(12)
  expect(full.linked).toBeGreaterThan(limited.linked)
})
it('matches only vetted external URLs without forwarding searches', () => {
  const links = resourceIndex('fr', 'intrigues secrètes')
  expect(links.length).toBeGreaterThan(0)
  expect(links.every((item) => item.url.startsWith('https://') && !item.url.includes('?'))).toBe(
    true,
  )
  expect(resourceIndex('en', 'nonexistentword')).toEqual([])
})
it.each([
  'ch. 382–383',
  'chapitres 382-383',
  'entre le chapitre 382 et le chapitre 383',
  'from ch. 382 to ch. 383',
  '382—383',
])('restricts search to %s', async (query) => {
  expect(parseQuestion(query)).toMatchObject({ since: 382, cap: 383, terms: [] })
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const result = await search({ query, locale: 'fr', semantic: false, cap: 410 })
  expect(new Set(result.results.map((r) => r.chapter))).toEqual(new Set([382, 383]))
  const chapters = await search({
    query,
    locale: 'en',
    semantic: false,
    cap: 410,
    section: 'chapter',
  })
  expect(chapters.results.map((r) => r.chapter).sort()).toEqual([382, 383])
  const capped = await search({ query, locale: 'en', semantic: false, cap: 381 })
  expect(capped.results).toEqual([])
})
it('keeps only evidence in the stated interval', async () => {
  const question = 'Who are Benjamin’s rivals?'
  expect((await answer(parseQuestion(question), 'en'))?.citations[0]?.text).toContain('Benjamin')
  expect((await answer(parseQuestion(question + ' ch. 349-350'), 'en'))?.citations).toEqual([])
  const facts = await answer(parseQuestion('Que sait Borksen entre 409 et 409'), 'fr')
  expect(facts?.citations.length).toBeGreaterThan(0)
  expect(facts?.citations.every((c) => c.chapter === 409)).toBe(true)
  expect(parseQuestion('Where was Kurapika in ch. 360?').cap).toBe(360)
})
it('keeps external resources across sections and pages', async () => {
  const { load } = await import('../../routes/results/+page.server')
  for (const suffix of ['&tab=character', '&p=2']) {
    const page = await load({
      url: new URL('https://example.test/fr/results?q=intrigues' + suffix),
      cookies: { get: () => undefined },
      setHeaders: () => {},
      getClientAddress: () => '127.0.0.1',
    } as unknown as Parameters<typeof load>[0])
    expect(page).toMatchObject({
      assistant: null,
      resources: expect.arrayContaining([expect.objectContaining({ site: 'Black Whale Nexus' })]),
    })
  }
})
it('does not cite earlier relations for a single explicit chapter', async () => {
  const query = 'Who are Benjamin’s rivals?'
  expect((await answer(parseQuestion(query + ' ch. 348'), 'en'))?.citations.length).toBeGreaterThan(
    0,
  )
  expect((await answer(parseQuestion(query + ' ch. 349'), 'en'))?.citations).toEqual([])
})
it.each(['ch. 12-13', 'chapitres 12–13', 'from ch. 12 to chapter 13'])(
  'lists termless windows with short bounds for %s',
  async (query) => {
    expect(parseQuestion(query)).toMatchObject({ since: 12, requested: 13, cap: 13, terms: [] })
    const { documents } = await loadSearchCatalog()
    const example = documents.find((d) => d.kind === 'event')!
    const catalogue = async () => ({
      latestChapter: 14,
      documents: [11, 12, 13, 14].map((chapter) => ({
        ...example,
        id: String(chapter),
        chapter,
        titleEn: 'Item',
        titleFr: 'Entrée',
        text: '',
      })),
    })
    const search = createSiteSearch({ catalogue, interpret: async () => null })
    const input = { query, locale: 'fr', semantic: false, cap: undefined } as const
    const page = await search(input)
    expect(page.total).toBe(2)
    expect(page.results.map((r) => r.chapter)).toEqual([12, 13])
    expect((await search({ ...input, cap: 12 })).results.map((r) => r.chapter)).toEqual([12])
    expect((await search({ ...input, query: 'ch. 13' })).results.map((r) => r.chapter)).toEqual([
      13,
    ])
  },
)

it.each(['Où est Tserridnich ?', 'Où est Tserriednich ?', 'Where is Tserriednich?'])(
  'ranks the subject first and cites his last confirmed scene for %s',
  async (query) => {
    const search = createSiteSearch({
      catalogue: loadSearchCatalog,
      interpret: async () => ({ kind: 'place', category: 'none', terms: [] }),
    })
    for (const semantic of [true, false]) {
      const result = await search({ query, locale: 'fr', cap: 420, semantic })
      expect(result.results[0]?.href).toBe('/characters/prince-tserriednich')
    }
    const result = await answer(parseQuestion(query, 420), 'fr')
    expect(result?.citations[0]).toMatchObject({
      chapter: 420,
      href: '/events/ch-420-tserriednich-descends-the-emergency-stair-and-reaches-the-exterior-deck',
      text: expect.stringContaining('Pont extérieur principal du niveau 1'),
    })
  },
)

it('keeps the prince and his latest scene behind their respective reading limits', async () => {
  const query = 'Où est Tserridnich ?'
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const early = await search({ query, locale: 'fr', cap: 340, semantic: true })
  expect(early.results.some((r) => r.id === 'character:prince-tserriednich')).toBe(false)
  expect((await answer(parseQuestion(query, 340), 'fr'))?.citations).toEqual([])
  const before = await answer(parseQuestion(query, 419), 'fr')
  expect(before?.citations[0]?.chapter).toBe(419)
  expect(before?.citations[0]?.text).toContain('Casino VIP')
})
