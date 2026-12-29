import type { Locale } from '$lib/i18n/config'
import type { Card, registry } from './registry.server'
import type { dossier } from './dossier.server'

export type Registry = Awaited<ReturnType<typeof registry>>
export type Profile = Awaited<ReturnType<typeof dossier>>
export type { Card }
export const featured = [
  'kurapika',
  'leorio-paradinight',
  'hisoka',
  'chrollo-lucilfer',
  'queen-oito',
  'prince-woble',
  'bill',
  'melody',
  'biscuit-krueger',
  'hanzo',
  'illumi',
  'machi-komacine',
  'feitan-portor',
  'prince-tserriednich',
  'prince-benjamin',
  'cheadle-yorkshire',
]
export const featuredGroups = [
  'prince-woble',
  'zodiacs',
  'kakin-royal-family',
  'phantom-troupe',
  'hunter-association',
  'independent',
]
const factions: Record<string, [string, string]> = {
  zodiacs: ['Zodiaques', 'Zodiacs'],
  'kakin-royal-family': ['Famille royale', 'Royal family'],
  'phantom-troupe': ['Brigade fantôme', 'Phantom Troupe'],
  'hunter-association': ['Association Hunter', 'Hunter Association'],
  independent: ['Indépendants', 'Independent'],
  'justice-bureau': ['Bureau de justice', 'Justice Bureau'],
  'kakin-royal-army': ['Armée royale', 'Royal army'],
  'mafia-char': ['Mafia Cha-R', 'Cha-R mafia'],
  'mafia-heilly': ['Mafia Heil-Ly', 'Heil-Ly mafia'],
  'mafia-xiyu': ['Mafia Xi-Yu', 'Xi-Yu mafia'],
}
const princes: Record<string, string> = { zhanglei: 'Zhang Lei', salesale: 'Salé-Salé' }
export function groupName(id: string, lang: Locale) {
  const name = factions[id]
  if (name) return name[lang === 'fr' ? 0 : 1]
  const value = id.replace(/^prince-/, '')
  const prince = princes[value] || value.charAt(0).toUpperCase() + value.slice(1)
  if (!id.startsWith('prince-')) return prince.replaceAll('-', ' ')
  return lang === 'fr' ? 'Faction ' + prince : prince + ' faction'
}
export const groupId = (p: Pick<Card, 'factionId'>) => p.factionId || 'independent'
export const nenTypes: Record<string, [string, string]> = {
  conjurer: ['Matérialisation', 'Conjuration'],
  transmuter: ['Transformation', 'Transmutation'],
  emitter: ['Émission', 'Emission'],
  manipulator: ['Manipulation', 'Manipulation'],
  specialist: ['Spécialisation', 'Specialization'],
  enhancer: ['Renforcement', 'Enhancement'],
  unknown: ['Non déterminé', 'Unknown'],
}
const aliases: Record<string, string> = {
  enhancement: 'enhancer',
  conjuration: 'conjurer',
  emission: 'emitter',
  transmutation: 'transmuter',
  specialization: 'specialist',
  manipulation: 'manipulator',
}
export const nenKey = (v?: string) =>
  v && Object.hasOwn(nenTypes, v) ? v : aliases[v ?? ''] || 'unknown'
export const nenName = (v: string | undefined, lang: Locale) =>
  nenTypes[nenKey(v)][lang === 'fr' ? 0 : 1]
export const chapterOf = (id?: string | null) => Number(id?.match(/^ch-(\d+)/)?.[1]) || 0
export const first = (p: Card) => chapterOf(p.firstAppearanceChapterId)
export const normalize = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[-’']/g, ' ')
export const sectionNames = ['overview', 'relations', 'nen', 'trajectory', 'archives']
export function sectionOf(hash: string) {
  const key = hash.replace(/^#/, '')
  if (['role', 'relations', 'affiliations'].includes(key)) return 1
  if (key.startsWith('ability-') || ['nen', 'abilities', 'capacities'].includes(key)) return 2
  if (['trajectory', 'appearances', 'battles', 'competitions'].includes(key)) return 3
  if (
    key.startsWith('answer-') ||
    [
      'archives',
      'prophecy',
      'sources',
      'summary-sources-title',
      'related-theories',
      'questions-heading',
      'character-answers',
    ].includes(key)
  )
    return 4
  return 0
}

export type Filters = { group: string; lineage: string; nen: string; tier: string }
export const blankFilters = (): Filters => ({ group: '', lineage: '', nen: '', tier: '' })
const tierKey = (p: Card) => String(p.tier ?? 0)
export function matchFilters(p: Card, f: Filters) {
  if (f.group && groupId(p) !== f.group) return false
  if (f.nen && nenKey(p.nenType) !== f.nen) return false
  if (f.tier && tierKey(p) !== f.tier) return false
  if (!f.lineage) return true
  return f.lineage === 'any' ? !!p.beyondLineage : p.beyondLineage?.status === f.lineage
}
export function orderCards(list: Card[], sort: string, lang: Locale) {
  const collator = new Intl.Collator(lang, { numeric: true, sensitivity: 'base' })
  const byName = (a: Card, b: Card) => collator.compare(a.canonicalName, b.canonicalName)
  if (sort === 'asc') return list.sort(byName)
  if (sort === 'desc') return list.sort((a, b) => byName(b, a))
  if (sort === 'first')
    return list.sort((a, b) => (first(a) || Infinity) - (first(b) || Infinity) || byName(a, b))
  if (sort === 'group')
    return list.sort(
      (a, b) =>
        collator.compare(groupName(groupId(a), lang), groupName(groupId(b), lang)) || byName(a, b),
    )
  return list
}
export const bySelection = (a: Card, b: Card) =>
  (featured.indexOf(a.id) + 1 || Infinity) - (featured.indexOf(b.id) + 1 || Infinity)
export function connectionsFor(id: string, directory: Registry) {
  const known = directory.contacts.flatMap((contact) => {
    const outgoing = contact.from === id
    if (!outgoing && contact.to !== id) return []
    const person = directory.characters.find((p) => p.id === (outgoing ? contact.to : contact.from))
    return person
      ? [{ person, role: outgoing ? contact.forward : contact.reverse, note: contact.note }]
      : []
  })
  // Some factions share a prince's identifier. Only link two readable people.
  for (const edge of directory.datedContacts) {
    if (edge.from !== id && edge.to !== id) continue
    const other = edge.from === id ? edge.to : edge.from
    const person = directory.characters.find((p) => p.id === other)
    if (person && !known.some((c) => c.person.id === other))
      known.push({ person, role: edge.label, note: 'Ch. ' + edge.chapter + ' · ' + edge.evidence })
  }
  return known
}
