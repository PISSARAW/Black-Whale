export const themes = {
  succession: { fr: 'Succession', en: 'Succession', icon: 'crown' },
  troupe: { fr: 'Brigade fantôme', en: 'Phantom Troupe', icon: 'mask' },
  expedition: { fr: 'Continent caché', en: 'Dark Continent', icon: 'globe' },
  nen: { fr: 'Nen', en: 'Nen', icon: 'spark' },
} as const

export type Theme = keyof typeof themes
export type Shelf = Theme | 'all' | 'favorites' | 'recent'
export type Sort = 'default' | 'count' | 'title'
export type Dossier = {
  slug: string
  path: string
  question: { fr: string; en: string }
  count: number
}

const artwork: Record<string, [string, Theme]> = {
  'silent-majority': ['snake', 'succession'],
  'real-woble': ['crown', 'succession'],
  'chrollo-hisoka': ['cards', 'troupe'],
  'beyond-expedition': ['mountain', 'expedition'],
  'kurta-massacre': ['spider', 'troupe'],
  'succession-war-winner': ['urn', 'succession'],
  'tserriednich-future': ['cards', 'nen'],
  'black-whale-sinking': ['mountain', 'expedition'],
  'beyond-netero-child': ['crown', 'succession'],
  'fugetsu-curse': ['snake', 'nen'],
  'kurapika-fate': ['urn', 'nen'],
}
export function design(slug: string) {
  const [art, theme] = artwork[slug] ?? ['snake', 'succession']
  return { art, theme }
}
type Filters = {
  shelf: Shelf
  sort: Sort
  favorites: string[]
  recent: string[]
  locale: 'fr' | 'en'
  language?: string
}
function collect(rows: Dossier[], { shelf, favorites, recent }: Filters) {
  if (shelf === 'all') return [...rows]
  if (shelf === 'recent' || shelf === 'favorites') {
    const byId = new Map(rows.map((row) => [row.slug, row]))
    return (shelf === 'recent' ? recent : favorites).flatMap((slug) => byId.get(slug) ?? [])
  }
  return rows.filter((row) => design(row.slug).theme === shelf)
}
export function selectDossiers(rows: Dossier[], filters: Filters) {
  const selected = collect(rows, filters)
  const { sort, locale, shelf } = filters
  if (sort === 'count') return selected.sort((a, b) => b.count - a.count)
  if (sort === 'title')
    return selected.sort((a, b) =>
      a.question[locale].localeCompare(b.question[locale], filters.language ?? locale),
    )
  if (shelf === 'recent' || shelf === 'favorites') return selected
  const order = Object.keys(artwork)
  return selected.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug))
}
export type DuelGroup = Pick<Dossier, 'slug' | 'question' | 'path'> & { ids: string[] }
export function chooseGroup(groups: DuelGroup[], ids: string[]) {
  return groups.find((group) => ids.every((id) => group.ids.includes(id)))
}
export function duelPath(ids: string[], chapter: number) {
  const [a, b] = ids
  return (
    '/theories/arena?chapter=' +
    chapter +
    '&a=' +
    encodeURIComponent(a) +
    '&b=' +
    encodeURIComponent(b)
  )
}
export function nextPair(groups: DuelGroup[], pair: string[], candidates: string[]) {
  const group = chooseGroup(groups, pair)
  const ids = group?.ids ?? candidates
  const start = ids.indexOf(pair[1]) + 1
  const next = ids
    .slice(start)
    .concat(ids.slice(0, start))
    .find((id) => !pair.includes(id))
  if (next) return [pair[0], next]
  const other = groups.find((g) => g !== group && g.ids.length > 1)
  return other?.ids.slice(0, 2) ?? [pair[1], pair[0]]
}
export function voteKey(chapter: number, sides: { id: string; version: number }[]) {
  return [chapter, ...sides.map((s) => s.id + '@' + s.version).sort()].join(':')
}
export function actorName(id: string) {
  if (id === 'seiko-hui-guo-rou') return 'Seiko'
  return id
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function preferredPair(visible: string[], saved: string[]) {
  for (const ids of [saved, ['silent-majority-kurapika', 'bw-002']]) {
    if (ids.length === 2 && ids[0] !== ids[1] && ids.every((id) => visible.includes(id))) return ids
  }
  return []
}
