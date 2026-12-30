import type { Profile } from '$lib/server/community/profiles'

export type Work = Pick<
  Profile['items'][number],
  'edition' | 'title' | 'path' | 'changed' | 'slug' | 'topic'
> & { chapterLabel?: string }
export type Artist = Pick<
  Profile,
  | 'author'
  | 'slug'
  | 'platform'
  | 'topics'
  | 'publications'
  | 'confirmed'
  | 'refuted'
  | 'rankScore'
  | 'last'
> & { count: number }
// The exhibition needs no rankings, verdicts or private reader state.
export type Exhibitor = Pick<Artist, 'author' | 'slug' | 'platform' | 'count'> & {
  caption?: string
}
export function artist(profile: Profile): Artist {
  const {
    slug,
    author,
    platform,
    topics,
    publications,
    confirmed,
    refuted,
    rankScore,
    last,
    items,
  } = profile
  return {
    slug,
    author,
    platform,
    topics,
    publications,
    confirmed,
    refuted,
    rankScore,
    last,
    count: items.length,
  }
}
export const profilePath = (slug: string, suffix: string) => '/theories/creators/' + slug + suffix
export function byWork(a: Artist, b: Artist) {
  return (
    b.publications - a.publications ||
    b.count - a.count ||
    b.last.localeCompare(a.last) ||
    a.slug.localeCompare(b.slug, 'en')
  )
}
export function signature(id: string) {
  let n = 7
  for (const c of id) n = (n * 31 + c.charCodeAt(0)) >>> 0
  return n
}
const inks = [
  ['#153c56', '#50b7b2', '#ffe0a6'],
  ['#622d4d', '#ed8564', '#ffe2ab'],
  ['#303555', '#8185c1', '#ffe5b6'],
  ['#26433f', '#90ac77', '#f7d9a1'],
  ['#593332', '#d39043', '#fff1cb'],
  ['#233356', '#4582aa', '#f9d79c'],
]
export function colors(slug: string) {
  return inks[signature(slug) % inks.length]
}
export function initial(author: string) {
  return Array.from(author.trim().replace(/^@/, '')).slice(0, 1).join('').toUpperCase()
}
export function activity(dates: string[]) {
  const unique = [...new Set(dates)].sort()
  const last = unique.at(-1)
  if (!last) return []
  const end = new Date(last.slice(0, 7) + '-01T00:00:00Z')
  return Array.from({ length: 12 }, (_, i) => {
    const period = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth() - 11 + i, 1))
    const key = period.toISOString().slice(0, 7)
    return { period, count: dates.filter((d) => d.startsWith(key)).length }
  })
}
