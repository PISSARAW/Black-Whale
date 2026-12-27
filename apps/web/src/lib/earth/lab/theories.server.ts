import { theories } from '../../server/theories/catalog'
import { theoryPath } from '../../server/theories/paths'
import { registryAt } from '../../server/theories/registry'
import { reviewedHypothesesAt } from '../../server/theories/hypothesisReviews'
import { lastChapter } from '../history/events.server'
// Use the same version gate and stable atomic IDs as the theory engine.
export function hypotheses(limit: number | null) {
  const chapter = limit === null ? lastChapter : Math.min(limit, lastChapter)
  if (limit !== null && !Number.isSafeInteger(limit)) return { chapter: 0, items: [] }
  const items = registryAt(theories, chapter).flatMap((entry) =>
    reviewedHypothesesAt(entry, chapter, (n) => '/timeline#chapter-' + n).map((point) => ({
      point,
      theory: entry.id,
      path: theoryPath(entry.id),
    })),
  )
  return { chapter, items }
}
