import type { Library, Question } from './library.server'
import { foldSearch, searchWords } from '@black-whale/archive/search/text'
export type { Library, Folder, Question, Sources } from './library.server'
export type Filter = 'person' | 'faction' | 'place' | 'chapter'
export type Filters = Record<Filter, string>
export const empty = (): Filters => ({ person: '', faction: '', place: '', chapter: '' })
export type Row = Question & {
  topic: string
  group: string
  slug: string
  match: string
  subject: string
}

export function records(index: Library): Row[] {
  return index.folders.flatMap((folder) =>
    folder.rows.map((r) => ({
      ...r,
      topic: folder.title,
      group: folder.group.id,
      slug: folder.slug,
      match: foldSearch(
        [r.question, r.alias, ...r.chapters, ...r.person, ...r.faction, ...r.place].join(' '),
      ),
      subject: foldSearch(folder.title + ' ' + folder.group.title),
    })),
  )
}
export function lookup(rows: Row[], paths: string[]) {
  const byHref = new Map(rows.map((row) => [row.href, row]))
  return paths.flatMap((path) => byHref.get(path) ?? [])
}
export function options(rows: Row[], type: Filter) {
  const values = rows.flatMap((r) => (type === 'chapter' ? r.chapters.map(String) : r[type]))
  return [...new Set(values)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}
export function matches(row: Row, filter: Filters) {
  return (Object.keys(filter) as Filter[]).every((k) => {
    if (!filter[k]) return true
    if (k === 'chapter') return row.chapters.includes(Number(filter[k]))
    return row[k].includes(filter[k])
  })
}
function score(row: Row, query: string, terms: string[]) {
  if (foldSearch(row.alias) === query || foldSearch(row.question) === query) return 1000
  if (row.match.includes(query)) return 300
  const hits = terms.filter((t) => row.match.includes(t)).length
  const ok = terms.every((t) => row.match.includes(t) || row.subject.includes(t))
  if (ok && terms.length) return 45 + hits * 10
  if (row.subject.includes(query)) return 20
  return 0
}
export function search(rows: Row[], q: string) {
  const query = foldSearch(q)
  if (!query) return rows
  const terms = searchWords(query).filter((t) => !['chapitre', 'chapter', 'ch'].includes(t))
  return rows
    .map((row) => ({ row, score: score(row, query, terms) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.row)
}
function overlap(a: string[], b: string[]) {
  return a.filter((k) => b.includes(k)).length
}
function closeness(a: Row, b: Row) {
  return (
    overlap(a.person, b.person) * 5 +
    overlap(a.place, b.place) * 3 +
    overlap(a.faction, b.faction) +
    overlap(a.chapters.map(String), b.chapters.map(String)) * 2 +
    Number(a.group === b.group) * 2 +
    Number(a.slug === b.slug) * 2
  )
}
export function related(rows: Row[], row: Row) {
  return rows
    .filter((r) => r.href !== row.href)
    .map((r) => ({ row: r, weight: closeness(row, r) }))
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight)
    .map((x) => x.row)
}
const essentials = [
  'departure#q1',
  'map#q2',
  'kurapika#q2',
  'hisoka#q6',
  'morena#q4',
  'reading#q1',
  'map#q5',
  'experiences#q2',
]
export function frequent(rows: Row[], counts: Record<string, number>) {
  const often = rows
    .filter((r) => counts[r.href] > 1)
    .sort((a, b) => counts[b.href] - counts[a.href])
  const starters = lookup(
    rows,
    essentials.map((p) => '/questions/' + p),
  )
  return [...new Set([...often, ...starters, ...rows])].slice(0, 4)
}
export function suggested(rows: Row[], recent: string[], exclude: Row[] = []) {
  const [last] = lookup(rows, recent)
  const fresh = rows.filter((r) => !recent.includes(r.href) && !exclude.includes(r))
  const latest = [...fresh].sort((a, b) => b.gate - a.gate)
  const picks = last ? [...related(fresh, last), ...latest] : latest
  const featured = new Map<string, Row>()
  for (const item of picks) if (!featured.has(item.slug)) featured.set(item.slug, item)
  return [...featured.values()].slice(0, 4)
}
export function refLabel(row: Question, fr: boolean) {
  if (row.chapters.length) return 'Ch. ' + row.chapters.join(', ')
  return fr ? 'Guide du site' : 'Site guide'
}
export function classify(kind: string, fr: boolean) {
  if (kind === 'guide') return fr ? 'Création de fans' : 'Fan project'
  if (kind === 'hypothesis') return fr ? 'Hypothèse du personnage' : 'Character hypothesis'
  return fr ? 'Manga · Fait établi' : 'Manga · Established fact'
}
export const artPath = (id: string) => '/photos/timeline/' + id + '.webp'
export const posePath = (id: string) => '/nen-academy/clash/' + id + '.webp'
