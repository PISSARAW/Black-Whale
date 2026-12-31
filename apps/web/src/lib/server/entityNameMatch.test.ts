import { expect, it, vi } from 'vitest'
import { foldSearch } from '@black-whale/archive/search/text'
import { createSiteSearch } from './siteSearch'
import { loadSearchCatalog } from './siteSearchCatalog'

it.each([
  ['Casnio VIP', 'place:tier-1-vip-casino'],
  ['Où est la salle du banqet ?', 'place:tier-1-banquet-hall'],
  ['Chmabre 1014', 'place:tier-1-royal-residential-sector-room-1014'],
  ['Where is the Banqet Hall?', 'place:tier-1-banquet-hall'],
  ['Brigade fantmoe', 'faction:phantom-troupe'],
  ['Phantom Troup', 'faction:phantom-troupe'],
  ['Faction Benjmain', 'faction:prince-benjamin'],
  ['Famille Heil-Lyy', 'faction:mafia-heilly'],
  ['Bunge Gum', 'ability:bungee-gum'],
  ['Capacité de Nen Bungee Gmu', 'ability:bungee-gum'],
  ['What is Emperor Tmie?', 'ability:emperor-time'],
  ['Elastic Lvoe', 'ability:bungee-gum'],
  ['Où est Benjmain ?', 'character:prince-benjamin'],
])('ranks the matching entity first for %s', async (query, id) => {
  const interpret = vi.fn(async () => null)
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret })
  for (const semantic of [true, false]) {
    const result = await search({ query, locale: 'fr', cap: undefined, semantic })
    expect(result.results[0]?.id).toBe(id)
  }
  expect(interpret).not.toHaveBeenCalled()
})

it('keeps hidden names and undated aliases out of corrections', async () => {
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  for (const [query, id] of [
    ['Brigade fantmoe', 'faction:phantom-troupe'],
    ['Elastic Lvoe', 'ability:bungee-gum'],
    ['Casnio VIP', 'place:tier-1-vip-casino'],
  ]) {
    const result = await search({ query, locale: 'fr', cap: 350, semantic: false })
    expect(result.results.some((row) => row.id === id)).toBe(false)
  }
})

it('ranks every unambiguous French and English entity title with one extra letter', async () => {
  const { documents } = await loadSearchCatalog()
  const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
  const titles = new Map<string, Set<string>>()
  for (const doc of documents) {
    if (!['place', 'ability', 'faction'].includes(doc.kind)) continue
    for (const title of [doc.titleFr, doc.titleEn]) {
      const name = foldSearch(title)
      const ids = titles.get(name) ?? new Set<string>()
      titles.set(name, ids.add(doc.id))
    }
  }
  for (const [name, ids] of titles) {
    if (ids.size !== 1) continue
    const query = name.replace(/\p{L}/u, '$&x')
    const result = await search({ query, locale: 'fr', cap: undefined, semantic: false })
    expect(result.results[0]?.id, name).toBe([...ids][0])
  }
}, 30000)
