import { parsePathname } from '$lib/i18n/config'
import { curriculum } from './course.server'
import { demonstrations } from './demonstrations.server'
import type { PageServerLoad } from './$types'

export const load: PageServerLoad = async ({ parent, url, setHeaders }) => {
  setHeaders({ 'cache-control': 'private, no-store', vary: 'Cookie' })
  const {
    playable,
    spoilerFilter: { limit, chapters },
  } = await parent()
  const fr = parsePathname(url.pathname).locale === 'fr'
  const cap = Math.min(limit ?? Infinity, chapters?.last ?? 0)
  const course = curriculum(fr, cap)
  const { groups, portrait, ...art } = demonstrations(playable.fighters, cap, fr)
  return {
    ...course,
    art,
    lessons: course.lessons.map((lesson, index) => ({ ...lesson, groups: groups(index) })),
    records: course.records.map((record) => ({ ...record, portrait: portrait(record.title) })),
  }
}
