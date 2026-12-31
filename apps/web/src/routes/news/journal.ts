import { foldSearch } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'
import { editions, sections, type Brief, type Section } from './editions'

export const names = {
  fr: {
    home: 'À la une',
    latest: 'Le fil',
    following: 'Mes suivis',
    saved: 'Favoris',
    all: 'Tout',
    books: 'Tomes',
    studio: 'Manuscrit',
    chapters: 'Chapitres',
  },
  en: {
    home: 'Top stories',
    latest: 'Latest',
    following: 'Following',
    saved: 'Favorites',
    all: 'All',
    books: 'Volumes',
    studio: 'Studio',
    chapters: 'Chapters',
  },
}
export const pictos = { books: 'book', studio: 'pen', chapters: 'chapter' } as const
export const modes = ['home', 'latest', 'following'] as const
export type Mode = (typeof modes)[number] | 'saved'
export type Filter = 'all' | Section
export const providers = [...new Set(editions.map((item) => item.sources[0].name))]
const slugs = editions.map((item) => item.slug)
export const key = 'black-whale:hunter-news:v1'
export const route = (item: Brief) => '/news?article=' + item.slug
export const readTime = (item: Brief, lang: Locale) =>
  Math.ceil((item[lang].lead + ' ' + item[lang].body).split(/\s+/).length / 225)

export function initialView() {
  return { mode: 'home' as Mode, query: '', filter: 'all' as Filter, unread: false }
}
export function prefs(raw: string | null) {
  let parsed
  try {
    parsed = JSON.parse(raw || '{}')
  } catch {
    parsed = {}
  }
  function clean<T extends string>(value: unknown, allowed: readonly T[]) {
    return Array.isArray(value) ? allowed.filter((k) => value.includes(k)) : []
  }
  return {
    saved: clean(parsed?.saved, slugs),
    read: clean(parsed?.read, slugs),
    topics: clean(parsed?.topics, sections),
    sources: clean(parsed?.sources, providers),
  }
}
type Library = ReturnType<typeof prefs>
type Options = ReturnType<typeof initialView> & Library
function matches(item: Brief, lang: Locale, term: string) {
  const copy = item[lang]
  const fields = [
    copy.title,
    copy.lead,
    copy.body,
    names[lang][item.section],
    item.date,
    ...item.sources.map((s) => s.name),
  ]
  const index = foldSearch(fields.join(' '))
  return foldSearch(term)
    .split(' ')
    .every((word) => index.includes(word))
}
function selected(item: Brief, options: Options) {
  if (options.mode === 'saved') return options.saved.includes(item.slug)
  if (options.mode === 'following')
    return options.topics.includes(item.section) || options.sources.includes(item.sources[0].name)
  return true
}
export function findBriefs(opts: Options, lang: Locale) {
  return editions.filter(
    (item) =>
      selected(item, opts) &&
      (opts.filter === 'all' || item.section === opts.filter) &&
      (!opts.unread || !opts.read.includes(item.slug)) &&
      matches(item, lang, opts.query),
  )
}
export function related(item: Brief) {
  return editions.filter((other) => other !== item && other.section === item.section)
}
