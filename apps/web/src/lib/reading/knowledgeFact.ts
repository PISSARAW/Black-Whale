import type { Locale } from '$lib/i18n/config'
import type { KnowledgeEntry } from '$lib/server/knowledge-map'

type Fact = Pick<KnowledgeEntry, 'predicate' | 'value'>
function decode(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

function describe(value: unknown, fr: boolean): string {
  if (typeof value === 'boolean') return fr ? (value ? 'oui' : 'non') : value ? 'yes' : 'no'
  if (value == null) return fr ? 'inconnu' : 'unknown'
  if (Array.isArray(value)) return value.map((v) => describe(v, fr)).join(', ')
  if (typeof value !== 'object') return String(value)
  return Object.entries(value)
    .map(([field, v]) => field + ' ' + describe(v, fr))
    .join(' · ')
}

function titled(title: string, family: unknown, fr: boolean) {
  if (!fr) return 'is the ' + title + (family ? ' of the ' + family + ' family' : '')
  const rank = title.replace(
    /^(\d+)(?:st|nd|rd|th) Prince$/i,
    (_, n) => n + (n === '1' ? 'er' : 'e') + ' prince',
  )
  return 'est le ' + rank + (family ? ' de la famille ' + family : '')
}

function identity(record: Record<string, unknown>, fr: boolean) {
  if (typeof record.title === 'string') return titled(record.title, record.family, fr)
  if (record.specialization === 'Blacklist Hunter')
    return fr ? 'est un Hunter de criminels' : 'is a Blacklist Hunter'
  return (fr ? 'est ' : 'is ') + describe(record.role ?? record, fr)
}

export function knowledgeFact(fact: Fact, locale: Locale) {
  const fr = locale === 'fr'
  const value = decode(fact.value)
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    const record = value as Record<string, unknown>
    const phrase = statement(fact.predicate, record, fr)
    if (phrase) return phrase
  }
  const predicate = fact.predicate === 'is' && fr ? 'est' : fact.predicate
  return predicate + ' ' + describe(value, fr)
}

function statement(predicate: string, record: Record<string, unknown>, fr: boolean) {
  if (predicate === 'is') return identity(record, fr)
  if (predicate === 'isLocatedIn' && record.area && record.tier)
    return (
      (fr ? 'se trouve dans la zone ' : 'is in the ') +
      record.area +
      (fr ? ', pont ' : ' area, deck ') +
      record.tier
    )
  if (predicate === 'status' && record.state === 'COLLAPSED')
    return fr ? 'a perdu connaissance' : 'has collapsed'
  return null
}
