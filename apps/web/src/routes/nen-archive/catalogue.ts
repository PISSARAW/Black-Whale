import { publicText } from '$lib/i18n/publicText'
import {
  NEN_ARCHIVE_ENTRIES,
  type NenArchiveEntry,
  type NenArchiveKind,
  type ArchiveLocale,
} from '$lib/nen/archive'

export type Category = 'all' | NenArchiveEntry['category']
export type Sort = 'featured' | 'name' | 'number'
const featured: NenArchiveKind[] = [
  'cats-name',
  'indoor-fish',
  'halkenburg-guardian',
  'skill-book',
  'blinky',
  'zhang-lei-guardian',
  'stealth-dolphin',
  'pain-packer',
  'judgment-chain',
  'tserriednich-guardian',
  'black-voice',
  'marayam-guardian',
  'cookie-chan',
  'nen-spider',
  'biohazard',
  'ghostwriter',
  'sale-sale-guardian',
  'jupiter',
]
const rank = (entry: NenArchiveEntry) => {
  const index = featured.indexOf(entry.kind)
  return index < 0 ? featured.length : index
}
export const catalogue = [...NEN_ARCHIVE_ENTRIES].sort((a, b) => rank(a) - rank(b))
export const categories: Category[] = ['all', 'beast', 'object', 'construct']
export const filters = {
  fr: { all: 'Tout', beast: 'Bêtes', object: 'Objets', construct: 'Constructions' },
  en: { all: 'All', beast: 'Beasts', object: 'Objects', construct: 'Constructs' },
}
export const names = {
  fr: { beast: 'Bête', object: 'Objet', construct: 'Construction' },
  en: { beast: 'Beast', object: 'Object', construct: 'Construct' },
}
export const sorts = {
  fr: { featured: 'Sélection', name: 'Nom de A à Z', number: 'Numéro de fiche' },
  en: { featured: 'Featured', name: 'Name A to Z', number: 'Entry number' },
}
const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

// The site's public translation layer can rename a specimen after rendering.
// Index both the visible labels and the original archive names.
const labels = new Map(
  catalogue.map((entry) => [
    entry,
    {
      fr: publicText(entry.name.fr, 'fr'),
      en: publicText(entry.name.en, 'en'),
    },
  ]),
)
function lookupTerms(e: NenArchiveEntry) {
  const title = labels.get(e)!
  return [e.name.en, e.name.fr, title.fr, title.en, e.alias.fr, e.alias.en, e.number]
}

export function initialEntry(id: string | null, entries = catalogue) {
  if (!id) return entries[0]
  return (
    entries.find((item) => item.id === id) ??
    (entries === catalogue ? NEN_ARCHIVE_ENTRIES[0] : entries[0])
  )
}

export function search(
  options: {
    query: string
    filter: Category
    locale: ArchiveLocale
    sort: Sort
  },
  entries = catalogue,
) {
  const { query, filter, locale, sort } = options
  const parts = normalize(query).split(' ')
  const results = entries.filter((e) => {
    if (filter !== 'all' && filter !== e.category) return false
    if (!query.trim()) return true
    if (/^n\s*\d{3}$/.test(normalize(query)))
      return normalize(e.number).replace(' ', '') === normalize(query).replace(' ', '')
    const text = normalize(
      [
        ...lookupTerms(e),
        e.id,
        filters[locale][e.category],
        names[locale][e.category],
        e.description[locale],
        e.technique[locale],
        e.techniqueDescription[locale],
        e.environment[locale],
        ...e.traits[locale],
      ].join(' '),
    )
    return parts.every((part) => text.includes(part))
  })
  if (sort === 'name')
    results.sort((a, b) => labels.get(a)![locale].localeCompare(labels.get(b)![locale], locale))
  if (sort === 'number') results.sort((a, b) => a.number.localeCompare(b.number, locale))
  return results
}

export function commandFor(input: string, entries = catalogue) {
  const t = normalize(input)
  if (!t) return null
  if (/\b(technique|pouvoir|hatsu|active|activer|activate|ability|ouvre|open)\b/.test(t))
    return 'technique'
  if (/\b(cri|bruit|son|cry|sound|roar|voix|ecouter|ecoute|listen)\b/.test(t)) return 'cry'
  if (/\b(suivant|suivante|next)\b/.test(t)) return 'next'
  if (/\b(precedent|precedente|previous|back)\b/.test(t)) return 'previous'
  const words = t.split(' ')
  function score(s: string) {
    const key = normalize(s)
    if (key === t) return 500
    if (t.includes(key)) return 100 + key.length
    if (key.includes(t) && t.length >= 3) return 80
    return key
      .split(' ')
      .reduce((n, word) => n + (word.length > 4 && words.includes(word) ? word.length : 0), 0)
  }
  const scores = entries.map((e) => Math.max(...lookupTerms(e).map(score)))
  const best = Math.max(...scores)
  return best > 0 ? entries[scores.indexOf(best)] : null
}

export function pageSize(width: number, grid: boolean) {
  if (grid) return width <= 480 ? 6 : 12
  if (width <= 365) return 4
  if (width <= 435) return 5
  if (width <= 655) return 6
  return width < 752 ? 4 : width < 850 ? 5 : 6
}
