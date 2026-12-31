import { readDataFile, type CatalogCharacter, type CatalogFaction } from '../data-files'
import { videos } from '@black-whale/archive/theories/internationalVideos'
import { mysteriesAt } from './mysteries'
import type { historyAt } from './history'
import type { Revision } from './registry'

type Row = ReturnType<typeof historyAt> & { discussionCount: number; path: string; creator: string }
type Source = Revision['sources'][number]
const languages = new Map(
  videos.map((v) => ['https://www.youtube.com/watch?v=' + v.id, v.language]),
)
function basis(source: Source) {
  const credit = source.credit?.en ?? ''
  if (/^transcript via/i.test(credit)) return 'transcript'
  if (/description/i.test(credit)) return 'description'
  if (/title/i.test(credit)) return 'title'
  if (/chapter list/i.test(credit)) return 'timestamps'
  return 'other'
}
function band(score: number | null) {
  if (score === null) return '—'
  return ['0–25', '26–50', '51–75', '76–100'][Math.max(0, Math.ceil(score / 25) - 1)]
}
function trend(delta: number | null) {
  if (delta === null) return 'unrated'
  return delta > 0 ? 'up' : delta < 0 ? 'down' : 'stable'
}
async function affiliations(latest: boolean) {
  if (!latest) return new Map<string, string>()
  const people = await readDataFile<CatalogCharacter[]>('characters/characters.json')
  const factions = await readDataFile<CatalogFaction[]>('factions/factions.json')
  const names = new Map(factions.map((f) => [f.id, f.name]))
  return new Map(people.map((p) => [p.id, names.get(p.factionId ?? '') ?? '']))
}
function values(row: Row, groups: ReturnType<typeof mysteriesAt>, factions: Map<string, string>) {
  const { sources, hypotheses } = row.current
  const actor = hypotheses.flatMap((h) => h.actors)
  return {
    actor,
    faction: actor.map((id) => factions.get(id) ?? '').filter(Boolean),
    mystery: groups.filter((g) => g.rows.some((r) => r.id === row.id)).map((g) => g.slug),
    author: sources.map((s) => s.author),
    platform: sources.map((s) => s.platform),
    language: sources.map((s) => languages.get(s.url) ?? 'und'),
    basis: sources.map(basis),
    status: [row.assessment.verdict],
    score: [band(row.assessment.score)],
    trend: [trend(row.history[0].delta)],
    year: sources.map((s) => s.published.slice(0, 4)),
  }
}
const sorts = {
  recent: () => 0,
  oldest: (a: Row, b: Row) =>
    a.current.sources[0].published.localeCompare(b.current.sources[0].published),
  updated: (a: Row, b: Row) => b.history[0].chapter - a.history[0].chapter,
  plausibility: (a: Row, b: Row) => (b.assessment.score ?? -1) - (a.assessment.score ?? -1),
  discussion: (a: Row, b: Row) => b.discussionCount - a.discussionCount,
}
type Field = keyof ReturnType<typeof values>
const fields: Field[] = [
  'actor',
  'faction',
  'mystery',
  'author',
  'platform',
  'language',
  'basis',
  'status',
  'score',
  'trend',
  'year',
]
export async function discover(
  rows: Row[],
  url: URL,
  limit: { chapter: number; latest: number; matches: Set<string> },
) {
  const groups = mysteriesAt(limit.chapter)
  const factions = await affiliations(limit.chapter === limit.latest)
  const index = rows.map((row) => ({ row, facets: values(row, groups, factions) }))
  const filters: Record<string, string> = {}
  const options = fields
    .map((key) => {
      const choices = [...new Set(index.flatMap((i) => i.facets[key]))].sort()
      const selected = url.searchParams.get(key) ?? ''
      if (choices.includes(selected)) filters[key] = selected
      return { key, choices }
    })
    .filter((o) => o.choices.length)
  const raw = url.searchParams.get('sort') ?? ''
  const sort = Object.hasOwn(sorts, raw) ? (raw as keyof typeof sorts) : 'recent'
  const filtered = index
    .filter(
      (i) =>
        limit.matches.has(i.row.id) &&
        fields.every((key) => !filters[key] || i.facets[key].some((v) => v === filters[key])),
    )
    .map((i) => i.row)
    .sort(sorts[sort])
  const resultIds = new Set(filtered.map((r) => r.id))
  const mysteries = groups.map(({ slug, path, question, rows }) => ({
    slug,
    path,
    question,
    count: rows.length,
    actor: rows[0].current.hypotheses[0].actors[0],
    hits: rows.filter((r) => resultIds.has(r.id)).length,
  }))
  return { options, filters, filtered, sort, mysteries }
}
