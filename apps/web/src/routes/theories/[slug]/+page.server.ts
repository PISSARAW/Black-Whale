import { theoryPresentation } from '$lib/server/theories/translations'
import { crosscheck } from '$lib/server/theories/crosschecks'
import { withFeasibility } from '$lib/server/theories/feasibility/world'
import { reviewedHypothesesAt } from '$lib/server/theories/hypothesisReviews'
import { voyagePath } from '$lib/server/voyageNotes'
import { editorialReviewAt } from '$lib/server/theories/editorialReviews'
import { scenario } from './scenario.server'
import { discussionFor } from '$lib/server/theories/xDiscussion'
import { parsePathname } from '$lib/i18n/config'
import { perspectives } from '$lib/server/theories/international'
import { theoryReferences } from '$lib/server/theories/connections'
import { error, type ServerLoad } from '@sveltejs/kit'
import { mysteryLinks } from '$lib/server/theories/mysteries'
import { creatorSlug } from '$lib/server/community/profiles'
import { theoryArchive } from '$lib/server/theories/archive'
import { theories } from '$lib/server/theories/catalog'
import { historyAt } from '$lib/server/theories/history'
import { theoryPath } from '$lib/server/theories/paths'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { registryAt } from '$lib/server/theories/registry'

export const load = (async ({ params, url, cookies, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { chapter, latest } = await theoryLimit(url, cookies)
  const path = '/theories/' + params.slug
  const theory = theories.find(({ id }) => theoryPath(id) === path)
  const entry = theory && registryAt([theory], chapter)[0]
  if (!entry) error(404, 'Theory unavailable')
  const source = entry.current.sources[0]
  return theoryPresentation(url, {
    atomicHypotheses: crosscheck(
      await withFeasibility(reviewedHypothesesAt(entry, chapter, voyagePath), chapter),
      chapter,
    ),
    editorialReview: editorialReviewAt(entry, chapter),
    scenario:
      url.searchParams.get('whatif') === '1'
        ? scenario(entry.id, chapter, parsePathname(url.pathname).locale)
        : null,
    votes:
      chapter === latest
        ? await communityVotes(entry.id + '/' + (entry.previous.length + 1))
        : null,
    discussion: discussionFor(entry.id, chapter, source.url),
    comparison: perspectives(entry.id, chapter),
    entry: historyAt(await theoryArchive(), entry, chapter),
    chapter,
    path: theoryPath(entry.id),
    references: await theoryReferences(entry.id, chapter, parsePathname(url.pathname).locale),
    mysteries: mysteryLinks(chapter, entry.id),
    profile: '/theories/creators/' + creatorSlug(source),
    historical: chapter < latest,
  })
}) satisfies ServerLoad

async function communityVotes(edition: string) {
  if (!process.env.DATABASE_URL) return null
  try {
    const { prisma } = await import('$lib/server/db')
    const rows = await prisma.theoryVote.groupBy({
      by: ['support'],
      where: { edition },
      _count: true,
    })
    return {
      yes: rows.find((r) => r.support)?._count ?? 0,
      no: rows.find((r) => !r.support)?._count ?? 0,
    }
  } catch {
    // Community data is optional when the voting service is unavailable.
    return null
  }
}
