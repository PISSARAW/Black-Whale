import { december } from './reddit/december'
import type { Theory } from './registry'
import type { SourceArgument } from './sourceArguments'
import type { Threads } from './reddit/types'
import { suspects } from './reddit/suspects'
import { alliances } from './reddit/alliances'
import { curses } from './reddit/curses'
import { endings } from './reddit/endings'

const threads: Threads = { ...suspects, ...alliances, ...curses, ...endings, ...december }

export function withRedditPassages(theory: Theory): Theory {
  if (!Object.hasOwn(threads, theory.id)) return theory
  const { post, points, ...redditReview } = threads[theory.id]
  const [first, ...later] = theory.versions
  const source = first.sources[0]
  if (source.platform !== 'Reddit' || source.url.split('/comments/')[1]?.split('/')[0] !== post)
    throw new Error('Mismatched Reddit source for ' + theory.id)
  const args: SourceArgument[] = points.map(({ section, comment, ...point }, i) => ({
    ...point,
    id: 'reddit-' + (i + 1),
    hypothesisId: 'claim',
    sourceUrl: source.url,
    passage: { kind: 'text', section, ...(comment ? { comment } : {}) },
  }))
  return {
    ...theory,
    versions: [
      {
        ...first,
        redditReview,
        ...(args.length ? { sourceArguments: [...(first.sourceArguments ?? []), ...args] } : {}),
      },
      ...later,
    ],
  }
}
