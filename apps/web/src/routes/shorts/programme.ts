import { filmPath, readableFilms } from '$lib/cinema/catalog'
import { type selection, visibleShorts } from '$lib/cinema/shorts'
import { foldSearch } from '@black-whale/archive/search/text'
import type { Locale } from '$lib/i18n/config'

export const seasons = {
  games: { fr: 'Jeux', en: 'Games' },
  troupe: { fr: 'Brigade fantôme', en: 'Phantom Troupe' },
  arena: { fr: 'Tour céleste', en: 'Heavens Arena' },
  voyage: { fr: 'Traversée', en: 'Voyage' },
}
type Season = keyof typeof seasons
type Slug = (typeof selection)[number][1]
const programme: Record<Slug, Season> = {
  'greed-island': 'games',
  'meteor-city': 'troupe',
  'power-cleaners': 'troupe',
  'hisoka-vs-chrollo': 'arena',
  'hisoka-chrollo-short': 'arena',
  'hisoka-chrollo-2d': 'arena',
  'morenas-game': 'voyage',
  'laplace-devil': 'games',
  'black-whale-opening': 'voyage',
  'melodys-concert': 'voyage',
}

export function screenings(limit: number | null, locale: Locale) {
  const films = readableFilms(limit)
  return visibleShorts(limit).map((short, index) => {
    const film = films.find((f) => f.slug === short.slug)
    const season = programme[short.slug]
    const cast = film?.cast.map((c) => c.name) ?? []
    // A spoiler threshold can be later than the scene and is not a chapter credit.
    const range = film?.chapters ?? (short.slug === 'hisoka-chrollo-2d' ? [351, 351] : undefined)
    return {
      ...short,
      index,
      season,
      cast,
      range,
      title: short[locale],
      category: seasons[season][locale],
      link: film && filmPath(film),
    }
  })
}
export type Show = ReturnType<typeof screenings>[number]
export type Library = { saved: string[]; recent: string[] }
export type Filter = 'all' | 'suggested' | 'saved' | Season
export const numberLabel = (index: number) => String(index + 1).padStart(2, '0')
export function searchShows(shows: Show[], text: string) {
  const q = foldSearch(text)
  if (!q) return shows
  const match = q.match(/^(?:ch(?:apitre|apter)? )?(\d+)$/)
  if (match)
    return shows.filter(
      (s) => s.range && s.range[0] <= Number(match[1]) && s.range[1] >= Number(match[1]),
    )
  return shows.filter((s) => {
    const source = foldSearch([s.en, s.fr, s.category, ...s.cast, s.slug].join(' '))
    return q.split(' ').every((word) => source.includes(word))
  })
}
export function lineup(shows: Show[], mode: Filter, library: Library) {
  if (mode === 'all') return shows
  const { saved, recent } = library
  if (mode === 'saved')
    return shows
      .filter((s) => saved.includes(s.id))
      .sort((a, b) => saved.indexOf(a.id) - saved.indexOf(b.id))
  if (mode !== 'suggested') return shows.filter((s) => s.season === mode)
  const seeds = shows.filter((s) => saved.includes(s.id) || recent.slice(0, 5).includes(s.id))
  const score = (s: Show) =>
    seeds.reduce(
      (sum, seed) => {
        const repeated = seed.cast.some((name) => s.cast.includes(name))
        return sum + Number(seed.season === s.season) * 3 + Number(repeated) * 2
      },
      recent.includes(s.id) ? -100 : 0,
    )
  return [...shows].sort((a, b) => score(b) - score(a))
}
const key = 'black-whale.shorts.v1'
export function restore(): Library {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? '{}')
    const ids = (list: unknown) =>
      Array.isArray(list) ? list.filter((id) => typeof id === 'string').slice(0, 100) : []
    return { saved: ids(data.saved), recent: ids(data.recent) }
  } catch {
    return { saved: [], recent: [] }
  }
}
export function write(library: Library) {
  try {
    localStorage.setItem(key, JSON.stringify(library))
    return true
  } catch {
    return false
  }
}
export function change(library: Library, id: string, field: keyof Library) {
  const list = library[field].filter((value) => value !== id)
  if (field === 'recent' || !library.saved.includes(id)) list.unshift(id)
  return { ...library, [field]: list.slice(0, 100) }
}
