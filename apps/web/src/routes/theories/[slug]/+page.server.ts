import { theoryPresentation } from '$lib/server/theories/translations'
import { theoryReading } from '$lib/server/theories/reading'
import { scenario } from './scenario.server'
import { discussionFor } from '$lib/server/theories/xDiscussion'
import { parsePathname } from '$lib/i18n/config'
import { error, type ServerLoad } from '@sveltejs/kit'
import { notebookContext } from '$lib/server/theories/notebook'
import { mysteriesAt } from '$lib/server/theories/mysteries'
import { creatorSlug } from '$lib/server/community/profiles'
import { theories } from '$lib/server/theories/catalog'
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
  const topics = mysteriesAt(chapter).filter((topic) =>
    topic.rows.some((row) => row.id === entry.id),
  )
  const topic = topics[0] ?? {
    slug: '',
    path,
    question: entry.current.title,
    intro: entry.current.summary,
    rows: [entry],
  }
  const [reading, notebook] = await Promise.all([
    theoryReading(entry, chapter, parsePathname(url.pathname).locale),
    notebookContext(topic, chapter, latest),
  ])
  return theoryPresentation(url, {
    ...reading,
    notebook,
    scenario:
      url.searchParams.get('whatif') === '1'
        ? scenario(entry.id, chapter, parsePathname(url.pathname).locale)
        : null,
    votes:
      chapter === latest
        ? await communityVotes(entry.id + '/' + (entry.previous.length + 1))
        : null,
    discussion: discussionFor(entry.id, chapter, source.url),
    chapter,
    path: theoryPath(entry.id),
    mysteries: topics.map(({ path, question, intro, rows }) => ({
      path,
      question,
      intro,
      count: rows.length,
    })),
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
