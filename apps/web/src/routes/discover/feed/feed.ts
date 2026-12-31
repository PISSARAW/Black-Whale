import { foldSearch } from '@black-whale/archive/search/text'

export const kinds = ['chapter', 'film', 'theory'] as const
export type Kind = (typeof kinds)[number]
export type Story = {
  kind: Kind
  id: string
  title: string
  text: string
  path: string
  chapter: number | null
  date?: string
  author?: string
  creator?: string
  followed?: boolean
  subscribed?: boolean
  source?: string
  seconds?: number
  spoilerThrough?: number
  image?: string
}
export type Preferences = { interests: Kind[]; hidden: string[] }
export type Mode = 'personal' | 'latest' | 'saved' | 'bookmarks'
export type Layout = 'grid' | 'list'
export type Library = { paths: string[]; topics: string[]; layout: Layout }
export const libraryKey = 'black-whale.discover.library.v1'
export function library(raw: string | null): Library {
  try {
    const stored = JSON.parse(raw ?? '{}')
    const paths: string[] = Array.isArray(stored.paths)
      ? stored.paths.filter((path: unknown) => typeof path === 'string').slice(0, 500)
      : []
    const topics = parseTopics(stored.topics)
    return {
      paths: [...new Set(paths)],
      topics,
      layout: stored.layout === 'list' ? 'list' : 'grid',
    }
  } catch {
    return { paths: [], topics: [], layout: 'grid' }
  }
}
function parseTopics(input: unknown) {
  const unique = new Map<string, string>()
  if (Array.isArray(input))
    for (const topic of input) {
      if (typeof topic !== 'string' || topic.length > 120 || !foldSearch(topic)) continue
      unique.set(foldSearch(topic), topic.trim())
      if (unique.size >= 50) break
    }
  return [...unique.values()]
}
export const storageKey = 'black-whale.discover.v1'
export function preferences(raw: string | null): Preferences {
  try {
    const obj = JSON.parse(raw ?? '{}')
    const interests = kinds.filter((k) => Array.isArray(obj.interests) && obj.interests.includes(k))
    const hidden = Array.isArray(obj.hidden)
      ? obj.hidden.filter((v: unknown) => typeof v === 'string').slice(-500)
      : []
    return { interests, hidden }
  } catch {
    return { interests: [], hidden: [] }
  }
}

function newest(a: Story, b: Story) {
  return (
    (Date.parse(b.date ?? '') || 0) - (Date.parse(a.date ?? '') || 0) ||
    (b.chapter ?? 0) - (a.chapter ?? 0) ||
    a.path.localeCompare(b.path)
  )
}
function signals(rows: Story[], { favorites, interests, bookmarks, topics = [], query }: Options) {
  const watch = topics.map((topic) => ({ topic, terms: words(topic) }))
  const terms = words(query)
  const saved = new Set(favorites)
  const books = new Set(bookmarks)
  const creators = new Set(rows.filter((r) => r.creator && saved.has(r.id)).map((r) => r.creator))
  return rows.flatMap((row) => {
    const index =
      terms.length || watch.length
        ? foldSearch([row.title, row.text, row.author, row.source, row.id, row.chapter].join(' '))
        : ''
    if (!matches(index, terms)) return []
    const topic = watch.find((t) => matches(index, t.terms))?.topic
    const favorite = row.kind === 'theory' ? saved.has(row.id) : books.has(row.path)
    const related = !!row.creator && creators.has(row.creator)
    const interest = interests.includes(row.kind)
    const score =
      Number(row.followed ?? false) * 8 +
      Number(favorite) * 6 +
      Number(!!topic) * 5 +
      Number(related) * 2 +
      Number(interest) * 4
    return [{ ...row, favorite, related, interest, score, topic }]
  })
}
type Options = Preferences & {
  favorites: string[]
  mode: Mode
  filter: Kind | 'all'
  bookmarks?: string[]
  topics?: string[]
  query?: string
}
function words(value = '') {
  return foldSearch(value)
    .replace(/^(?:ch|chap|chapitre|chapter) (?=\d)/, '')
    .split(' ')
    .filter(Boolean)
}
function matches(text: string, terms: string[]) {
  return terms.every((term) => text.includes(term))
}
export function rank(rows: Story[], options: Options) {
  const hidden = new Set(options.hidden)
  const list = signals(rows, options)
    .filter((r) => options.filter === 'all' || options.filter === r.kind)
    .filter((r) => !hidden.has(r.path))
  if (options.mode === 'latest')
    return list.filter((r) => r.date && Number.isFinite(Date.parse(r.date))).sort(newest)
  if (options.mode === 'saved')
    return list.filter((r) => r.followed || r.favorite || r.topic).sort(newest)
  if (options.mode === 'bookmarks') return list.filter((r) => r.favorite).sort(newest)
  const counts = new Map<Kind, number>()
  return list
    .sort((a, b) => b.score - a.score || newest(a, b))
    .map((r) => {
      const index = counts.get(r.kind) ?? 0
      counts.set(r.kind, index + 1)
      // Limit consecutive recommendations from a single section.
      return { ...r, priority: r.score - index * 5 }
    })
    .sort((a, b) => b.priority - a.priority || newest(a, b))
}

export type Article = ReturnType<typeof rank>[number]
