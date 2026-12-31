import { earthTheoryChapter } from '../../../earthTheory'
import { foldSearch } from '@black-whale/archive/search/text'
import editions from './editions.json'

// An editorial study has no external creator account, votes or prediction score.
const terms = foldSearch(
  [
    'Bruney Hunter Earth Explore Black Whale lac Lake Mobius Greed Island Ging Gon',
    'Continent caché Nouveau Continent Dark Continent New Continent Kakin',
    ...Object.values(editions).map((row) => row.title),
  ].join(' '),
)

export function includeEarthStudy(chapter: number, query: string, filters: Record<string, string>) {
  return (
    chapter >= earthTheoryChapter &&
    !Object.keys(filters).length &&
    foldSearch(query)
      .split(' ')
      .every((word) => terms.includes(word))
  )
}
