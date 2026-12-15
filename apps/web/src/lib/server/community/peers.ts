import { mysteriesAt } from '../theories/mysteries'
import { creatorSlug, type Profile } from './profiles'

export function creatorPairs(profile: Profile, chapter: number) {
  const own = new Set(profile.items.map((i) => i.id))
  return mysteriesAt(chapter).flatMap(({ question, rows }) => {
    const first = rows.find((r) => own.has(r.id))
    if (!first) return []
    const others = rows.filter((r) => creatorSlug(r.current.sources[0]) !== profile.slug)
    if (!others.length) return []
    return [
      {
        question,
        left: { id: first.id, title: first.current.title },
        others: others.map(({ id, current }) => ({
          id,
          title: current.title,
          author: current.sources[0].author,
        })),
      },
    ]
  })
}
