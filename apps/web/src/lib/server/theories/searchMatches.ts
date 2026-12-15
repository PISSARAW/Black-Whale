import { theories } from './catalog'
import { registryAt } from './registry'
import { theoryPath } from './paths'
import { readChapterBounds } from '../effectiveLimit'
import type { Question } from '../question'

export async function searchMatches(question: Question) {
  const query = question.terms
    .filter((t) => !['theories', 'theory', 'theorie', 'fans', 'fan'].includes(t))
    .join(' ')
  if (query.length < 2) return []
  const bounds = await readChapterBounds()
  if (!bounds) return []
  const chapter = Math.min(question.cap ?? bounds.last, bounds.last)
  return registryAt(theories, chapter, query)
    .slice(0, 3)
    .map(({ id, current }) => ({
      path: theoryPath(id) + '?chapter=' + chapter,
      title: current.title,
      author: current.sources[0].author,
    }))
}
