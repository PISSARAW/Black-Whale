import { expect, it, vi } from 'vitest'
import { answer } from './answers'
import { parseQuestion } from './question'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

it.each([
  ['Où est Tseridncih ?', 'character:prince-tserriednich'],
  ['Kurpaia', 'character:kurapika'],
  ['Hsiokaa', 'character:hisoka'],
  ['Chrolo Lucifler', 'character:chrollo-lucilfer'],
  ['Où est la sale du banqeu ?', 'place:tier-1-banquet-hall'],
  ['Chmabre 1014', 'place:tier-1-royal-residential-sector-room-1014'],
  ['Brgade fantmoe', 'faction:phantom-troupe'],
  ['Bunge Gmu', 'ability:bungee-gum'],
  ['Chrollo teu Hsioka', 'event:ch-356-chrollo-kills-hisoka'],
  ['Négoicaton', 'chapter:407'],
  ['Chapitre 418 Hypotseh', 'chapter:418'],
  ['Hsioka vs Chrolo', 'film:hisoka-vs-chrollo'],
  ['Jeu de négocitaion de Mornea', 'page:/tour/morena'],
  ['Infiltrtaon', 'page:/infiltration'],
  ['Crate du navrie', 'page:/ship'],
  ['Chornolgie', 'page:/timeline'],
])('ranks the closest visible result for %s', async (query, id) => {
  const interpret = vi.fn(async () => null)
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const response = await search({ query, locale: 'fr', cap: undefined, semantic })
    expect(response.results[0]?.id).toBe(id)
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('uses the same corrected person for the cited position', async () => {
  const ask = (name: string) => answer(parseQuestion('Où est ' + name + ' ?', 420), 'fr')
  const known = await ask('Tserriednich')
  expect(known?.citations[0]?.chapter).toBe(420)
  expect(await ask('Tseridncih')).toEqual(known)
})

it('does not correct a query into a hidden destination', async () => {
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  for (const [query, cap, id] of [
    ['Jeu de négocitaion de Mornea', 409, 'page:/tour/morena'],
    ['Négoicaton', 406, 'chapter:407'],
    ['Hsioka vs Chrolo', 356, 'film:hisoka-vs-chrollo'],
    ['Où est Tseridncih ?', 340, 'character:prince-tserriednich'],
  ] as const) {
    const response = await search({ query, cap, locale: 'fr', semantic: false })
    expect(response.results.some((row) => row.id === id)).toBe(false)
  }
})

it.each([
  ['find Kurapika', 'character:kurapika'],
  ['Où voir lk clip du concert de csenritsu ?', 'question:cinema:q6'],
  [
    'Could you open hwich prince celebates a birtqhday aboard the ship please?',
    'question:kakin:q8',
  ],
  ['Comment fonctionne la capacité de Nen Bunge Gmu ?', 'ability:bungee-gum'],
  ['Where can I watch the movie Hsioka vs Chrolo?', 'film:hisoka-vs-chrollo'],
  ['Peux-tu ouvrir Crate du navrie s’il te plaît ?', 'page:/ship'],
])('resolves %s locally in both suggestions and results', async (query, id) => {
  const interpret = vi.fn(async () => null)
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const response = await search({ query, locale: 'fr', cap: undefined, semantic })
    expect(response.results[0]?.id).toBe(id)
  }
  expect(interpret).not.toHaveBeenCalled()
})
