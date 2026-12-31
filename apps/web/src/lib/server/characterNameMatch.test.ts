import { expect, it, vi } from 'vitest'
import { foldSearch } from '@black-whale/archive/search/text'
import { answer } from './answers'
import { parseQuestion } from './question'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'
import { characterSubject, visibleSearchDocuments } from './siteSearchRanking'

it('resolves every canonical name and a single inserted letter across the catalogue', async () => {
  const { documents } = await loadSearchCatalog()
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const people = documents.filter((doc) => doc.kind === 'character')
  expect(people.length).toBeGreaterThan(200)
  for (const person of people) {
    const name = foldSearch(person.titleEn)
    const typo = name.slice(0, 2) + 'x' + name.slice(2)
    for (const query of [name, typo, 'Où est ' + typo + ' ?']) {
      const result = await search({ query, locale: 'fr', cap: undefined, semantic: false })
      expect(result.results[0]?.id, query).toBe(person.id)
    }
  }
})

it.each([
  ['Où est Kurpaika ?', 'kurapika'],
  ['Où se trouve Hiska ?', 'hisoka'],
  ['Who is Morenna?', 'morena-prudo'],
  ['Borkson', 'borksen'],
  ['Chrolo Lucilfer', 'chrollo-lucilfer'],
  ['Tserridnich', 'prince-tserriednich'],
  ['Où est Benjmain ?', 'prince-benjamin'],
  ['Qui est Hinnrigh ?', 'hinrigh-biganduffno'],
  ['Où est Komyia ?', 'komiya'],
  ['Gle', 'gel'],
  ['Où est Kuroro Lucier ?', 'chrollo-lucilfer'],
  ['Bill', 'bill'],
  ['Bille', 'bille'],
])('puts the character first for %s without model inference', async (query, id) => {
  const interpret = vi.fn(async () => null)
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const result = await search({ query, locale: 'fr', cap: undefined, semantic })
    expect(result.results[0]?.id).toBe('character:' + id)
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('uses the same correction for the citation and respects the reading limit', async () => {
  const ask = (name: string) => answer(parseQuestion('Où est ' + name + ' ?', 360), 'fr')
  const known = await ask('Kurapika')
  expect(known?.citations[0]?.text).toContain('Chambre 1014')
  expect(await ask('Kurapka')).toEqual(known)
  expect((await ask('Borkson'))?.citations).toEqual([])
  const { documents } = await loadSearchCatalog()
  expect(characterSubject(visibleSearchDocuments(documents, 360), ['borkson'])).toBeUndefined()
})

it('abstains for ambiguous, very short or unrelated names', async () => {
  const { documents } = await loadSearchCatalog()
  for (const name of ['zoldyck', 'zoldyckk', 'bil', 'inconnu', 'salle', 'billx']) {
    expect(characterSubject(documents, [name]), name).toBeUndefined()
  }
})
