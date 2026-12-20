import { expect, it } from 'vitest'
import { loadSearchCatalog } from './siteSearchCatalog'
import { createSiteSearch } from './siteSearch'

const search = createSiteSearch({ catalogue: loadSearchCatalog, interpret: async () => null })
it.each([
  ['hao', 'character:kako', 'character:misha-hao'],
  ['Who is hao?', 'character:kako', 'character:misha-hao'],
  ['Que peux-tu me dire sur rou ?', 'character:orau', 'character:prince-benjamin'],
  [
    'How do I use the tool ctasino?',
    'page:/es/black-whale/tour/casino',
    'page:/pt-br/black-whale/tour/casino',
  ],
  ['How does bnjamtin baton work?', 'ability:benjamin-baton', 'question:characters:benjamin-baton'],
])('offers both plausible destinations for %s', async (query, first, second) => {
  const locale = query.startsWith('Que') ? 'fr' : 'en'
  const result = await search({ query, locale, semantic: true, cap: undefined })
  const choices = result.results.slice(0, result.ambiguousCount ?? 0)
  expect(choices.map((row) => row.id)).toEqual(expect.arrayContaining([first, second]))
})
