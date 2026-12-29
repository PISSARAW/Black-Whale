import { error, type ServerLoad } from '@sveltejs/kit'
import { privateHeaders } from '$lib/server/community/reader'
import { creatorSlug } from '$lib/server/community/profiles'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { mysteriesAt } from '$lib/server/theories/mysteries'
import { theoryArchive } from '$lib/server/theories/archive'
import { historyAt } from '$lib/server/theories/history'
import { theoryPath } from '$lib/server/theories/paths'
import { visiblePeople } from '$lib/server/warPeople'
import { voyagePath } from '$lib/server/voyageNotes'
import { reviewedHypothesesAt } from '$lib/server/theories/hypothesisReviews'
import { parsePathname } from '$lib/i18n/config'
import { theoryReading } from '$lib/server/theories/reading'

export const load = (async ({ url, cookies, setHeaders, params }) => {
  setHeaders(privateHeaders)
  const { chapter, latest } = await theoryLimit(url, cookies)
  const mystery = mysteriesAt(chapter).find((m) => m.slug === params.slug)
  if (!mystery) error(404, 'Mystery unavailable')
  const { path, question, intro, rows } = mystery
  const reading = url.searchParams.get('mode') === 'read'
  const track = reading ? url.searchParams.get('track') : null
  const selected = rows.find((row) => row.id === track) ?? rows[0]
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
    reading: reading
      ? await theoryReading(selected, chapter, parsePathname(url.pathname).locale)
      : null,
    path,
    slug: mystery.slug,
    question,
    intro,
    chapter,
    suffix: chapter < latest ? '?chapter=' + chapter : '',
    characters,
    cards,
  }
}) satisfies ServerLoad
