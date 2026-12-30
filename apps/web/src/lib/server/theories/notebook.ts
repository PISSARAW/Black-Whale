import { creatorSlug } from '$lib/server/community/profiles'
import { theoryArchive } from '$lib/server/theories/archive'
import { historyAt } from '$lib/server/theories/history'
import { theoryPath } from '$lib/server/theories/paths'
import { visiblePeople } from '$lib/server/warPeople'
import { voyagePath } from '$lib/server/voyageNotes'
import { reviewedHypothesesAt } from '$lib/server/theories/hypothesisReviews'
import type { mysteriesAt } from './mysteries'

type Topic = ReturnType<typeof mysteriesAt>[number]

// Use only entries visible at this chapter, including theories outside a curated mystery.
export async function notebookContext(topic: Topic, chapter: number, latest: number) {
  const { rows, path, slug, question, intro } = topic
  const [archive, people] = await Promise.all([theoryArchive(), visiblePeople(chapter)])
  const actors = new Set(rows.flatMap((r) => r.current.hypotheses.flatMap((h) => h.actors)))
  const characters = people
    .filter((p) => actors.has(p.id))
    .map((p) => ({ name: p.canonicalName, path: '/characters/' + encodeURIComponent(p.id) }))
  const cards = rows.map((row) => {
    const { assessment } = historyAt(archive, row, chapter)
    const source = row.current.sources[0]
    const point = reviewedHypothesesAt(row, chapter, voyagePath)[0]
    const numbers = new Set(
      assessment.claims.flatMap((claim) => claim.evidence.map((e) => e.chapter)),
    )
    const references = [...numbers]
      .sort((a, b) => a - b)
      .flatMap((number) => {
        const href = voyagePath(number)
        return href ? [{ number, href }] : []
      })
    return {
      id: row.id,
      actor: row.current.hypotheses[0].actors[0],
      claim: point?.claim ?? row.current.hypotheses[0].claim,
      test: point?.test ?? row.current.hypotheses[0].test,
      review: point?.review,
      platform: source.platform,
      published: source.published,
      path: theoryPath(row.id),
      title: row.current.title,
      summary: row.current.summary,
      author: source.author,
      credit: source.credit,
      profile: '/theories/creators/' + creatorSlug(source),
      score: assessment.score,
      verdict: assessment.verdict,
      references,
    }
  })
  return {
    path,
    slug,
    question,
    intro,
    chapter,
    suffix: chapter < latest ? '?chapter=' + chapter : '',
    characters,
    cards,
  }
}
