export const kinds = ['chapter', 'film', 'theory', 'news'] as const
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
  image?: string
}
export type Preferences = { interests: Kind[]; hidden: string[] }
export type Mode = 'personal' | 'latest' | 'saved'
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
function signals(rows: Story[], favorites: string[], interests: Kind[]) {
  const saved = new Set(favorites)
  const creators = new Set(rows.filter((r) => r.creator && saved.has(r.id)).map((r) => r.creator))
  return rows.map((row) => {
    const favorite = row.kind === 'theory' && saved.has(row.id)
    const related = !!row.creator && creators.has(row.creator)
    const interest = interests.includes(row.kind)
    const score =
      Number(row.followed ?? false) * 8 +
      Number(favorite) * 6 +
      Number(related) * 2 +
      Number(interest) * 4
    return { ...row, favorite, related, interest, score }
  })
}
type Options = Preferences & { favorites: string[]; mode: Mode; filter: Kind | 'all' }
export function rank(rows: Story[], options: Options) {
  const hidden = new Set(options.hidden)
  const list = signals(rows, options.favorites, options.interests)
    .filter((r) => options.filter === 'all' || options.filter === r.kind)
    .filter((r) => !hidden.has(r.path))
  if (options.mode === 'latest')
    return list.filter((r) => r.date && Number.isFinite(Date.parse(r.date))).sort(newest)
  if (options.mode === 'saved') return list.filter((r) => r.followed || r.favorite).sort(newest)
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
