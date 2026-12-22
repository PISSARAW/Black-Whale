import type { Theory } from './registry'
import type { SourceArgument } from './sourceArguments'
import type { WrittenSet } from './written/types'
import { majority } from './written/majority'
import { lineages } from './written/lineages'
import { succession } from './written/succession'
import { troupe } from './written/troupe'

const articles: WrittenSet = { ...majority, ...lineages, ...succession, ...troupe }

export function withWrittenPassages(theory: Theory): Theory {
  if (!Object.hasOwn(articles, theory.id)) return theory
  const { url, points } = articles[theory.id]
  const [first, ...later] = theory.versions
  const [source, ...others] = first.sources
  if (source.url !== url || !['note', 'Forums Mangas France'].includes(source.platform))
    throw new Error('Mismatched written source for ' + theory.id)
  const args: SourceArgument[] = points.map(({ section, ...point }, i) => ({
    ...point,
    id: 'written-' + (i + 1),
    hypothesisId: 'claim',
    sourceUrl: url,
    passage: { kind: 'text', section },
  }))
  const credit =
    theory.id === 'bw-063'
      ? {
          fr: 'Extrait public uniquement. La suite de cet article est payante.',
          en: 'Public preview only. The remainder is behind a paywall.',
        }
      : source.credit
  return {
    ...theory,
    versions: [
      {
        ...first,
        sources: [credit ? { ...source, credit } : source, ...others],
        sourceArguments: [...(first.sourceArguments ?? []), ...args],
      },
      ...later,
    ],
  }
}
