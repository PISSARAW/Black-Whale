import type { Locale } from '../../i18n/config'
import { voyagePath } from '../voyageNotes'
import { theoryArchive } from './archive'
import { theoryReferences } from './connections'
import { crosscheck } from './crosschecks'
import { editorialReviewAt } from './editorialReviews'
import { withFeasibility } from './feasibility/world'
import { historyAt } from './history'
import { reviewedHypothesesAt } from './hypothesisReviews'
import { perspectives } from './international'
import type { registryAt } from './registry'

type VisibleEntry = ReturnType<typeof registryAt>[number]

// Use the same chapter-limited material for the standalone article and the notebook.
export async function theoryReading(entry: VisibleEntry, chapter: number, locale: Locale) {
  const hypotheses = reviewedHypothesesAt(entry, chapter, voyagePath)
  const [archive, assessed, references] = await Promise.all([
    theoryArchive(),
    withFeasibility(hypotheses, chapter),
    theoryReferences(entry.id, chapter, locale),
  ])
  return {
    entry: historyAt(archive, entry, chapter),
    atomicHypotheses: crosscheck(assessed, chapter),
    editorialReview: editorialReviewAt(entry, chapter),
    comparison: perspectives(entry.id, chapter),
    references,
  }
}
