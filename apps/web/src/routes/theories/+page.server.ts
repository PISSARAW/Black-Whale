import { theoryPresentation, matchesTranslation } from '$lib/server/theories/translations'
import { theoryEditionFor } from '$lib/i18n/theoryPath'
import { includeEarthStudy } from '$lib/server/theories/earth/catalogue'
import { visibleComparisons } from '$lib/server/theories/comparisons'
import { discover } from '$lib/server/theories/discovery'
import { discussionFor } from '$lib/server/theories/xDiscussion'
import { creatorSlug } from '$lib/server/community/profiles'
import { theoryArchive } from '$lib/server/theories/archive'
import { historyAt } from '$lib/server/theories/history'
import type { ServerLoad } from '@sveltejs/kit'
import { theoryLimit } from '$lib/server/theories/readingLimit'
import { theoryPath } from '$lib/server/theories/paths'
import { theories } from '$lib/server/theories/catalog'
import { registryAt } from '$lib/server/theories/registry'

export const load = (async ({ cookies, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const { max, chapter, latest } = await theoryLimit(url, cookies)
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100)
  const visible = registryAt(theories, chapter)
  const archive = await theoryArchive()
  const rows = visible.map((entry) => ({
    ...historyAt(archive, entry, chapter),
    path: theoryPath(entry.id),
    discussionCount: discussionFor(entry.id, chapter, entry.current.sources[0].url).length,
    creator: creatorSlug(entry.current.sources[0]),
  }))
  const matches = searchMatches(query, { visible, chapter }, url)
  const { filtered, ...controls } = await discover(rows, url, { chapter, latest, matches })
  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / 24))
  const page = Math.min(pages, Math.max(1, Math.floor(Number(url.searchParams.get('page')) || 1)))
  const mode = url.searchParams.get('view')
  const view = mode === 'detail' || mode === 'list' ? mode : 'grid'
  const params = { ...controls.filters, sort: controls.sort, q: query, chapter: String(chapter) }
  const entries = filtered.slice((page - 1) * 24, page * 24)
  return theoryPresentation(url, {
    ...controls,
    creators: [
      ...new Map(
        rows.map(({ creator, current }) => [
          creator,
          { profile: '/theories/creators/' + creator, author: current.sources[0].author },
        ]),
      ).values(),
    ].sort((a, b) => a.author.localeCompare(b.author, 'en')),
    tracks: visible.map(({ id, current }) => ({
      id,
      actor: current.hypotheses[0].actors[0],
      title: current.title,
      author: current.sources[0].author,
      path: theoryPath(id),
    })),
    earthStudy: includeEarthStudy(chapter, query, controls.filters),
    comparisons: visibleComparisons(visible),
    surprise: filtered[Math.floor(Math.random() * total)]?.path,
    picks: selections(rows),

    total,
    page,
    pages,
    view,
    params,
    max,
    chapter,
    query,
    entries: view === 'grid' ? entries.map(summary) : entries,
    historical: chapter < latest,
  })
}) satisfies ServerLoad

type Entry = ReturnType<typeof historyAt> & { discussionCount: number; path: string }
function selections(rows: Entry[]) {
  const discussed = rows
    .filter((r) => r.discussionCount > 0)
    .sort((a, b) => b.discussionCount - a.discussionCount)
  const candidates = [
    ['discussion', 'sort=discussion', discussed[0]],
    ['up', 'trend=up', rows.find((r) => (r.history[0].delta ?? 0) > 0)],
    ['down', 'trend=down', rows.find((r) => (r.history[0].delta ?? 0) < 0)],
    ['confirmed', 'status=confirmed', rows.find((r) => r.assessment.verdict === 'confirmed')],
    ['refuted', 'status=refuted', rows.find((r) => r.assessment.verdict === 'refuted')],
    [
      'video',
      'platform=YouTube',
      rows.find((r) => r.current.sources.some((s) => s.platform === 'YouTube')),
    ],
    [
      'transcript',
      'basis=transcript',
      rows.find((r) => r.current.sources.some((s) => /^transcript via/i.test(s.credit?.en ?? ''))),
    ],
  ] as const
  return candidates.flatMap(([key, params, row]) =>
    row ? [{ key, params, path: row.path, title: row.current.title }] : [],
  )
}

function summary(row: Entry & { creator: string }) {
  const { id, path, creator, discussionCount, current, assessment, history } = row
  const { chapter, topic, title, summary, sources, hypotheses } = current
  const { author, platform, published } = sources[0]
  return {
    id,
    path,
    creator,
    discussionCount,
    current: {
      chapter,
      topic,
      title,
      summary,
      sources: [{ author, platform, published }],
      hypotheses: hypotheses.map(({ actors }) => ({ actors })),
    },
    assessment: { score: assessment.score, verdict: assessment.verdict },
    history: [{ delta: history[0].delta }],
  }
}

function searchMatches(
  query: string,
  { visible, chapter }: { visible: ReturnType<typeof registryAt>; chapter: number },
  url: URL,
) {
  const matches = new Set((query ? registryAt(theories, chapter, query) : visible).map((r) => r.id))
  const code = theoryEditionFor(url.pathname)
  if (query && code)
    for (const row of visible) if (matchesTranslation(row.current, query, code)) matches.add(row.id)
  return matches
}
